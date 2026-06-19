'use client';

import React, { useState } from 'react';
import { Accused } from '@/lib/db-seed';
import { useI18n } from '@/lib/i18n';
import Link from 'next/link';
import { ShieldAlert, User, Scale, ArrowRight } from 'lucide-react';

interface OffenderCardProps {
  offender: Accused;
}

export const OffenderCard: React.FC<OffenderCardProps> = ({ offender }) => {
  const { t, isKn } = useI18n();
  const [imgError, setImgError] = useState(false);

  const getRiskColor = (score: number) => {
    if (score >= 75) return 'bg-red-50 text-red-700 border border-red-200';
    if (score >= 50) return 'bg-amber-50 text-amber-700 border border-amber-200';
    return 'bg-emerald-50 text-emerald-700 border border-emerald-250';
  };

  const initials = offender.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition duration-200 p-5 flex items-center gap-5 h-[140px]">
      
      {/* Photo Avatar */}
      <div className="w-20 h-20 rounded-full border-2 border-[#C8102E] shadow-md flex items-center justify-center shrink-0 overflow-hidden bg-neutral-50 relative select-none">
        {!imgError ? (
          <img
            src={`https://api.dicebear.com/7.x/personas/svg?seed=${offender.id}`}
            alt={offender.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="text-sm font-extrabold text-[#C8102E]">
            {initials}
          </span>
        )}
      </div>

      {/* Details Area */}
      <div className="flex-1 min-w-0 flex flex-col justify-between h-full py-1">
        <div className="space-y-0.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-neutral-850 truncate hover:text-[#C8102E] transition">
              <Link href={`/accused/${offender.id}`}>{offender.name}</Link>
            </h4>
            
            {/* Repeat Offender Stamp */}
            {offender.repeat_offender && (
              <span className="text-[8px] bg-red-950/10 text-[#C8102E] px-1.5 py-0.25 rounded font-extrabold uppercase border border-red-200/50 select-none">
                REPEAT
              </span>
            )}
          </div>
          <p className="text-[10px] text-neutral-400 font-bold">
            Alias: {offender.alias || 'No registered alias'}
          </p>
        </div>

        {/* Accused risk badge and link */}
        <div className="flex items-center justify-between text-[10px] text-neutral-500 font-semibold select-none border-t border-neutral-100/50 pt-2 shrink-0">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${getRiskColor(offender.risk_score)}`}>
              Risk: {offender.risk_score}
            </span>
            <span className="flex items-center gap-0.5 font-bold text-neutral-400">
              <Scale className="w-3.5 h-3.5" />
              <span>{offender.total_cases} {isKn ? 'ಕಡತಗಳು' : 'Cases'}</span>
            </span>
          </div>

          <Link
            href={`/accused/${offender.id}`}
            className="flex items-center justify-center p-1.5 rounded-lg bg-neutral-100 hover:bg-[#C8102E] text-neutral-400 hover:text-white transition shadow-sm border border-neutral-200"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

    </div>
  );
};
export default OffenderCard;
