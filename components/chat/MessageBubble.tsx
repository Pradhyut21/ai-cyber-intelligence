'use client';

import React, { useState } from 'react';
import { Message } from '@/lib/db-seed';
import { useI18n } from '@/lib/i18n';
import { ConfidenceMeter } from '@/components/shared/ConfidenceMeter';
import { db } from '@/lib/supabase';
import { Copy, Volume2, VolumeX, ChevronDown, ChevronUp, FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface MessageBubbleProps {
  message: Message;
  confidence?: 'High' | 'Medium' | 'Low' | string;
  confidenceReason?: string;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ 
  message, 
  confidence = 'High', 
  confidenceReason 
}) => {
  const { t, isKn } = useI18n();
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [citationsOpen, setCitationsOpen] = useState(false);

  const isUser = message.role === 'user';
  
  // Find full case objects for citations
  const citedCases = db.getCases().filter(c => 
    message.citations.includes(c.fir_number)
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Text-To-Speech Synthesizer
  const handleSpeech = () => {
    if (typeof window === 'undefined') return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const cleanText = message.content.replace(/\*\*|#|_/g, ''); // strip markdown
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Set appropriate language locale
    utterance.lang = message.language === 'KN' ? 'kn-IN' : 'en-IN';
    
    utterance.onend = () => {
      setSpeaking(false);
    };

    utterance.onerror = () => {
      setSpeaking(false);
    };

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className={`flex w-full mb-5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* Container */}
      <div className={`flex gap-3 max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        {!isUser ? (
          <div className="w-9 h-9 rounded-full bg-[#C8102E] text-white flex items-center justify-center shrink-0 shadow-md font-bold text-xs select-none">
            ✦
          </div>
        ) : (
          <div className="w-9 h-9 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center shrink-0 border border-neutral-300 font-bold text-xs select-none uppercase">
            Investigator
          </div>
        )}

        {/* Bubble content */}
        <div className="space-y-2">
          <div 
            className={`p-4 rounded-2xl text-sm ${
              isUser 
                ? 'bg-[#C8102E] text-white rounded-tr-none shadow-sm' 
                : 'bg-white text-neutral-800 rounded-tl-none border border-neutral-200 shadow-sm leading-relaxed'
            }`}
          >
            {/* Message Body */}
            <p className="whitespace-pre-wrap font-medium">{message.content}</p>
            
            {/* Timestamp */}
            <span className={`text-[9px] block mt-2 text-right ${isUser ? 'text-white/60' : 'text-neutral-400'} font-bold`}>
              {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {/* RAG metadata cards (only for AI responses) */}
          {!isUser && (
            <div className="space-y-2">
              {/* Confidence Meter */}
              <ConfidenceMeter 
                level={confidence} 
                reason={confidenceReason || (isKn ? 'ಸಾಕ್ಷ್ಯದ ಆಧಾರದ ಮೇಲೆ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ.' : 'Derived from matching criminal database attributes.')} 
              />

              {/* Citations Container */}
              {message.citations.length > 0 && (
                <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
                  <button
                    onClick={() => setCitationsOpen(!citationsOpen)}
                    className="flex items-center justify-between w-full px-3 py-2 text-xs font-bold text-neutral-500 hover:bg-neutral-50 transition"
                  >
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#C8102E]" />
                      <span>{t('citationsTitle')} ({message.citations.length})</span>
                    </span>
                    {citationsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  {citationsOpen && (
                    <div className="border-t border-neutral-100 p-2.5 bg-neutral-50/50 space-y-2">
                      {citedCases.map((c) => (
                        <div key={c.id} className="p-2 bg-white border border-neutral-200 rounded-lg flex items-center justify-between gap-3 text-xs shadow-inner">
                          <div className="min-w-0">
                            <span className="font-extrabold text-[#C8102E] block text-[10px]">
                              {c.fir_number}
                            </span>
                            <span className="font-semibold text-neutral-700 truncate block">
                              {isKn ? c.title_kn : c.title}
                            </span>
                          </div>
                          <Link 
                            href={`/cases/${c.id}`}
                            className="flex items-center justify-center p-1 rounded bg-[#C8102E]/10 text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Copy / TTS Tool Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-neutral-500 hover:text-neutral-800 bg-white border border-neutral-200 rounded-full shadow-sm hover:shadow transition"
                >
                  <Copy className="w-3 h-3 text-[#C8102E]" />
                  <span>{copied ? t('copySuccess') : (isKn ? 'ಕಾಪಿ ಮಾಡಿ' : 'Copy Text')}</span>
                </button>
                <button
                  onClick={handleSpeech}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold bg-white border border-neutral-200 rounded-full shadow-sm hover:shadow transition ${
                    speaking ? 'text-red-600 border-red-200 bg-red-50' : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  {speaking ? (
                    <>
                      <VolumeX className="w-3 h-3 text-red-500" />
                      <span>{isKn ? 'ನಿಲ್ಲಿಸಿ' : 'Stop Audio'}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3 h-3 text-[#C8102E]" />
                      <span>{isKn ? 'ಧ್ವನಿ ಕೇಳಿ' : 'Listen Answer'}</span>
                    </>
                  )}
                </button>
                <span className="text-[9px] text-neutral-400 font-extrabold uppercase ml-auto">
                  {message.language} MODE
                </span>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
export default MessageBubble;
