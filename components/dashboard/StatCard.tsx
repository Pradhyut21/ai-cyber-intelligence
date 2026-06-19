import React from 'react';
import { ArrowUpRight, ArrowDownRight, LucideIcon } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend: number; // positive = up, negative = down
  trendLabel?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  trendLabel = 'vs last month',
  className = ''
}) => {
  const { isKn } = useI18n();
  const isUp = trend >= 0;

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-neutral-200 border-t-4 border-t-[#C8102E] p-5 flex justify-between items-start transition hover:shadow-md ${className}`}>
      <div className="space-y-2">
        <span className="text-xs font-bold tracking-wider text-neutral-400 uppercase">
          {title}
        </span>
        <h3 className="text-3xl font-extrabold text-neutral-800 leading-tight">
          {value}
        </h3>
        <div className="flex items-center gap-1">
          {isUp ? (
            <ArrowUpRight className="w-3.5 h-3.5 text-red-600 font-bold" />
          ) : (
            <ArrowDownRight className="w-3.5 h-3.5 text-emerald-600 font-bold" />
          )}
          <span className={`text-xs font-bold ${isUp ? 'text-red-600' : 'text-emerald-600'}`}>
            {Math.abs(trend)}%
          </span>
          <span className="text-[10px] text-neutral-400 font-semibold uppercase ml-1">
            {isKn ? 'ಕಳೆದ ತಿಂಗಳಿಗಿಂತ' : trendLabel}
          </span>
        </div>
      </div>
      <div className="p-2.5 bg-neutral-50 rounded-lg text-neutral-500 border border-neutral-100">
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
};
export default StatCard;
