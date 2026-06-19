'use client';

import React from 'react';
import { Case } from '@/lib/db-seed';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/supabase';

interface CaseTimelineProps {
  caseItem: Case;
}

export const CaseTimeline: React.FC<CaseTimelineProps> = ({ caseItem }) => {
  const { isKn } = useI18n();

  const getMilestones = () => {
    const baseDate = new Date(caseItem.date_reported);
    
    const getOffsetDate = (days: number) => {
      const d = new Date(baseDate);
      d.setDate(d.getDate() + days);
      return d.toISOString().split('T')[0];
    };

    const accused = db.getAccusedForCase(caseItem.id);
    const accusedName = accused.length > 0 ? accused[0].name : '';

    return [
      {
        title: isKn ? 'ವರದಿಯಾದ ದಿನಾಂಕ' : 'Date Reported',
        date: caseItem.date_reported,
        desc: isKn 
          ? `ಪ್ರಕರಣವು ಅಧಿಕೃತವಾಗಿ ತನಿಖಾ ಕಡತಕ್ಕೆ ಸೇರ್ಪಡೆಗೊಂಡಿತು.`
          : `Official FIR registered under the jurisdiction of ${caseItem.station}.`
      },
      {
        title: isKn ? 'ಮೊದಲ ಆರೋಪಿ ಕೊಂಡಿ' : 'First Accused Linked',
        date: getOffsetDate(2),
        desc: accusedName 
          ? (isKn ? `ಶಂಕಿತ ಆರೋಪಿ ${accusedName} ನನ್ನು ಪ್ರಕರಣಕ್ಕೆ ಲಿಂಕ್ ಮಾಡಲಾಗಿದೆ.` : `Accused suspect ${accusedName} linked to the case database via profile linkage.`)
          : (isKn ? `ಶಂಕಿತರನ್ನು ಪ್ರಕರಣಕ್ಕೆ ಗುರುತಿಸಿ ಕೊಂಡಿ ಮಾಡಲಾಗಿದೆ.` : `Suspect identification logs processed and linked.`)
      },
      {
        title: isKn ? 'ತನಿಖಾ ವಿವರಗಳ ಅಪ್ಡೇಟ್' : 'Investigation Updates',
        date: getOffsetDate(5),
        desc: isKn
          ? 'ಸ್ಥಳ ಪರಿಶೀಲನೆ, ಸಾಕ್ಷಿಗಳ ಹೇಳಿಕೆ ದಾಖಲು ಮತ್ತು ತಾಂತ್ರಿಕ ವಿವರಗಳ ಸಂಗ್ರಹಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ.'
          : 'Forensic audits, site verification blueprints, and digital tower dumps catalogued.'
      },
      {
        title: isKn ? 'ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ' : 'Current Status',
        date: getOffsetDate(8),
        desc: isKn
          ? `ಪ್ರಕರಣದ ಪ್ರಸ್ತುತ ತನಿಖಾ ಸ್ಥಿತಿ: ${caseItem.status.toUpperCase()}`
          : `Current administrative status updated to: ${caseItem.status.toUpperCase()}.`
      }
    ];
  };

  const milestones = getMilestones();

  return (
    <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4">
      <h3 className="font-bold text-neutral-800 text-sm border-b border-neutral-100 pb-2 mb-6 uppercase tracking-wider select-none text-neutral-400">
        Investigative Timeline
      </h3>

      {/* Mobile Timeline Layout */}
      <div className="block md:hidden relative border-l-2 border-neutral-200 ml-3 pl-5 space-y-6 select-none">
        {milestones.map((m, idx) => (
          <div key={idx} className="relative">
            <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full border-2 border-white bg-[#C8102E]" />
            <div className="space-y-1">
              <span className="text-[9px] text-neutral-400 font-bold block">{m.date}</span>
              <h4 className="text-xs font-black text-neutral-850">{m.title}</h4>
              <p className="text-[10px] text-neutral-500 font-semibold leading-relaxed">{m.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Alternating Timeline Layout */}
      <div className="hidden md:block relative select-none">
        <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-[2px] bg-neutral-200" />
        <div className="space-y-8 relative">
          {milestones.map((m, idx) => {
            const isLeft = idx % 2 === 0;
            return (
              <div key={idx} className="flex items-center justify-between w-full">
                <div className={`w-[45%] ${isLeft ? 'text-right' : 'opacity-0 pointer-events-none'}`}>
                  {isLeft && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-[#C8102E] font-black tracking-wide block">{m.date}</span>
                      <h4 className="text-xs font-black text-neutral-850">{m.title}</h4>
                      <p className="text-[10px] text-neutral-500 font-medium leading-relaxed">{m.desc}</p>
                    </div>
                  )}
                </div>

                <div className="relative z-10 flex items-center justify-center w-8">
                  <span className="w-4 h-4 rounded-full border-2 border-white bg-[#C8102E] shadow flex items-center justify-center">
                    <span className="w-1.5 h-1.5 bg-white rounded-full" />
                  </span>
                </div>

                <div className={`w-[45%] ${!isLeft ? 'text-left' : 'opacity-0 pointer-events-none'}`}>
                  {!isLeft && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-[#C8102E] font-black tracking-wide block">{m.date}</span>
                      <h4 className="text-xs font-black text-neutral-850">{m.title}</h4>
                      <p className="text-[10px] text-neutral-500 font-medium leading-relaxed">{m.desc}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CaseTimeline;
