'use client';

import React, { useState, useEffect } from 'react';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/supabase';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
} from 'recharts';

export const CrimeTypeChart: React.FC = () => {
  const { t, isKn } = useI18n();
  const cases = db.getCases();

  // Aggregate crime types
  const crimeTypeCounts = cases.reduce((acc, c) => {
    acc[c.crime_type] = (acc[c.crime_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(crimeTypeCounts).map(([type, value]) => ({
    name: type.toUpperCase(),
    value
  }));

  const totalCases = cases.length;

  const COLORS = [
    '#C8102E', // KSP Red
    '#3B82F6', // Blue
    '#10B981', // Emerald
    '#F59E0B', // Amber
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#06B6D4', // Cyan
    '#64748B'  // Slate
  ];

  // State to track currently hovered segment
  const [hoveredSegment, setHoveredSegment] = useState<{
    name: string;
    value: number;
    percent: number;
  } | null>(null);

  // Find the index of the largest segment
  const [largestIndex, setLargestIndex] = useState<number>(-1);

  useEffect(() => {
    if (pieData.length > 0) {
      let maxVal = -1;
      let maxIdx = -1;
      pieData.forEach((d, idx) => {
        if (d.value > maxVal) {
          maxVal = d.value;
          maxIdx = idx;
        }
      });
      setLargestIndex(maxIdx);
    }
  }, [cases]);

  return (
    <div className="relative w-full h-[260px] flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Dynamic inline styles for the pulse animation */}
      <style>{`
        @keyframes cell-pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.04); }
          100% { transform: scale(1); }
        }
        .largest-segment-pulse {
          transform-origin: center;
          transform-box: fill-box;
          animation: cell-pulse 1.8s ease-in-out 3;
        }
      `}</style>

      {/* Chart container with relative positioning */}
      <div className="relative w-full md:w-3/5 h-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={92}
              paddingAngle={3}
              dataKey="value"
              onMouseLeave={() => setHoveredSegment(null)}
            >
              {pieData.map((entry, index) => {
                const isLargest = index === largestIndex;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                    className={`focus:outline-none transition-all duration-200 cursor-pointer ${
                      isLargest ? 'largest-segment-pulse' : ''
                    }`}
                    onMouseEnter={() => {
                      const pct = Math.round((entry.value / totalCases) * 100);
                      setHoveredSegment({
                        name: entry.name,
                        value: entry.value,
                        percent: pct
                      });
                    }}
                  />
                );
              })}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Absolute Centered Text Label */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none select-none">
          {hoveredSegment ? (
            <>
              <span className="text-neutral-400 text-[8px] font-black uppercase tracking-wider max-w-[100px] truncate">
                {hoveredSegment.name}
              </span>
              <span className="text-2xl font-black text-[#C8102E] leading-none my-0.5">
                {hoveredSegment.value}
              </span>
              <span className="text-[9px] text-neutral-500 font-extrabold">
                {hoveredSegment.percent}%
              </span>
            </>
          ) : (
            <>
              <span className="text-2xl font-black text-neutral-850 leading-none mb-0.5">
                {totalCases}
              </span>
              <span className="text-[8px] text-neutral-450 font-black uppercase tracking-widest">
                TOTAL CASES
              </span>
            </>
          )}
        </div>
      </div>

      {/* Legend layout */}
      <div className="w-full md:w-2/5 flex flex-wrap md:flex-col gap-2 max-h-[220px] overflow-y-auto pr-2 select-none">
        {pieData.map((entry, index) => {
          const isHovered = hoveredSegment?.name === entry.name;
          return (
            <div 
              key={entry.name}
              className={`flex items-center gap-2 px-2 py-1 rounded transition duration-150 ${
                isHovered ? 'bg-neutral-50 border-l-2 border-[#C8102E]' : 'border-l-2 border-transparent'
              }`}
            >
              <span 
                className="w-2.5 h-2.5 rounded-full shrink-0" 
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <div className="flex-1 min-w-0 flex items-center justify-between gap-1 text-[10px] font-bold">
                <span className="text-neutral-500 truncate capitalize">
                  {entry.name.toLowerCase()}
                </span>
                <span className="text-neutral-750 font-black shrink-0">
                  {entry.value} ({Math.round((entry.value / totalCases) * 100)}%)
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CrimeTypeChart;
