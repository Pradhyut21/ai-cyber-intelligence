'use client';

import React from 'react';
import { db } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import Link from 'next/link';
import { Calendar, FileText, ArrowUpRight } from 'lucide-react';

export const RecentCases: React.FC = () => {
  const { t, isKn } = useI18n();
  // Get cases sorted by date reported (most recent first)
  const recentCases = db.getCases()
    .sort((a, b) => new Date(b.date_reported).getTime() - new Date(a.date_reported).getTime())
    .slice(0, 5);

  const statusColors = {
    open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    under_investigation: 'bg-amber-50 text-amber-700 border-amber-200',
    closed: 'bg-neutral-50 text-neutral-500 border-neutral-200'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-5 flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-4">
        <h3 className="font-bold text-neutral-800 text-sm flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#C8102E]" />
          <span>{isKn ? 'ಇತ್ತೀಚಿನ ಪ್ರಕರಣಗಳು' : 'Recent Case Logs'}</span>
        </h3>
        <Link 
          href="/cases"
          className="text-[10px] font-bold text-[#C8102E] hover:underline flex items-center gap-0.5"
        >
          <span>{isKn ? 'ಎಲ್ಲಾ ಪ್ರಕರಣಗಳು' : 'View All'}</span>
          <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {recentCases.map((c) => {
          const statusStyle = statusColors[c.status] || statusColors.open;
          return (
            <div 
              key={c.id} 
              className="p-3 border border-neutral-150 rounded-lg hover:bg-neutral-50/60 transition flex justify-between items-center gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-red-50 text-[#C8102E] border border-red-200 px-2 py-0.5 rounded font-extrabold tracking-wide">
                    {c.fir_number}
                  </span>
                  <span className={`text-[9px] border px-2 py-0.25 rounded-full font-bold uppercase tracking-wider ${statusStyle}`}>
                    {t(`status_${c.status}` as any)}
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-neutral-800 truncate">
                  {isKn ? c.title_kn : c.title}
                </h4>
                <div className="flex items-center gap-1 text-[10px] text-neutral-400 font-medium">
                  <Calendar className="w-3 h-3" />
                  <span>{c.date_reported}</span>
                  <span className="mx-1">•</span>
                  <span>{c.district}</span>
                </div>
              </div>

              <Link 
                href={`/cases/${c.id}`}
                className="p-1.5 rounded hover:bg-red-50 hover:text-[#C8102E] text-neutral-400 transition"
              >
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default RecentCases;
