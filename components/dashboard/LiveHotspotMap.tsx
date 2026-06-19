'use client';

import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { DISTRICT_COORDS, DISTRICTS } from '@/lib/db-seed';
import { db } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';

export const LiveHotspotMap: React.FC = () => {
  const { t, isKn } = useI18n();
  const cases = db.getCases();
  
  // Aggregate cases by district
  const districtCounts = DISTRICTS.reduce((acc, dist) => {
    acc[dist] = cases.filter(c => c.district === dist).length;
    return acc;
  }, {} as Record<string, number>);

  // Fix leaflet icon loading issue for fallback
  useEffect(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }, []);

  // Karnataka center coords
  const centerLat = 14.85;
  const centerLng = 76.25;

  return (
    <div className="w-full h-[360px] rounded-xl overflow-hidden shadow-inner border border-neutral-200 relative">
      <MapContainer 
        center={[centerLat, centerLng]} 
        zoom={6.5} 
        style={{ height: '100%', width: '100%', background: '#f8fafc' }}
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
          
          // Radius scaling factor
          const radius = Math.max(8, Math.min(28, 6 + (count * 2.5)));

          return (
            <CircleMarker
              key={district}
              center={[coords.lat, coords.lng]}
              radius={radius}
              fillColor="#C8102E"
              color="#ffffff"
              weight={1.5}
              opacity={0.9}
              fillOpacity={0.45}
              eventHandlers={{
                click: () => {
                  window.location.href = `/analytics?district=${encodeURIComponent(district)}`;
                }
              }}
            >
              <Tooltip direction="top" offset={[0, -5]} opacity={1}>
                <div className="p-1 px-1.5 text-xs font-sans">
                  <p className="font-bold text-neutral-800 border-b border-neutral-100 pb-0.5 mb-1">
                    {district}
                  </p>
                  <p className="text-neutral-500 font-medium flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#C8102E]"></span>
                    <span>{isKn ? 'ಸಕ್ರಿಯ ಪ್ರಕರಣಗಳು: ' : 'Active Cases: '}<strong>{count}</strong></span>
                  </p>
                </div>
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
      
      {/* Visual map legend overlay */}
      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm p-2 rounded-lg border border-neutral-200 shadow-sm z-[1000] text-[10px] space-y-1">
        <p className="font-bold text-neutral-700">{isKn ? 'ಹಾಟ್‌ಸ್ಪಾಟ್ ಸೂಚ್ಯಂಕ' : 'Hotspot Threat Scale'}</p>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#C8102E] opacity-50"></span>
          <span>{isKn ? 'ಕಡಿಮೆ ತೀವ್ರತೆ (<5)' : 'Low Volume (<5 cases)'}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-[#C8102E] opacity-60"></span>
          <span>{isKn ? 'ಹೆಚ್ಚಿನ ತೀವ್ರತೆ (5+)' : 'High Volume (5+ cases)'}</span>
        </div>
      </div>
    </div>
  );
};
export default LiveHotspotMap;
