'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { AlertCircle, AlertTriangle, Info, BellRing, Eye, Check } from 'lucide-react';
import Link from 'next/link';

export const AlertFeed: React.FC = () => {
  const { alerts, dismissAlert, markAllAlertsRead } = useAppStore();
  const { t, isKn } = useI18n();

  const activeAlerts = alerts.filter(a => !a.read).slice(0, 5); // top 5 unread

  const severityConfig = {
    CRITICAL: {
      border: 'border-l-4 border-l-[#C8102E]',
      bg: 'bg-red-50/50 hover:bg-red-50 transition',
      text: 'text-[#C8102E] font-bold text-xs',
      badge: 'bg-red-100 text-[#C8102E]',
      icon: AlertCircle
    },
    WARNING: {
      border: 'border-l-4 border-l-amber-500',
      bg: 'bg-amber-50/30 hover:bg-amber-50/70 transition',
      text: 'text-amber-700 font-bold text-xs',
      badge: 'bg-amber-100 text-amber-800',
      icon: AlertTriangle
    },
    WATCH: {
      border: 'border-l-4 border-l-blue-500',
      bg: 'bg-blue-50/20 hover:bg-blue-50/60 transition',
      text: 'text-blue-700 font-bold text-xs',
      badge: 'bg-blue-100 text-blue-800',
      icon: Info
    }
  };

  const getRelativeTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 60) {
      return isKn ? `${diffMins} ನಿಮಿಷಗಳ ಹಿಂದೆ` : `${diffMins}m ago`;
    }
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) {
      return isKn ? `${diffHours} ಗಂಟೆಗಳ ಹಿಂದೆ` : `${diffHours}h ago`;
    }
    return isoString.split('T')[0];
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 flex flex-col h-[360px]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100 shrink-0">
        <div className="flex items-center gap-2">
          <BellRing className="w-4 h-4 text-[#C8102E]" />
          <h3 className="font-bold text-neutral-800 text-sm">
            {t('recentAlerts')}
          </h3>
        </div>
        {activeAlerts.length > 0 && (
          <button 
            onClick={markAllAlertsRead}
            className="text-[10px] font-bold text-neutral-500 hover:text-[#C8102E] transition flex items-center gap-1"
          >
            <Check className="w-3 h-3" />
            {t('markAllRead')}
          </button>
        )}
      </div>

      {/* Alert Feed Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {activeAlerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <span className="text-2xl mb-1">🛡️</span>
            <p className="text-xs font-bold text-neutral-400">
              {isKn ? 'ಯಾವುದೇ ಸಕ್ರಿಯ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ' : 'All systems clear. No new alerts.'}
            </p>
          </div>
        ) : (
          activeAlerts.map((alert) => {
            const conf = severityConfig[alert.severity as keyof typeof severityConfig] || severityConfig.WATCH;
            const Icon = conf.icon;
            
            // Calculate detail page path
            const inspectPath = alert.linked_type === 'case' 
              ? `/cases/${alert.linked_id}` 
              : `/accused/${alert.linked_id}`;

            return (
              <div 
                key={alert.id} 
                className={`p-3 rounded-lg border border-neutral-200 flex flex-col justify-between gap-2 shadow-sm ${conf.border} ${conf.bg}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wider ${conf.badge}`}>
                        {alert.severity}
                      </span>
                      <span className="text-[10px] text-neutral-400 font-bold">
                        {getRelativeTime(alert.timestamp)}
                      </span>
                      <span className="text-[10px] text-neutral-600 font-bold bg-neutral-100 px-1.5 py-0.25 rounded border">
                        {alert.district}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-700 font-medium leading-relaxed">
                      {alert.description}
                    </p>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="flex items-center justify-end gap-2 border-t border-neutral-200/50 pt-2 shrink-0">
                  <button 
                    onClick={() => dismissAlert(alert.id)}
                    className="px-2 py-1 text-[9px] font-bold text-neutral-400 hover:text-neutral-600 transition"
                  >
                    {t('dismiss')}
                  </button>
                  <Link 
                    href={inspectPath}
                    className="flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold bg-white border border-neutral-300 rounded hover:bg-neutral-50 text-neutral-700 transition"
                  >
                    <Eye className="w-2.5 h-2.5 text-[#C8102E]" />
                    <span>{t('viewLinkedEntity')}</span>
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
export default AlertFeed;
