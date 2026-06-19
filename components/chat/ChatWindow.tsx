'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { useAppStore } from '@/lib/store';
import { db } from '@/lib/supabase';
import { Message, Conversation } from '@/lib/db-seed';
import { MessageBubble } from './MessageBubble';
import { VoiceInput } from './VoiceInput';
import { ExportButton } from './ExportButton';
import { Send, Plus, Trash2, MessageSquare, ChevronRight } from 'lucide-react';

interface ChatWindowProps {
  onEntitiesIdentified: (cases: string[], accused: string[], suggestions: string[]) => void;
  prefillQuery?: string;
  onPrefillHandled?: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ 
  onEntitiesIdentified,
  prefillQuery,
  onPrefillHandled
}) => {
  const searchParams = useSearchParams();
  const { t, language } = useI18n();
  const { currentUser, activeConversationId, setActiveConversationId } = useAppStore();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatLanguage, setChatLanguage] = useState<'EN' | 'KN'>('EN');
  const [localSuggestions, setLocalSuggestions] = useState<string[]>([]);


  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (prefillQuery) {
      setInputText(prefillQuery);
      onPrefillHandled?.();
      
      // Smooth scroll to the input element
      inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Focus after scroll
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [prefillQuery]);

  // 1. Load active user's conversations
  const loadConversations = () => {
    if (!currentUser) return;
    const list = db.getConversations(currentUser.id);
    setConversations(list);
    
    // Set active conversation if not set
    if (list.length > 0 && !activeConversationId) {
      setActiveConversationId(list[0].id);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [currentUser]);

  // 2. Load messages when active conversation changes
  useEffect(() => {
    if (activeConversationId) {
      const list = db.getMessages(activeConversationId);
      setMessages(list);
      analyzeEntities(list);
    } else {
      setMessages([]);
    }
  }, [activeConversationId]);

  // 3. Handle query param from Quick Query (Prefilled)
  useEffect(() => {
    const prefillQuery = searchParams.get('query');
    if (prefillQuery && currentUser) {
      // Find or create conversation
      const list = db.getConversations(currentUser.id);
      let targetConvId = activeConversationId;
      
      if (list.length === 0) {
        const newConv = db.createConversation(currentUser.id, 'Investigation Quick Query');
        targetConvId = newConv.id;
        setActiveConversationId(newConv.id);
        loadConversations();
      }
      
      setInputText(prefillQuery);
    }
  }, [searchParams, currentUser]);

  // 4. Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // 5. Scan message logs to update context panel entities
  const analyzeEntities = (msgList: Message[]) => {
    const foundFIRs: string[] = [];
    const foundAccused: string[] = [];
    let lastAISuggestions: string[] = [];

    msgList.forEach(m => {
      // Collect FIRs
      if (m.citations) {
        m.citations.forEach(cit => {
          if (!foundFIRs.includes(cit)) foundFIRs.push(cit);
        });
      }

      // Check text for accused names/aliases
      const allAccused = db.getAccused();
      allAccused.forEach(acc => {
        const nameRegex = new RegExp(acc.name, 'i');
        const aliasRegex = new RegExp(acc.alias, 'i');
        if (nameRegex.test(m.content) || aliasRegex.test(m.content)) {
          if (!foundAccused.includes(acc.id)) {
            foundAccused.push(acc.id);
          }
        }
      });
    });

    // Check last assistant message for suggestions
    const aiMessages = msgList.filter(m => m.role === 'assistant');
    if (aiMessages.length > 0) {
      const lastMsg = aiMessages[aiMessages.length - 1];
      // Simulated response suggestions
      if (lastMsg.language === 'KN') {
        lastAISuggestions = [
          `ಶಂಕಾಸ್ಪದ ವರ್ಗಾವಣೆ ದಾಖಲೆಗಳನ್ನು ತೋರಿಸಿ`,
          `ಸಹಚರರ ಸಂಬಂಧಗಳ ಜಾಲವನ್ನು ವಿಶ್ಲೇಷಿಸಿ`,
          `ಇದೇ ಕಾರ್ಯವಿಧಾನ ಹೊಂದಿರುವ ಪ್ರಕರಣಗಳು`
        ];
      } else {
        lastAISuggestions = [
          `Show transaction ledger logs`,
          `Analyze accomplice relationship network`,
          `Search similar modus operandi cases`
        ];
      }
    }

    onEntitiesIdentified(foundFIRs, foundAccused, lastAISuggestions);
    setLocalSuggestions(lastAISuggestions);
  };

  const handleSendMessage = async (textToSend = inputText) => {
    if (!textToSend.trim() || !activeConversationId || !currentUser) return;
    
    setLocalSuggestions([]);
    
    // Save user message optimistic update
    const userMsg = db.addMessage(activeConversationId, 'user', textToSend, chatLanguage, []);

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      // Call chat api handler
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          conversation_id: activeConversationId,
          language: chatLanguage,
          history: messages.slice(-6) // Send last 6 messages context
        })
      });
      const data = await res.json();
      
      if (data.content) {
        // Save assistant message
        const assistantMsg = db.addMessage(
          activeConversationId, 
          'assistant', 
          data.content, 
          chatLanguage, 
          data.citations || []
        );

        // Store custom RAG confidence values for UI rendering
        (assistantMsg as any).confidence = data.confidence;
        (assistantMsg as any).confidenceReason = data.confidenceReason;

        setMessages(prev => [...prev, assistantMsg]);
        analyzeEntities([...messages, userMsg, assistantMsg]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    if (!currentUser) return;
    const title = chatLanguage === 'KN' ? 'ಹೊಸ ತನಿಖಾ ಕಡತ ಸಂಭಾಷಣೆ' : 'New Investigation Dossier';
    const newConv = db.createConversation(currentUser.id, title);
    setActiveConversationId(newConv.id);
    loadConversations();
  };

  const handleDeleteChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    db.deleteConversation(id);
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
    loadConversations();
  };

  const activeConv = conversations.find(c => c.id === activeConversationId);

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-neutral-50/50 rounded-2xl border border-neutral-200 overflow-hidden">
      
      {/* Upper bar: Active chat title & Action controls */}
      <div className="bg-white border-b border-neutral-200 px-5 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#C8102E]" />
          <span className="font-bold text-neutral-800 text-xs">
            {activeConv?.title || t('chat')}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <ExportButton 
            conversationTitle={activeConv?.title || 'ANVESHA AI Dossier'} 
            messages={messages} 
          />
          <button
            onClick={handleNewChat}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#C8102E] text-[#C8102E] font-bold text-xs hover:bg-red-50 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('newChat')}</span>
          </button>
        </div>
      </div>

      {/* Conversations history strip (Horizontal scrollable) */}
      {conversations.length > 1 && (
        <div className="bg-neutral-100/60 border-b border-neutral-200 px-4 py-2 flex items-center gap-2 overflow-x-auto shrink-0 select-none">
          <span className="text-[9px] font-extrabold text-neutral-400 uppercase tracking-wider shrink-0 mr-1">
            {t('pastConversations')}:
          </span>
          {conversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            return (
              <div
                key={conv.id}
                onClick={() => setActiveConversationId(conv.id)}
                className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs cursor-pointer shrink-0 transition ${
                  isActive 
                    ? 'bg-red-50 border-red-200 text-[#C8102E] font-bold' 
                    : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                <span>{conv.title.length > 25 ? conv.title.substring(0, 25) + '...' : conv.title}</span>
                <button 
                  onClick={(e) => handleDeleteChat(conv.id, e)}
                  className="p-0.5 rounded-full hover:bg-red-100 text-neutral-400 hover:text-red-600 transition"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-5 bg-neutral-50/30">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <span className="text-4xl mb-3">🕵️‍♂️</span>
            <h3 className="text-sm font-bold text-neutral-700 mb-1">
              {chatLanguage === 'KN' ? 'ಅನ್ವೇಷಣೆ ತನಿಖಾ ಸಹಾಯಕ್ಕೆ ಸುಸ್ವಾಗತ' : 'Welcome to ANVESHA RAG Intelligence Console'}
            </h3>
            <p className="text-xs text-neutral-400 max-w-sm leading-relaxed mb-6">
              {chatLanguage === 'KN' 
                ? 'ಕರ್ನಾಟಕದ ಪ್ರಕರಣಗಳು, ಆರೋಪಿಗಳ ವಿವರಗಳು ಹಾಗೂ ಶಂಕಾಸ್ಪದ ವಹಿವಾಟುಗಳ ಬಗ್ಗೆ ಇಲ್ಲಿ ವಿಚಾರಿಸಿ.' 
                : 'Ask questions regarding Karnataka crime records, active suspect profiles, and financial ledger transaction connections.'}
            </p>
            
            {/* Quick Suggestions Chips */}
            <div className="flex flex-wrap gap-2 max-w-md justify-center">
              <button
                onClick={() => { setInputText('Show repeat offenders in Bengaluru Urban'); handleSendMessage('Show repeat offenders in Bengaluru Urban'); }}
                className="px-3 py-1.5 bg-white border border-neutral-200 text-xs font-semibold text-neutral-600 hover:bg-red-50 hover:text-[#C8102E] hover:border-red-200 rounded-full shadow-sm transition"
              >
                Show repeat offenders in Bengaluru Urban
              </button>
              <button
                onClick={() => { setInputText('Who is Sameer Ahmed?'); handleSendMessage('Who is Sameer Ahmed?'); }}
                className="px-3 py-1.5 bg-white border border-neutral-200 text-xs font-semibold text-neutral-600 hover:bg-red-50 hover:text-[#C8102E] hover:border-red-200 rounded-full shadow-sm transition"
              >
                Who is Sameer Ahmed?
              </button>
              <button
                onClick={() => { setInputText('ಮೈಸೂರಿನಲ್ಲಿರುವ ಪ್ರಕರಣಗಳ ವಿವರಗಳು'); handleSendMessage('ಮೈಸೂರಿನಲ್ಲಿರುವ ಪ್ರಕರಣಗಳ ವಿವರಗಳು'); }}
                className="px-3 py-1.5 bg-white border border-neutral-200 text-xs font-semibold text-neutral-600 hover:bg-red-50 hover:text-[#C8102E] hover:border-red-200 rounded-full shadow-sm transition"
              >
                ಮೈಸೂರಿನಲ್ಲಿರುವ ಪ್ರಕರಣಗಳ ವಿವರಗಳು
              </button>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble 
              key={msg.id} 
              message={msg} 
              confidence={(msg as any).confidence}
              confidenceReason={(msg as any).confidenceReason}
            />
          ))
        )}

        {loading && (
          <div className="flex gap-3 justify-start mb-5">
            <div className="w-9 h-9 rounded-full bg-[#C8102E] text-white flex items-center justify-center shrink-0 animate-pulse font-bold text-xs select-none">
              ✦
            </div>
            <div className="bg-white border border-neutral-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C8102E] animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 rounded-full bg-[#C8102E] animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 rounded-full bg-[#C8102E] animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Follow-up Queries inside ChatWindow */}
      {localSuggestions.length > 0 && (
        <div className="bg-neutral-50 px-4 py-2.5 border-t border-neutral-200 flex flex-wrap gap-2 items-center select-none shrink-0">
          <span className="text-[10px] font-black text-neutral-450 uppercase tracking-wider mr-1">
            Suggested:
          </span>
          {localSuggestions.map((query, index) => (
            <button
              key={index}
              onClick={() => {
                setInputText(query);
                // Scroll to input and focus
                inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => {
                  inputRef.current?.focus();
                }, 150);
              }}
              className="px-3 py-1 bg-white hover:bg-red-50 hover:text-[#C8102E] hover:border-red-200 border border-neutral-200 text-xs font-bold text-neutral-600 rounded-full shadow-sm transition cursor-pointer"
            >
              {query}
            </button>
          ))}
        </div>
      )}

      {/* Input Bar Form */}
      <div className="bg-white border-t border-neutral-200 p-3 flex items-center gap-3 shrink-0">

        
        {/* Toggle chat language context */}
        <button
          type="button"
          onClick={() => setChatLanguage(prev => prev === 'EN' ? 'KN' : 'EN')}
          className="px-3 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300 font-extrabold text-[10px] rounded-lg transition"
          title="Toggle query output language"
        >
          {chatLanguage}
        </button>

        {/* Text Input */}
        <input
          ref={inputRef}
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
          placeholder={chatLanguage === 'KN' ? 'ಅನ್ವೇಷಣೆಗೆ ಏನಾದರೂ ಕೇಳಿ...' : 'Ask ANVESHA anything...'}
          className="flex-1 px-4 py-2.5 bg-neutral-50 border border-neutral-350 focus:bg-white text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E] transition-all"
          disabled={!activeConversationId}
        />

        {/* Voice Input Mic */}
        <VoiceInput
          language={chatLanguage}
          onTranscript={(text) => {
            setInputText(prev => prev ? prev + ' ' + text : text);
          }}
        />

        {/* Send Button */}
        <button
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || !activeConversationId}
          className="p-2.5 rounded-full bg-[#C8102E] text-white hover:bg-red-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
export default ChatWindow;
