'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { toast } from 'react-hot-toast';

import { 
  BellRing, 
  AlertCircle, 
  AlertTriangle, 
  Info, 
  Trash2, 
  Check, 
  Eye, 
  Compass, 
  ShieldAlert,
  Search
} from 'lucide-react';
import Link from 'next/link';

export default function AlertsPage() {
  const { t, isKn } = useI18n();
  const { alerts, dismissAlert, markAllAlertsRead } = useAppStore();

  // Filters State
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');

  // Filter alerts
  const filteredAlerts = alerts.filter(a => {
    if (a.read) return false; // Only show active unread operational alerts

    const matchesSeverity = severityFilter === 'All' || a.severity === severityFilter;
    const matchesDistrict = districtFilter === 'All' || a.district === districtFilter;

    return matchesSeverity && matchesDistrict;
  });

  // Group by severity for split rows/columns layout
  const criticalList = filteredAlerts.filter(a => a.severity === 'CRITICAL');
  const warningList = filteredAlerts.filter(a => a.severity === 'WARNING');
  const watchList = filteredAlerts.filter(a => a.severity === 'WATCH');

  const severityConfigs = {
    CRITICAL: {
      border: 'border-l-4 border-l-[#C8102E]',
      bg: 'bg-red-50/50 hover:bg-red-50 transition',
      badge: 'bg-red-100 text-[#C8102E]',
      icon: AlertCircle
    },
    WARNING: {
      border: 'border-l-4 border-l-amber-500',
      bg: 'bg-amber-50/30 hover:bg-amber-50/70 transition',
      badge: 'bg-amber-100 text-amber-800',
      icon: AlertTriangle
    },
    WATCH: {
      border: 'border-l-4 border-l-blue-500',
      bg: 'bg-blue-50/20 hover:bg-blue-50/60 transition',
      badge: 'bg-blue-100 text-blue-800',
      icon: Info
    }
  };

  const getRelativeTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 60) return isKn ? `${diffMins} ನಿಮಿಷಗಳ ಹಿಂದೆ` : `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return isKn ? `${diffHours} ಗಂಟೆಗಳ ಹಿಂದೆ` : `${diffHours}h ago`;
    return isoString.split('T')[0];
  };

  return (
    <div className="p-6 space-y-6">
      
      {/* Filters & Control Row */}
      <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between select-none">
        
        <div className="flex items-center gap-2">
          <BellRing className="w-5 h-5 text-[#C8102E]" />
          <h2 className="font-extrabold text-neutral-850 text-sm">
            {t('alertsManagement')}
          </h2>
        </div>

        {/* Filters */}
        <div className="w-full md:w-auto flex flex-wrap gap-3 items-center text-xs font-semibold text-neutral-600">
          
          <div className="flex items-center gap-1.5 bg-neutral-50 px-2 py-1.5 rounded border border-neutral-200">
            <ShieldAlert className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>Severity</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-transparent font-bold focus:outline-none ml-1 cursor-pointer text-neutral-800"
            >
              <option value="All">All Severities</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="WARNING">WARNING</option>
              <option value="WATCH">WATCH LIST</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-neutral-50 px-2 py-1.5 rounded border border-neutral-200">
            <Compass className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>District</span>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="bg-transparent font-bold focus:outline-none ml-1 cursor-pointer text-neutral-800"
            >
              <option value="All">All Districts</option>
              <option value="Bengaluru Urban">Bengaluru Urban</option>
              <option value="Mysuru">Mysuru</option>
              <option value="Mangaluru">Mangaluru</option>
              <option value="Hubballi">Hubballi</option>
              <option value="Belagavi">Belagavi</option>
              <option value="Kalaburagi">Kalaburagi</option>
              <option value="Davanagere">Davanagere</option>
              <option value="Shivamogga">Shivamogga</option>
              <option value="Tumakuru">Tumakuru</option>
              <option value="Vijayapura">Vijayapura</option>
            </select>
          </div>

          {filteredAlerts.length > 0 && (
            <button 
              onClick={() => {
                markAllAlertsRead();
                toast.success("Alert marked as resolved");
              }}
              className="flex items-center gap-1 bg-[#C8102E]/10 hover:bg-[#C8102E] text-[#C8102E] hover:text-white px-3 py-1.5 rounded border border-red-200/50 transition font-bold"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{t('markAllRead')}</span>
            </button>
          )}


        </div>

      </div>

      {/* Main Grid View */}
      {filteredAlerts.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border text-center select-none">
          <span className="text-3xl block mb-2">🛡️</span>
          <h4 className="text-sm font-bold text-neutral-700">All Operational Parameters Nominal</h4>
          <p className="text-xs text-neutral-400 max-w-xs mx-auto mt-1 leading-relaxed">
            No active threat alerts registered. All districts limits report normal activity thresholds.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* COLUMN 1: CRITICAL THREATS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2 select-none">
              <span className="text-[10px] font-black text-red-650 tracking-wider uppercase">
                {t('criticalAlerts')} ({criticalList.length})
              </span>
            </div>
            
            {criticalList.length === 0 ? (
              <p className="text-[10px] text-neutral-400 font-bold italic py-4">No critical notices.</p>
            ) : (
              criticalList.map(a => renderAlertCard(a))
            )}
          </div>

          {/* COLUMN 2: WARNING ALERTS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2 select-none">
              <span className="text-[10px] font-black text-amber-605 tracking-wider uppercase">
                {t('warningAlerts')} ({warningList.length})
              </span>
            </div>

            {warningList.length === 0 ? (
              <p className="text-[10px] text-neutral-400 font-bold italic py-4">No warning alerts.</p>
            ) : (
              warningList.map(a => renderAlertCard(a))
            )}
          </div>

          {/* COLUMN 3: WATCH LIST ALERTS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2 select-none">
              <span className="text-[10px] font-black text-blue-605 tracking-wider uppercase">
                {t('watchAlerts')} ({watchList.length})
              </span>
            </div>

            {watchList.length === 0 ? (
              <p className="text-[10px] text-neutral-400 font-bold italic py-4">No watch entries logged.</p>
            ) : (
              watchList.map(a => renderAlertCard(a))
            )}
          </div>

        </div>
      )}

    </div>
  );

  function renderAlertCard(alert: any) {
    const conf = severityConfigs[alert.severity as keyof typeof severityConfigs] || severityConfigs.WATCH;
    const Icon = conf.icon;
    const path = alert.linked_type === 'case' ? `/cases/${alert.linked_id}` : `/accused/${alert.linked_id}`;

    return (
      <div 
        key={alert.id} 
        className={`p-4 rounded-xl border border-neutral-200 flex flex-col justify-between gap-3 shadow-sm ${conf.border} ${conf.bg}`}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between select-none">
            <div className="flex items-center gap-1.5">
              <Icon className="w-4 h-4 text-neutral-500 shrink-0" />
              <span className={`text-[9px] px-2 py-0.5 rounded font-extrabold uppercase ${conf.badge}`}>
                {alert.severity}
              </span>
            </div>
            <span className="text-[9px] text-neutral-400 font-bold">
              {getRelativeTime(alert.timestamp)}
            </span>
          </div>

          <p className="text-xs text-neutral-700 font-semibold leading-relaxed">
            {alert.description}
          </p>
        </div>

        <div className="border-t border-neutral-200/50 pt-3 flex items-center justify-between text-[10px] select-none shrink-0">
          <span className="font-bold text-neutral-500 bg-neutral-100 border px-2 py-0.5 rounded">
            {alert.district}
          </span>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                dismissAlert(alert.id);
                toast.success("Alert marked as resolved");
              }}
              className="p-1 text-neutral-450 hover:text-[#C8102E] transition rounded hover:bg-neutral-200"
              title="Dismiss warning"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>

            <Link
              href={path}
              className="flex items-center gap-1 px-3 py-1 bg-white border border-neutral-300 rounded hover:bg-neutral-50 font-bold text-neutral-700 transition"
            >
              <Eye className="w-3 h-3 text-[#C8102E]" />
              <span>{t('viewLinkedEntity')}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
