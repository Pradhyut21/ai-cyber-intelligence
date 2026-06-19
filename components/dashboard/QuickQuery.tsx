'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { ArrowRight, Sparkles } from 'lucide-react';

export const QuickQuery: React.FC = () => {
  const router = useRouter();
  const { t, isKn } = useI18n();
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    // Route to chat with query pre-filled in search parameters
    router.push(`/chat?query=${encodeURIComponent(query)}`);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-5 w-full">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-[#C8102E] animate-pulse" />
          <span>{isKn ? 'ತ್ವರಿತ ಎಐ ಸಂಭಾಷಣೆ ತನಿಖೆ' : 'Quick AI Investigation Query'}</span>
        </div>
        
        <div className="relative flex items-center">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('quickQueryPlaceholder')}
            className="w-full pl-4 pr-32 py-3 bg-neutral-50 focus:bg-white text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E] transition-all"
          />
          <button
            type="submit"
            className="absolute right-2 px-4 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <span>{t('askButton')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
};
export default QuickQuery;
