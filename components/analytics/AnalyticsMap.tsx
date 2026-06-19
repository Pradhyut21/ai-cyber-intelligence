'use client';

import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { DISTRICT_COORDS, DISTRICTS } from '@/lib/db-seed';
import { db } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { AlertCircle, Eye, Info } from 'lucide-react';

interface AnalyticsMapProps {
  crimeTypeFilter: string;
}

export const AnalyticsMap: React.FC<AnalyticsMapProps> = ({ crimeTypeFilter }) => {
  const { t, isKn } = useI18n();
  const [mapType, setMapType] = useState<'circles' | 'heatmap'>('circles');
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);

  const cases = db.getCases();

  // Filter cases based on selected crime type
  const filteredCases = crimeTypeFilter
    ? cases.filter(c => c.crime_type === crimeTypeFilter)
    : cases;

  // Aggregate counts per district
  const districtCounts = DISTRICTS.reduce((acc, dist) => {
    acc[dist] = filteredCases.filter(c => c.district === dist).length;
    return acc;
  }, {} as Record<string, number>);

  // Predefined recommendation actions for drill-down
  const getActionRecommendation = (count: number) => {
    if (count >= 10) return isKn ? 'ಗಸ್ತು ಹೆಚ್ಚಿಸಿ ಮತ್ತು ತನಿಖಾಧಿಕಾರಿಗಳನ್ನು ಹೆಚ್ಚುವರಿಯಾಗಿ ನಿಯೋಜಿಸಿ.' : 'Increase tactical patrols and double investigator deployment limits.';
    if (count >= 5) return isKn ? 'ನಿಯಮಿತ ನಿಗಾ ಇರಿಸಿ ಮತ್ತು ಚೆಕ್‌ಪೋಸ್ಟ್‌ಗಳನ್ನು ಬಲಪಡಿಸಿ.' : 'Implement checkpost monitoring and support highway controls.';
    return isKn ? 'ಸಾಮಾನ್ಯ ಗಸ್ತು ಮತ್ತು ನಿಗಾ ಸಾಕು.' : 'Standard sector patrolling. All parameters nominal.';
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[460px]">
      
      {/* Map Left Container */}
      <div className="flex-1 relative rounded-xl border border-neutral-200 overflow-hidden shadow-inner bg-neutral-100 min-h-[300px] lg:min-h-full">
        {/* Toggle options */}
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm p-1 rounded-lg border border-neutral-200 shadow z-[1000] flex gap-1 select-none text-[10px] font-bold">
          <button
            onClick={() => setMapType('circles')}
            className={`px-2 py-1 rounded transition ${
              mapType === 'circles' ? 'bg-[#C8102E] text-white' : 'text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            Circle Indicators
          </button>
          <button
            onClick={() => setMapType('heatmap')}
            className={`px-2 py-1 rounded transition ${
              mapType === 'heatmap' ? 'bg-[#C8102E] text-white' : 'text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            Intensity Heatmap
          </button>
        </div>

        <MapContainer 
          center={[14.85, 76.25]} 
          zoom={6.5} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ZoomControl position="topright" />
          
          {DISTRICTS.map((district) => {
            const coords = DISTRICT_COORDS[district];
            if (!coords) return null;
            
            const count = districtCounts[district] || 0;
            if (count === 0) return null;

            // Visual representations matching selected layer
            const radius = mapType === 'circles' 
              ? Math.max(8, Math.min(28, 6 + (count * 2.5)))
              : Math.max(15, Math.min(50, 10 + (count * 5))); // larger radius for heatmap emulation

            const opacity = mapType === 'circles' ? 0.9 : 0.45;
            const fillOpacity = mapType === 'circles' ? 0.45 : 0.25;
            const color = mapType === 'circles' ? '#ffffff' : 'transparent';

            return (
              <CircleMarker
                key={district}
                center={[coords.lat, coords.lng]}
                radius={radius}
                fillColor="#C8102E"
                color={color}
                weight={1.5}
                opacity={opacity}
                fillOpacity={fillOpacity}
                eventHandlers={{
                  click: () => {
                    setSelectedDistrict(district);
                  }
                }}
              >
                <Tooltip direction="top" offset={[0, -5]} opacity={1}>
                  <div className="p-1 px-1.5 text-xs font-sans">
                    <p className="font-bold text-neutral-800 border-b border-neutral-100 pb-0.5 mb-1">{district}</p>
                    <p className="text-neutral-500 font-semibold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E]"></span>
                      <span>Cases: <strong>{count}</strong></span>
                    </p>
                  </div>
                </Tooltip>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

      {/* Drill-down district stats sidebar */}
      <div className="w-full lg:w-72 bg-white p-5 rounded-xl border border-neutral-200 shadow-sm flex flex-col justify-between select-none">
        <div>
          <div className="border-b border-neutral-100 pb-2 mb-4">
            <h4 className="font-bold text-neutral-800 text-xs uppercase tracking-wider text-neutral-400">
              District Inspector Panel
            </h4>
          </div>

          {selectedDistrict ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#C8102E]">{selectedDistrict}</h3>
                <span className="text-[10px] text-neutral-400 font-bold uppercase">KSP JURISDICTION DISTRICT</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2 bg-neutral-50 rounded border">
                  <span className="text-[9px] font-bold text-neutral-400 uppercase block">Total Case Records</span>
                  <span className="text-lg font-extrabold text-neutral-800">
                    {districtCounts[selectedDistrict] || 0}
                  </span>
                </div>
                <div className="p-2 bg-neutral-50 rounded border">
                  <span className="text-[9px] font-bold text-neutral-400 uppercase block">Threat Metric</span>
                  <span className={`text-xs font-bold block mt-1 ${
                    (districtCounts[selectedDistrict] || 0) >= 8 ? 'text-red-650' : 'text-emerald-600'
                  }`}>
                    {(districtCounts[selectedDistrict] || 0) >= 8 ? 'CRITICAL RISK' : 'NORMAL LEVEL'}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-red-50/40 border border-red-150 rounded-xl space-y-1.5">
                <span className="text-[9px] font-bold text-red-700 flex items-center gap-1 uppercase">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Tactical Recommendation
                </span>
                <p className="text-[11px] text-neutral-600 font-medium leading-relaxed">
                  {getActionRecommendation(districtCounts[selectedDistrict] || 0)}
                </p>
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-center p-4 border border-dashed border-neutral-300 rounded-xl bg-neutral-50/50">
              <p className="text-[11px] text-neutral-400 font-semibold leading-relaxed">
                Click any hotspot circle on the map to load district intelligence metrics.
              </p>
            </div>
          )}
        </div>

        {selectedDistrict && (
          <button
            onClick={() => setSelectedDistrict(null)}
            className="w-full mt-6 py-2 bg-neutral-100 hover:bg-neutral-200 border border-neutral-350 text-neutral-700 font-bold text-xs rounded-lg transition"
          >
            Clear Selected District
          </button>
        )}
      </div>

    </div>
  );
};
export default AnalyticsMap;
