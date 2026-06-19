'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/supabase';
import { DISTRICTS } from '@/lib/db-seed';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, TrendingUp, Compass, Users, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';

// Lazy load Leaflet Map
const AnalyticsMap = dynamic(() => import('@/components/analytics/AnalyticsMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[460px] bg-red-50/20 border border-red-100 rounded-xl flex flex-col items-center justify-center animate-pulse">
      <span className="text-xs text-red-700 font-extrabold uppercase tracking-wide font-sans">Loading geospatial layers...</span>
    </div>
  )

});

export default function AnalyticsPage() {
  const { t, isKn } = useI18n();
  const [activeTab, setActiveTab] = useState<'trends' | 'hotspots' | 'demographics' | 'forecasting'>('trends');

  // Filter States for Trends Tab
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedCrimeType, setSelectedCrimeType] = useState<string>('All');

  // Filter States for Hotspots Tab
  const [hotspotCrimeType, setHotspotCrimeType] = useState<string>('');
  const [hotspotTimeRange, setHotspotTimeRange] = useState<number>(6); // Months ago slider

  // Raw aggregates state
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const crimeTypes = ['theft', 'assault', 'cybercrime', 'financial fraud', 'organized crime', 'trafficking', 'narcotics', 'homicide'];

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetch('/api/analytics');
        const data = await res.json();
        setStats(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const COLORS = ['#C8102E', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#64748B'];

  // Handle monthly trends filter adjustments
  const getFilteredMonthlyTrends = () => {
    if (!stats || !stats.monthlyTrends) return [];
    
    // Map trends
    return stats.monthlyTrends.map((trend: any) => {
      const row: any = { month: trend.month };
      
      if (selectedDistrict === 'All') {
        // Sum all districts
        row.Total = DISTRICTS.reduce((sum, dist) => sum + (trend[dist] || 0), 0);
      } else {
        row[selectedDistrict] = trend[selectedDistrict] || 0;
      }
      return row;
    });
  };

  // Predefined early warning district risk items
  const riskDistricts = [
    { name: 'Tumakuru', level: 'CRITICAL', arrow: '↑', forecast: '+18% incidents', action: 'Increase patrol frequency' },
    { name: 'Bengaluru Urban', level: 'HIGH', arrow: '↑', forecast: '+34% incidents', action: 'Increase patrol frequency' },
    { name: 'Mysuru', level: 'MEDIUM', arrow: '↓', forecast: '-5% incidents', action: 'Monitor known offenders' },
    { name: 'Davanagere', level: 'LOW', arrow: '→', forecast: '+1% incidents', action: 'Monitor known offenders' }
  ];

  if (loading || !stats) {
    return (
      <div className="p-6 space-y-6 animate-pulse select-none">
        <div className="h-8 bg-red-100/50 rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-red-50/20 rounded-xl border border-red-100/30 p-4 space-y-2">
              <div className="h-4 bg-red-100/40 rounded w-1/2"></div>
              <div className="h-6 bg-red-100/60 rounded w-3/4"></div>
            </div>
          ))}
        </div>
        <div className="h-96 bg-red-50/10 rounded-xl border border-red-100/30 flex items-center justify-center">
          <span className="text-xs text-red-700 font-extrabold uppercase tracking-wide">Compiling analytical metrics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      
      {/* Early warning notification banners */}
      {activeTab === 'forecasting' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3 text-red-800 animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertTriangle className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5 animate-bounce" />
          <div className="space-y-1">
            <h5 className="font-bold text-xs uppercase tracking-wide text-[#C8102E]">
              {isKn ? 'ಅಪಾಯ ಮುನ್ನೆಚ್ಚರಿಕೆ ಸಂದೇಶ' : 'Early Warning Threshold Cross'}
            </h5>
            <p className="text-xs font-semibold leading-relaxed">
              {t('earlyWarningBanner')}
            </p>
          </div>
        </div>
      )}

      {/* Tabs navigation */}
      <div className="flex border-b border-neutral-200 bg-white p-1 rounded-xl shadow-sm border select-none">
        <button
          onClick={() => setActiveTab('trends')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'trends' 
              ? 'bg-[#C8102E] text-white shadow-sm' 
              : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>{isKn ? 'ಅಪರಾಧ ಪ್ರವೃತ್ತಿ' : 'Crime Trends'}</span>
        </button>
        <button
          onClick={() => setActiveTab('hotspots')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'hotspots' 
              ? 'bg-[#C8102E] text-white shadow-sm' 
              : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>{isKn ? 'ಹಾಟ್‌ಸ್ಪಾಟ್‌ಗಳು' : 'Geospatial Hotspots'}</span>
        </button>
        <button
          onClick={() => setActiveTab('demographics')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'demographics' 
              ? 'bg-[#C8102E] text-white shadow-sm' 
              : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{isKn ? 'ಜನಸಂಖ್ಯಾಶಾಸ್ತ್ರ' : 'Demographics'}</span>
        </button>
        <button
          onClick={() => setActiveTab('forecasting')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'forecasting' 
              ? 'bg-[#C8102E] text-white shadow-sm' 
              : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>{isKn ? 'ಮುನ್ಸೂಚನೆ' : 'Risk Forecasting'}</span>
        </button>
      </div>

      {/* Tabs Content rendering */}
      <div className="space-y-6">
        
        {/* TAB 1: TRENDS */}
        {activeTab === 'trends' && (
          <div className="space-y-6">
            
            {/* Filters Row */}
            <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm flex flex-wrap gap-4 items-center select-none">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-500">
                <Compass className="w-4 h-4 text-[#C8102E]" />
                <span>Filter Trends:</span>
              </div>
              
              <div className="flex gap-2 items-center">
                <span className="text-[10px] font-bold text-neutral-400 uppercase">District</span>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="p-1.5 bg-neutral-50 border border-neutral-300 rounded text-xs font-semibold focus:outline-none"
                >
                  <option value="All">All Districts</option>
                  {DISTRICTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 items-center">
                <span className="text-[10px] font-bold text-neutral-400 uppercase">Crime Category</span>
                <select
                  value={selectedCrimeType}
                  onChange={(e) => setSelectedCrimeType(e.target.value)}
                  className="p-1.5 bg-neutral-50 border border-neutral-300 rounded text-xs font-semibold focus:outline-none"
                >
                  <option value="All">All Crimes</option>
                  {crimeTypes.map(c => (
                    <option key={c} value={c}>{c.toUpperCase()}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Graphs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Monthly Trend Chart */}
              <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
                <h4 className="font-bold text-neutral-800 text-xs mb-6 uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#C8102E]" />
                  {t('crimeCountByMonth')}
                </h4>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getFilteredMonthlyTrends()} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" stroke="#94a3b8" style={{ fontSize: '10px' }} />
                      <YAxis stroke="#94a3b8" style={{ fontSize: '10px' }} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '9px', paddingTop: '10px' }} />
                      <Line 
                        type="monotone" 
                        dataKey={selectedDistrict === 'All' ? 'Total' : selectedDistrict} 
                        stroke="#C8102E" 
                        strokeWidth={2.5}
                        activeDot={{ r: 6 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top 10 Bar Chart */}
              <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
                <h4 className="font-bold text-neutral-800 text-xs mb-6 uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#C8102E]" />
                  {t('topCrimesYear')}
                </h4>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.topCrimes} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '8px' }} />
                      <YAxis stroke="#94a3b8" style={{ fontSize: '10px' }} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Bar dataKey="count" fill="#C8102E" radius={[4, 4, 0, 0]}>
                        {stats.topCrimes.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* Heatmap Calendar Section */}
            <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm select-none">
              <h4 className="font-bold text-neutral-800 text-xs mb-4 uppercase tracking-wider text-neutral-400">
                {t('seasonalHeatmap')} (Incident Volume Index)
              </h4>
              <div className="overflow-x-auto pb-2">
                {/* Horizontal grid layout mimicking Github contributions */}
                <div className="flex gap-1.5 min-w-[760px] p-2 bg-neutral-50 rounded border">
                  {weekdayNamesShort().map((day, idx) => (
                    <div key={idx} className="flex flex-col gap-1 text-[9px] text-neutral-400 font-bold justify-between py-1">
                      <span>{day}</span>
                    </div>
                  ))}
                  <div className="grid grid-flow-col grid-rows-7 gap-1 flex-1">
                    {stats.seasonalGrid.map((cell: any, idx: number) => {
                      let bg = 'bg-red-50/50';
                      if (cell.value >= 7) bg = 'bg-red-800';
                      else if (cell.value >= 5) bg = 'bg-red-500';
                      else if (cell.value >= 3) bg = 'bg-red-300';
                      else if (cell.value >= 1) bg = 'bg-red-100';

                      return (
                        <div
                          key={idx}
                          className={`w-3.5 h-3.5 rounded-sm ${bg} hover:border hover:border-neutral-500 transition-colors relative cursor-pointer group`}
                        >
                          <span className="scale-0 group-hover:scale-100 absolute bottom-5 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[8px] font-bold px-2 py-1 rounded shadow-lg z-10 whitespace-nowrap">
                            Date: {cell.date} • Count: {cell.value} • Top: {cell.topCrimeType}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: HOTSPOTS */}
        {activeTab === 'hotspots' && (
          <div className="space-y-6">
            
            {/* Map Options Controls */}
            <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm flex flex-wrap gap-5 items-center select-none">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-neutral-400 uppercase">Crime Filter</span>
                <select
                  value={hotspotCrimeType}
                  onChange={(e) => setHotspotCrimeType(e.target.value)}
                  className="p-1.5 bg-neutral-50 border border-neutral-300 rounded text-xs font-semibold focus:outline-none"
                >
                  <option value="">All Incident Types</option>
                  {crimeTypes.map(c => (
                    <option key={c} value={c}>{c.toUpperCase()}</option>
                  ))}
                </select>
              </div>

              <div className="flex-1 flex gap-3 items-center min-w-[200px]">
                <span className="text-xs font-bold text-neutral-400 uppercase shrink-0">Time Scale</span>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={hotspotTimeRange}
                  onChange={(e) => setHotspotTimeRange(Number(e.target.value))}
                  className="flex-1 h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#C8102E]"
                />
                <span className="text-xs font-bold text-[#C8102E] shrink-0 font-sans">
                  Last {hotspotTimeRange} Months
                </span>
              </div>
            </div>

            {/* Dynamic Map Component */}
            <AnalyticsMap crimeTypeFilter={hotspotCrimeType} />
          </div>
        )}

        {/* TAB 3: DEMOGRAPHICS */}
        {activeTab === 'demographics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Gender Split */}
              <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
                <h4 className="font-bold text-neutral-800 text-xs mb-6 uppercase tracking-wider text-neutral-400">
                  {t('demographicsGender')}
                </h4>
                <div className="h-[220px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.genderData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {stats.genderData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Age Groups */}
              <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-sm">
                <h4 className="font-bold text-neutral-800 text-xs mb-6 uppercase tracking-wider text-neutral-400">
                  {t('demographicsAge')}
                </h4>
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.ageData} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="group" stroke="#94a3b8" style={{ fontSize: '10px' }} />
                      <YAxis stroke="#94a3b8" style={{ fontSize: '10px' }} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Bar dataKey="count" fill="#C8102E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Scatter Plot Socio-economic comparison */}
              <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
                <h4 className="font-bold text-neutral-800 text-xs mb-6 uppercase tracking-wider text-neutral-400">
                  {t('crimeSocioEconomic')}
                </h4>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 20, left: -20, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis type="number" dataKey="socioIndex" name="Socio Index" stroke="#94a3b8" unit=" pts" style={{ fontSize: '10px' }} />
                      <YAxis type="number" dataKey="crimeRate" name="Crime Rate" stroke="#94a3b8" unit=" /10k" style={{ fontSize: '10px' }} />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '9px' }} />
                      <Scatter name="KSP Districts" data={stats.socioEconomicData} fill="#C8102E" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Stacked Victim breakdown by crime type */}
              <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
                <h4 className="font-bold text-neutral-800 text-xs mb-6 uppercase tracking-wider text-neutral-400">
                  {t('victimDemographics')}
                </h4>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.victimDemographics} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="crime_type" stroke="#94a3b8" style={{ fontSize: '8px' }} />
                      <YAxis stroke="#94a3b8" style={{ fontSize: '10px' }} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '9px' }} />
                      <Bar dataKey="male" name="Male victims" stackId="a" fill="#3B82F6" />
                      <Bar dataKey="female" name="Female victims" stackId="a" fill="#EC4899" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: FORECASTING */}
        {activeTab === 'forecasting' && (
          <div className="space-y-6">
            
            {/* Predicted Hotspot Banner */}
            <div className="bg-red-50 border-l-4 border-[#C8102E] rounded-r-xl p-4 flex gap-3 text-red-850 animate-in fade-in slide-in-from-top-2 duration-300 select-none">
              <AlertTriangle className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5 animate-bounce" />
              <div className="space-y-1">
                <h5 className="font-bold text-xs uppercase tracking-wider text-[#C8102E]">
                  PREDICTED HOTSPOT WARNING
                </h5>
                <p className="text-xs font-semibold leading-relaxed">
                  ⚠ Bengaluru Urban projected to spike 34% in July based on seasonal patterns
                </p>
              </div>
            </div>

            {/* Forecast Line Chart */}
            <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
              <h4 className="font-bold text-neutral-800 text-xs mb-6 uppercase tracking-wider text-neutral-400">
                {t('historicalProjected')}
              </h4>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.historicalActuals} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" style={{ fontSize: '10px' }} />
                    <YAxis stroke="#94a3b8" style={{ fontSize: '10px' }} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                    <Legend wrapperStyle={{ fontSize: '9px', paddingTop: '10px' }} />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      name="Actual Incidents logged" 
                      stroke="#C8102E" 
                      strokeWidth={2.5}
                      activeDot={{ r: 6 }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="projected" 
                      name="Projected Trend (AI Forecast)" 
                      stroke="#C8102E" 
                      strokeWidth={2}
                      strokeDasharray="5 5" 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Risk District Table */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden select-none">
              <div className="px-5 py-4 border-b border-neutral-100">
                <h4 className="font-bold text-neutral-800 text-xs uppercase tracking-wider text-neutral-400">
                  District Risk Projections
                </h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-neutral-50 text-neutral-500 border-b font-bold uppercase text-[9px] tracking-wide">
                      <th className="p-4">District</th>
                      <th className="p-4">Current Risk</th>
                      <th className="p-4">Trend</th>
                      <th className="p-4">30-Day Forecast</th>
                      <th className="p-4">Recommended Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-neutral-700 font-semibold">
                    {riskDistricts.map((d, index) => {
                      let levelBg = 'bg-red-50 text-red-700 border border-red-200';
                      if (d.level === 'HIGH') levelBg = 'bg-orange-50 text-orange-700 border border-orange-200';
                      else if (d.level === 'MEDIUM') levelBg = 'bg-amber-50 text-amber-700 border border-amber-200';
                      else if (d.level === 'LOW') levelBg = 'bg-emerald-50 text-emerald-700 border border-emerald-200';

                      return (
                        <tr key={index} className="hover:bg-neutral-50/50 transition">
                          <td className="p-4 font-bold text-neutral-850">{d.name}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${levelBg}`}>
                              {d.level}
                            </span>
                          </td>
                          <td className="p-4 text-base font-bold text-neutral-800">{d.arrow}</td>
                          <td className="p-4 font-bold">{d.forecast}</td>
                          <td className="p-4 text-neutral-500 font-medium text-[11px] max-w-sm">{d.action}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

// Helpers
function weekdayNamesShort() {
  return ['Mon', '', 'Wed', '', 'Fri', '', ''];
}
