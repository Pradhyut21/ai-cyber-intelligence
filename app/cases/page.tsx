'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/supabase';
import { Case } from '@/lib/db-seed';
import { CaseCard } from '@/components/cases/CaseCard';
import { SearchBar } from '@/components/shared/SearchBar';
import { EmptyState } from '@/components/shared/EmptyState';
import { FolderOpen, Filter, Compass } from 'lucide-react';

export default function CasesPage() {
  const searchParams = useSearchParams();
  const { t, isKn } = useI18n();

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [crimeTypeFilter, setCrimeTypeFilter] = useState<string>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');

  // Handle URL prefilled search queries
  useEffect(() => {
    const query = searchParams.get('search');
    if (query) {
      setSearchQuery(query);
    }
  }, [searchParams]);

  const cases = db.getCases();
  const crimeTypes = ['theft', 'assault', 'cybercrime', 'financial fraud', 'organized crime', 'trafficking', 'narcotics', 'homicide'];

  // Apply filters
  const filteredCases = cases.filter(c => {
    // 1. Search Query Match
    const matchesSearch = searchQuery.trim() === '' || 
      c.fir_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.title_kn && c.title_kn.toLowerCase().includes(searchQuery.toLowerCase())) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Status Match
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;

    // 3. Crime Type Match
    const matchesCrime = crimeTypeFilter === 'All' || c.crime_type === crimeTypeFilter;

    // 4. District Match
    const matchesDistrict = districtFilter === 'All' || c.district === districtFilter;

    return matchesSearch && matchesStatus && matchesCrime && matchesDistrict;
  });

  return (
    <div className="p-6 space-y-6">
      
      {/* Search and Filters Header */}
      <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between select-none">
        
        {/* Search */}
        <div className="w-full md:w-80">
          <SearchBar 
            value={searchQuery} 
            onChange={setSearchQuery} 
            placeholder={isKn ? 'ಎಫ್ಐಆರ್ ಅಥವಾ ಕಡತ ಹುಡುಕಿ...' : 'Search cases by title or FIR...'} 
          />
        </div>

        {/* Dropdowns */}
        <div className="w-full md:w-auto flex flex-wrap gap-3 items-center text-xs font-semibold text-neutral-600">
          <div className="flex items-center gap-1.5 bg-neutral-50 px-2 py-1.5 rounded border border-neutral-200">
            <Filter className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent font-bold focus:outline-none ml-1 cursor-pointer text-neutral-800"
            >
              <option value="All">All Statuses</option>
              <option value="open">Open</option>
              <option value="under_investigation">Under Investigation</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-neutral-50 px-2 py-1.5 rounded border border-neutral-200">
            <FolderOpen className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>Crime Type</span>
            <select
              value={crimeTypeFilter}
              onChange={(e) => setCrimeTypeFilter(e.target.value)}
              className="bg-transparent font-bold focus:outline-none ml-1 cursor-pointer text-neutral-800 text-[11px]"
            >
              <option value="All">All Crime Types</option>
              {crimeTypes.map(c => (
                <option key={c} value={c}>{c.toUpperCase()}</option>
              ))}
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
              {db.getUsers()[0].district && (
                <option value="Bengaluru Urban">Bengaluru Urban</option>
              )}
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

      {/* Grid of cards */}
      {filteredCases.length === 0 ? (
        <EmptyState 
          title={isKn ? 'ಯಾವುದೇ ಪ್ರಕರಣ ಕಡತಗಳು ಕಂಡುಬಂದಿಲ್ಲ' : 'No records found matching your criteria'} 
          description={isKn ? 'ದಯವಿಟ್ಟು ಹುಡುಕಾಟದ ಪದಗಳನ್ನು ಬದಲಾಯಿಸಿ.' : 'Try adjusting your filters or search terms'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCases.map((c) => (
            <CaseCard key={c.id} caseItem={c} />
          ))}
        </div>
      )}

    </div>
  );
}
