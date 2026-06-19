'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useI18n } from '@/lib/i18n';
import { useAppStore } from '@/lib/store';
import { db } from '@/lib/supabase';
import { StatCard } from '@/components/dashboard/StatCard';
import { AlertFeed } from '@/components/dashboard/AlertFeed';
import { QuickQuery } from '@/components/dashboard/QuickQuery';
import { RecentCases } from '@/components/dashboard/RecentCases';
import { CrimeTypeChart } from '@/components/dashboard/CrimeTypeChart';
import { 
  FolderOpen, 
  Users, 
  ShieldAlert, 
  BellRing,
  PieChart as PieIcon,
  TrendingUp
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  Legend
} from 'recharts';

// Lazy load Leaflet Map to avoid SSR errors
const LiveHotspotMap = dynamic(() => import('@/components/dashboard/LiveHotspotMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] bg-red-50/20 border border-red-100 rounded-xl flex flex-col items-center justify-center animate-pulse">
      <span className="text-xs text-red-700 font-extrabold uppercase tracking-wide font-sans">Loading map environment...</span>
    </div>
  )

});

export default function DashboardPage() {
  const { t, isKn } = useI18n();
  const { alerts } = useAppStore();

  const cases = db.getCases();
  const accused = db.getAccused();
  
  // Calculate stats
  const activeCasesCount = cases.filter(c => c.status !== 'closed').length;
  const totalAccusedCount = accused.length;
  const highRiskOffendersCount = accused.filter(a => a.risk_score >= 75).length;
  const alertsCount = alerts.filter(a => !a.read && a.severity === 'CRITICAL').length;

  // Chart 2: District monthly trends (Last 6 Months)
  // Aggregate mock trends for top districts: Bengaluru Urban, Mysuru, Hubballi, Others
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const lineData = months.map(m => {
    const filterByDist = (d: string) => {
      return db.getCrimeTrends()
        .filter(t => t.month === m && t.district === d)
        .reduce((sum, item) => sum + item.count, 0);
    };

    const filterOtherDistricts = () => {
      const mainDists = ['Bengaluru Urban', 'Mysuru', 'Hubballi'];
      return db.getCrimeTrends()
        .filter(t => t.month === m && !mainDists.includes(t.district))
        .reduce((sum, item) => sum + item.count, 0);
    };

    return {
      name: m,
      'Bengaluru': filterByDist('Bengaluru Urban'),
      'Mysuru': filterByDist('Mysuru'),
      'Hubballi': filterByDist('Hubballi'),
      'Others': filterOtherDistricts()
    };
  });

  return (
    <div className="p-6 space-y-6">
      {/* Hero statistics row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard 
          title={t('activeCases')} 
          value={activeCasesCount} 
          icon={FolderOpen} 
          trend={4.2} 
        />
        <StatCard 
          title={t('totalAccused')} 
          value={totalAccusedCount} 
          icon={Users} 
          trend={-1.5} 
        />
        <StatCard 
          title={t('highRiskOffenders')} 
          value={highRiskOffendersCount} 
          icon={ShieldAlert} 
          trend={8.7} 
        />
        <StatCard 
          title={t('alertsToday')} 
          value={alertsCount} 
          icon={BellRing} 
          trend={12.5} 
        />
      </div>

      {/* Second Row: Live Hotspot Map (60%) & Recent Alerts Feed (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        <div className="lg:col-span-6 bg-white p-5 rounded-xl shadow-sm border border-neutral-200 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="font-bold text-neutral-800 text-sm flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8102E] animate-pulse"></span>
              {t('liveHotspots')}
            </h3>
          </div>
          <LiveHotspotMap />
        </div>
        <div className="lg:col-span-4">
          <AlertFeed />
        </div>
      </div>

      {/* Third Row: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crime Type Distribution */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-neutral-200">
          <h3 className="font-bold text-neutral-800 text-sm flex items-center gap-2 mb-6">
            <PieIcon className="w-4 h-4 text-[#C8102E]" />
            {t('crimeDistribution')}
          </h3>
          <CrimeTypeChart />
        </div>

        {/* 6 Months Trend by District */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-neutral-200">
          <h3 className="font-bold text-neutral-800 text-sm flex items-center gap-2 mb-6">
            <TrendingUp className="w-4 h-4 text-[#C8102E]" />
            {t('monthlyTrends')}
          </h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '10px' }} />
                <YAxis stroke="#94a3b8" style={{ fontSize: '10px' }} />
                <ChartTooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Legend 
                  iconSize={10} 
                  iconType="plainline" 
                  wrapperStyle={{ fontSize: '9px', paddingTop: '10px' }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="Bengaluru" 
                  stroke="#C8102E" 
                  strokeWidth={2.5} 
                  activeDot={{ r: 6 }} 
                />
                <Line type="monotone" dataKey="Mysuru" stroke="#3B82F6" strokeWidth={1.5} />
                <Line type="monotone" dataKey="Hubballi" stroke="#10B981" strokeWidth={1.5} />
                <Line type="monotone" dataKey="Others" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Fourth Row: Recent Cases list & Quick Query */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        <div className="lg:col-span-4">
          <RecentCases />
        </div>
        <div className="lg:col-span-6 flex flex-col justify-center">
          <QuickQuery />
        </div>
      </div>
    </div>
  );
}
