'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/supabase';
import { OffenderCard } from '@/components/accused/OffenderCard';
import { SearchBar } from '@/components/shared/SearchBar';
import { EmptyState } from '@/components/shared/EmptyState';
import { ShieldAlert, Users, Scale, MapPin } from 'lucide-react';

export default function AccusedPage() {
  const searchParams = useSearchParams();
  const { t, isKn } = useI18n();

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('All');
  const [repeatFilter, setRepeatFilter] = useState<string>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');

  // Handle URL prefilled search queries
  useEffect(() => {
    const query = searchParams.get('search');
    if (query) {
      setSearchQuery(query);
    }
  }, [searchParams]);

  const suspects = db.getAccused();

  const filteredSuspects = suspects.filter(a => {
    // 1. Search Query Match
    const matchesSearch = searchQuery.trim() === '' ||
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.alias.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.modus_operandi.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Risk Level Match
    let matchesRisk = true;
    if (riskFilter === 'high') matchesRisk = a.risk_score >= 75;
    else if (riskFilter === 'medium') matchesRisk = a.risk_score >= 50 && a.risk_score < 75;
    else if (riskFilter === 'low') matchesRisk = a.risk_score < 50;

    // 3. Repeat Offender Match
    let matchesRepeat = true;
    if (repeatFilter === 'yes') matchesRepeat = a.repeat_offender === true;
    else if (repeatFilter === 'no') matchesRepeat = a.repeat_offender === false;

    // 4. District Match
    let matchesDistrict = true;
    if (districtFilter !== 'All') {
      const casesLinked = db.getCasesForAccused(a.id);
      matchesDistrict = a.address.toLowerCase().includes(districtFilter.toLowerCase()) ||
        casesLinked.some(c => c.district.toLowerCase() === districtFilter.toLowerCase());
    }

    return matchesSearch && matchesRisk && matchesRepeat && matchesDistrict;
  });

  return (
    <div className="p-6 space-y-6">
      
      {/* Filters Header */}
      <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between select-none">
        
        {/* Search */}
        <div className="w-full md:w-80">
          <SearchBar 
            value={searchQuery} 
            onChange={setSearchQuery} 
            placeholder={isKn ? 'ಆರೋಪಿಯ ಹೆಸರು ಅಥವಾ ಅಡ್ಡ ಹೆಸರು ಹುಡುಕಿ...' : 'Search suspect directory by name/alias...'} 
          />
        </div>

        {/* Dropdown Filters */}
        <div className="w-full md:w-auto flex flex-wrap gap-3 items-center text-xs font-semibold text-neutral-600">
          <div className="flex items-center gap-1.5 bg-neutral-50 px-2 py-1.5 rounded border border-neutral-200">
            <ShieldAlert className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>Risk Score</span>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-transparent font-bold focus:outline-none ml-1 cursor-pointer text-neutral-800"
            >
              <option value="All">All Risks</option>
              <option value="high">High (&ge;75)</option>
              <option value="medium">Medium (50-74)</option>
              <option value="low">Low (&lt;50)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-neutral-50 px-2 py-1.5 rounded border border-neutral-200">
            <Scale className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>Repeat Offender</span>
            <select
              value={repeatFilter}
              onChange={(e) => setRepeatFilter(e.target.value)}
              className="bg-transparent font-bold focus:outline-none ml-1 cursor-pointer text-neutral-800"
            >
              <option value="All">All Offenders</option>
              <option value="yes">Yes (Repeat)</option>
              <option value="no">No (First Time)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-neutral-50 px-2 py-1.5 rounded border border-neutral-200">
            <MapPin className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>Active District</span>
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
        </div>

      </div>

      {/* Grid of Offender Cards */}
      {filteredSuspects.length === 0 ? (
        <EmptyState 
          title={isKn ? 'ಯಾವುದೇ ಆರೋಪಿಗಳು ಪತ್ತೆಯಾಗಿಲ್ಲ' : 'No records found matching your criteria'} 
          description={isKn ? 'ಹುಡುಕಾಟದ ಪದಗಳನ್ನು ಪರಿಷ್ಕರಿಸಿ.' : 'Try adjusting your filters or search terms'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuspects.map((a) => (
            <OffenderCard key={a.id} offender={a} />
          ))}
        </div>
      )}

    </div>
  );
}
