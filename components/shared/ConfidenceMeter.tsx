import React from 'react';
import { useI18n } from '@/lib/i18n';
import { CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

interface ConfidenceMeterProps {
  level: 'High' | 'Medium' | 'Low' | string;
  reason?: string;
  className?: string;
}

export const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({ level, reason, className = '' }) => {
  const { t } = useI18n();
  
  const normLevel = String(level).toLowerCase();

  const config = {
    high: {
      label: 'HIGH CONFIDENCE (90%+ Grounded)',
      labelKn: 'ಹೆಚ್ಚಿನ ವಿಶ್ವಾಸಾರ್ಹತೆ (೯೦%+ ಆಧಾರಿತ)',
      color: 'bg-emerald-500',
      text: 'text-emerald-700',
      bg: 'bg-emerald-50 border-emerald-200',
      icon: CheckCircle2
    },
    medium: {
      label: 'MEDIUM CONFIDENCE (60%-90% Grounded)',
      labelKn: 'ಮಧ್ಯಮ ವಿಶ್ವಾಸಾರ್ಹತೆ (೬೦%-೯೦% ಆಧಾರಿತ)',
      color: 'bg-amber-500',
      text: 'text-amber-700',
      bg: 'bg-amber-50 border-amber-200',
      icon: AlertTriangle
    },
    low: {
      label: 'LOW CONFIDENCE (Under 60% Grounded)',
      labelKn: 'ಕಡಿಮೆ ವಿಶ್ವಾಸಾರ್ಹತೆ (೬೦% ಕ್ಕಿಂತ ಕಡಿಮೆ)',
      color: 'bg-red-500',
      text: 'text-red-700',
      bg: 'bg-red-50 border-red-200',
      icon: AlertCircle
    }
  };

  const current = config[normLevel as 'high'|'medium'|'low'] || config.medium;
  const Icon = current.icon;
  const { isKn } = useI18n();

  return (
    <div className={`p-3 border rounded-xl ${current.bg} ${className}`}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase">
          <Icon className="w-4 h-4 shrink-0" />
          <span className={current.text}>{isKn ? current.labelKn : current.label}</span>
        </div>
      </div>
      
      {/* Confidence progress bar */}
      <div className="w-full bg-neutral-200/80 rounded-full h-1.5 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${current.color}`}
          style={{ 
            width: normLevel === 'high' ? '95%' : normLevel === 'low' ? '30%' : '70%' 
          }}
        />
      </div>

      {reason && (
        <p className="mt-2 text-[10px] text-neutral-500 leading-relaxed font-medium">
          <span className="font-semibold text-neutral-700">{isKn ? 'ಕಾರಣ: ' : 'Reason: '}</span>
          {reason}
        </p>
      )}
    </div>
  );
};
export default ConfidenceMeter;
