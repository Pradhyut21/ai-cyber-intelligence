'use client';

import React from 'react';
import { Case } from '@/lib/db-seed';
import { useI18n } from '@/lib/i18n';
import Link from 'next/link';
import { 
  Lock, 
  Users, 
  Laptop, 
  Coins, 
  Skull, 
  HelpCircle,
  Eye, 
  Calendar, 
  MapPin, 
  Briefcase,
  AlertCircle
} from 'lucide-react';

interface CaseCardProps {
  caseItem: Case;
}

export const CaseCard: React.FC<CaseCardProps> = ({ caseItem }) => {
  const { t, isKn } = useI18n();

  // Pick appropriate icon based on crime category
  const getCrimeIcon = (type: Case['crime_type']) => {
    switch (type) {
      case 'theft': return Lock;
      case 'assault': return Users;
      case 'cybercrime': return Laptop;
      case 'financial fraud': return Coins;
      case 'organized crime': return AlertCircle;
      case 'trafficking': return Briefcase;
      case 'narcotics': return AlertCircle;
      case 'homicide': return Skull;
      default: return HelpCircle;
    }
  };

  const statusColors = {
    open: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    under_investigation: 'bg-amber-50 text-amber-700 border border-amber-200',
    closed: 'bg-neutral-100 text-neutral-500 border border-neutral-250'
  };

  const IconComponent = getCrimeIcon(caseItem.crime_type);

  return (
    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition duration-200 p-5 flex flex-col justify-between h-[190px]">
      <div className="space-y-2.5">
        
        {/* FIR Badge & Status Pill */}
        <div className="flex items-center justify-between select-none">
          <span className="text-[10px] bg-red-50 text-[#C8102E] border border-red-200 px-2 py-0.5 rounded font-extrabold tracking-wide">
            {caseItem.fir_number}
          </span>
          <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
            statusColors[caseItem.status] || statusColors.open
          }`}>
            {t(`status_${caseItem.status}` as any)}
          </span>
        </div>

        {/* Case Title */}
        <h4 className="text-xs font-bold text-neutral-800 line-clamp-2 leading-snug">
          {isKn ? caseItem.title_kn : caseItem.title}
        </h4>
      </div>

      {/* Meta indicators & inspect button */}
      <div className="border-t border-neutral-100 pt-3 flex items-center justify-between text-[10px] text-neutral-500 font-semibold select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-neutral-450" />
            <span>{caseItem.date_reported}</span>
          </span>
          <span className="flex items-center gap-0.5">
            <MapPin className="w-3.5 h-3.5 text-neutral-450" />
            <span className="truncate max-w-[90px]">{caseItem.district}</span>
          </span>
          <span className="flex items-center gap-0.5 p-1 bg-neutral-100 rounded text-neutral-600">
            <IconComponent className="w-3.5 h-3.5 text-[#C8102E]" />
          </span>
        </div>

        <Link
          href={`/cases/${caseItem.id}`}
          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-[#C8102E] hover:bg-red-800 text-white font-bold text-[10px] shadow-sm transition"
        >
          <Eye className="w-3 h-3" />
          <span>Inspect</span>
        </Link>
      </div>
    </div>
  );
};
export default CaseCard;
