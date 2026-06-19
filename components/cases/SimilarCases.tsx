'use client';

import React from 'react';
import { Case } from '@/lib/db-seed';
import { db } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import Link from 'next/link';

interface SimilarCasesProps {
  currentCase: Case;
}

export const SimilarCases: React.FC<SimilarCasesProps> = ({ currentCase }) => {
  const { isKn } = useI18n();

  // Find 3 other cases with matching crime_type
  let similar = db.getCases()
    .filter(c => c.id !== currentCase.id && c.crime_type === currentCase.crime_type)
    .slice(0, 3);

  // If we don't have 3, fill with other cases of similar district to avoid empty slots
  if (similar.length < 3) {
    const extra = db.getCases()
      .filter(c => c.id !== currentCase.id && c.crime_type !== currentCase.crime_type && c.district === currentCase.district)
      .slice(0, 3 - similar.length);
    similar = [...similar, ...extra];
  }

  if (similar.length === 0) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <span className="bg-red-50 text-[#C8102E] border border-red-200 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">Open</span>;
      case 'under_investigation':
        return <span className="bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">Active</span>;
      case 'closed':
        return <span className="bg-emerald-50 text-emerald-700 border border-emerald-250 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">Closed</span>;
      default:
        return <span className="bg-neutral-50 text-neutral-500 border border-neutral-200 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">{status}</span>;
    }
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4 select-none">
      <h3 className="font-bold text-neutral-800 text-sm border-b border-neutral-100 pb-2 mb-3 uppercase tracking-wider text-neutral-400">
        Similar Cases
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {similar.map((c) => (
          <div 
            key={c.id} 
            className="p-3 border border-neutral-200 rounded-xl hover:bg-neutral-50/50 hover:border-neutral-350 transition flex flex-col justify-between h-[160px] bg-neutral-50/10"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[9px] bg-red-50 text-[#C8102E] border border-red-200 px-2 py-0.5 rounded font-extrabold tracking-wide">
                  {c.fir_number}
                </span>
                {getStatusBadge(c.status)}
              </div>
              <h4 className="text-[11px] font-black text-neutral-850 line-clamp-2 leading-snug">
                {isKn ? c.title_kn : c.title}
              </h4>
            </div>
            
            <Link 
              href={`/cases/${c.id}`}
              className="w-full py-1.5 bg-[#C8102E] hover:bg-red-800 text-white font-extrabold text-[10px] rounded-lg shadow-sm text-center block transition-all"
            >
              View Case
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SimilarCases;
