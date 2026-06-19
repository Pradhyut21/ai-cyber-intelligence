'use client';

import React, { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/supabase';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { ChatMiniNetwork } from '@/components/chat/ChatMiniNetwork';
import { FileText, Users, Link2, Sparkles, ArrowRight, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export default function ChatPage() {
  const { t, isKn } = useI18n();

  // Lifted state of entities mentioned in conversation
  const [mentionedCases, setMentionedCases] = useState<string[]>([]);
  const [mentionedAccused, setMentionedAccused] = useState<string[]>([]);
  const [suggestedQueries, setSuggestedQueries] = useState<string[]>([]);

  const handleEntitiesIdentified = (cases: string[], accused: string[], suggestions: string[]) => {
    setMentionedCases(cases);
    setMentionedAccused(accused);
    setSuggestedQueries(suggestions);
  };

  // Load detailed records for mentioned cases
  const caseRecords = db.getCases().filter(c => 
    mentionedCases.includes(c.fir_number)
  );

  // Load detailed records for mentioned accused
  const accusedRecords = db.getAccused().filter(a => 
    mentionedAccused.includes(a.id)
  );

  const getRiskColor = (score: number) => {
    if (score >= 75) return 'text-red-650 bg-red-50 border-red-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  };

  const [prefillQuery, setPrefillQuery] = useState('');

  const handleSuggestionClick = (query: string) => {
    setPrefillQuery(query);
  };

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        
        {/* Left Column (65%): Chat Window */}
        <div className="lg:col-span-6 xl:col-span-7">
          <ChatWindow 
            onEntitiesIdentified={handleEntitiesIdentified} 
            prefillQuery={prefillQuery}
            onPrefillHandled={() => setPrefillQuery('')}
          />
        </div>

        {/* Right Column (35%): Dynamic Context Panel */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-6">
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-5 h-[calc(100vh-80px)] overflow-y-auto">
            
            {/* Context Panel Title */}
            <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Sparkles className="w-5 h-5 text-[#C8102E]" />
              <h2 className="font-bold text-neutral-800 text-sm">
                {t('contextPanelTitle')}
              </h2>
            </div>

            {/* Section 1: Mini Relationship Graph */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                <Link2 className="w-4 h-4 text-[#C8102E]" />
                <span>{t('relatedNetwork')}</span>
              </div>
              <ChatMiniNetwork 
                mentionedCases={mentionedCases} 
                mentionedAccused={mentionedAccused} 
              />
            </div>

            {/* Section 2: Mentioned Cases cards */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                <FileText className="w-4 h-4 text-[#C8102E]" />
                <span>{t('mentionedCases')}</span>
              </div>
              
              {caseRecords.length === 0 ? (
                <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 text-center">
                  <p className="text-[10px] font-bold text-neutral-400">
                    {isKn ? 'ಯಾವುದೇ ಪ್ರಕರಣ ಪತ್ತೆಯಾಗಿಲ್ಲ' : 'No cases detected in conversation logs.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1">
                  {caseRecords.map((c) => (
                    <div 
                      key={c.id} 
                      className="p-3 border border-neutral-200 rounded-xl hover:bg-neutral-50 transition flex flex-col gap-1.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] bg-red-50 text-[#C8102E] border border-red-200 px-2 py-0.5 rounded font-extrabold tracking-wide">
                          {c.fir_number}
                        </span>
                        <span className="text-[9px] text-neutral-400 font-bold">
                          {c.date_reported}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-neutral-800 line-clamp-1">
                        {isKn ? c.title_kn : c.title}
                      </h4>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-neutral-400 font-medium">
                          {c.station}
                        </span>
                        <Link 
                          href={`/cases/${c.id}`}
                          className="text-[9px] font-bold text-[#C8102E] hover:underline flex items-center gap-0.5"
                        >
                          <span>Inspect</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section 3: Mentioned Accused cards */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                <Users className="w-4 h-4 text-[#C8102E]" />
                <span>{t('mentionedAccused')}</span>
              </div>

              {accusedRecords.length === 0 ? (
                <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 text-center">
                  <p className="text-[10px] font-bold text-neutral-400">
                    {isKn ? 'ಯಾವುದೇ ಆರೋಪಿ ಪತ್ತೆಯಾಗಿಲ್ಲ' : 'No suspects detected in conversation logs.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1">
                  {accusedRecords.map((a) => (
                    <div 
                      key={a.id} 
                      className="p-3 border border-neutral-200 rounded-xl hover:bg-neutral-50 transition flex items-center justify-between gap-3 shadow-sm"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-neutral-800 truncate block">
                          {a.name}
                        </span>
                        <span className="text-[10px] text-neutral-400 font-semibold block">
                          Alias: {a.alias || 'None'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[9px] border px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${getRiskColor(a.risk_score)}`}>
                          Risk: {a.risk_score}
                        </span>
                        <Link 
                          href={`/accused/${a.id}`}
                          className="p-1 rounded hover:bg-neutral-100 text-neutral-400 hover:text-[#C8102E] transition"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section 4: Suggested queries chips */}
            {suggestedQueries.length > 0 && (
              <div className="space-y-2 border-t border-neutral-100 pt-4 shrink-0">
                <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-[#C8102E]" />
                  <span>{t('suggestedQueries')}</span>
                </div>
                <div className="flex flex-col gap-2">
                  {suggestedQueries.map((query, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(query)}
                      className="text-left px-3 py-2 bg-neutral-50 hover:bg-red-50 hover:text-[#C8102E] hover:border-red-200 border border-neutral-200 text-xs font-semibold text-neutral-600 rounded-xl shadow-sm transition-all"
                    >
                      {query}
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
