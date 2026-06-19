'use client';

import React, { use, useState, useEffect } from 'react';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/supabase';
import { CaseTimeline } from '@/components/cases/CaseTimeline';
import { SimilarCases } from '@/components/cases/SimilarCases';
import { ChatMiniNetwork } from '@/components/chat/ChatMiniNetwork';
import { 
  ShieldAlert, 
  MapPin, 
  Calendar, 
  Sparkles, 
  ArrowLeft, 
  FileText, 
  User, 
  Heart,
  Printer
} from 'lucide-react';
import Link from 'next/link';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'react-hot-toast';


interface CaseDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CaseDetailPage({ params }: CaseDetailPageProps) {
  const { t, isKn } = useI18n();
  const { id } = use(params);

  // Load detailed records
  const caseItem = db.getCaseById(id);

  const [aiSummary, setAiSummary] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchSummary = async () => {
      try {
        setLoadingSummary(true);
        const res = await fetch('/api/cases/summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ caseId: id })
        });
        const data = await res.json();
        if (active && data.summary) {
          let currentText = '';
          const fullText = data.summary;
          let charIndex = 0;
          setLoadingSummary(false);

          const interval = setInterval(() => {
            if (charIndex < fullText.length) {
              currentText += fullText[charIndex];
              setAiSummary(currentText);
              charIndex++;
            } else {
              clearInterval(interval);
            }
          }, 15);

          return () => clearInterval(interval);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setLoadingSummary(false);
          setAiSummary('Failed to compile ANVESHA AI summary.');
        }
      }
    };
    fetchSummary();

    return () => {
      active = false;
    };
  }, [id]);
  
  if (!caseItem) {
    return (
      <div className="p-8 text-center">
        <h3 className="text-sm font-bold text-neutral-800">Case folder not found</h3>
        <Link href="/cases" className="text-xs text-[#C8102E] hover:underline mt-2 inline-block">
          Return to browser
        </Link>
      </div>
    );
  }

  const accused = db.getAccusedForCase(caseItem.id);
  const victims = db.getVictimsByCaseId(caseItem.id);

  const statusColors = {
    open: 'bg-emerald-50 text-emerald-700 border-emerald-250',
    under_investigation: 'bg-amber-50 text-amber-700 border-amber-250',
    closed: 'bg-neutral-100 text-neutral-500 border-neutral-250'
  };

  const getRiskColor = (score: number) => {
    if (score >= 75) return 'text-red-750 bg-red-50 border-red-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  };

  // PDF Export Case Dossier handler
  const handlePrintDossier = async () => {
    const printableArea = document.getElementById('case-dossier-printable');
    if (!printableArea) return;

    try {
      const canvas = await html2canvas(printableArea, {
        scale: 2,
        useCORS: true
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`ksp_dossier_${caseItem.fir_number.replace(/[^a-z0-9]/gi, '_')}.pdf`);
      toast.success("Investigation log exported");

    } catch (e) {
      console.error(e);
    }
  };



  return (
    <div className="p-6 space-y-6">
      
      {/* Upper Navigation & Export Panel */}
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 select-none">
        <Link 
          href="/cases" 
          className="flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isKn ? 'ಪ್ರಕರಣಗಳ ಬ್ರೌಸರ್' : 'Back to Cases Index'}</span>
        </Link>
        
        <button
          onClick={handlePrintDossier}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#C8102E] hover:bg-red-800 text-white font-bold text-xs rounded-lg shadow-sm transition"
        >
          <Printer className="w-4 h-4 shrink-0" />
          <span>Export Case PDF</span>
        </button>
      </div>

      {/* Printable Area Wrapper */}
      <div id="case-dossier-printable" className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        
        {/* Left Column (60%): Details, AI Summary, Timeline, Similar cases */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Main Case Card */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[10px] bg-red-50 text-[#C8102E] border border-red-200 px-2.5 py-0.5 rounded font-extrabold tracking-wide uppercase select-none">
                  {caseItem.fir_number}
                </span>
                <h2 className="text-base font-extrabold text-neutral-800 leading-tight">
                  {isKn ? caseItem.title_kn : caseItem.title}
                </h2>
              </div>
              <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                statusColors[caseItem.status] || statusColors.open
              } select-none`}>
                {t(`status_${caseItem.status}` as any)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 py-2 border-y border-neutral-100 text-[10px] text-neutral-500 font-bold select-none">
              <div className="space-y-1">
                <span className="text-[9px] text-neutral-400 block uppercase">Reporting Date</span>
                <span className="flex items-center gap-1 text-neutral-800">
                  <Calendar className="w-4 h-4" />
                  {caseItem.date_reported}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] text-neutral-400 block uppercase">Crime Category</span>
                <span className="text-neutral-800 uppercase">{caseItem.crime_type}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] text-neutral-400 block uppercase">Jurisdiction</span>
                <span className="flex items-center gap-0.5 text-neutral-800">
                  <MapPin className="w-4 h-4" />
                  {caseItem.district}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wide select-none">
                Official Incident Summary
              </h4>
              <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                {isKn ? caseItem.description_kn : caseItem.description}
              </p>
            </div>
          </div>

          {/* AI Case Summary Section */}
          <div className="bg-red-50/40 p-5 rounded-xl border border-red-200/60 shadow-sm space-y-3">
            <div className="flex items-center gap-2 select-none">
              <Sparkles className="w-4 h-4 text-[#C8102E] animate-pulse" />
              <h4 className="text-xs font-bold text-[#C8102E] uppercase tracking-wide">
                ANVESHA AI Case Summary
              </h4>
            </div>
            {loadingSummary ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-3.5 bg-red-100/50 rounded w-full"></div>
                <div className="h-3.5 bg-red-100/50 rounded w-[95%]"></div>
                <div className="h-3.5 bg-red-100/50 rounded w-[85%]"></div>
              </div>
            ) : (
              <p className="text-xs font-semibold text-neutral-700 leading-relaxed min-h-[3rem]">
                {aiSummary}
              </p>
            )}
          </div>

          {/* Timeline */}
          <CaseTimeline caseItem={caseItem} />

          {/* Similar Cases */}
          <SimilarCases currentCase={caseItem} />

        </div>

        {/* Right Column (40%): Accused list, Victim statements, Mini Cytoscape */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Related Network (Mini Cytoscape) */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4">
            <h3 className="font-bold text-neutral-800 text-sm border-b border-neutral-100 pb-2">
              Case Network Map
            </h3>
            <ChatMiniNetwork 
              mentionedCases={[caseItem.fir_number]} 
              mentionedAccused={accused.map(a => a.id)} 
              height={250}
            />
          </div>

          {/* Connected Accused Profiles */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4">
            <h3 className="font-bold text-neutral-800 text-sm border-b border-neutral-100 pb-2 flex items-center gap-2 select-none">
              <ShieldAlert className="w-4 h-4 text-[#C8102E]" />
              <span>{t('accusedList')} ({accused.length})</span>
            </h3>

            {accused.length === 0 ? (
              <div className="p-4 bg-neutral-50 rounded-xl border text-center">
                <span className="text-xs text-neutral-450 font-bold">No connected suspects logged.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {accused.map((a) => (
                  <div 
                    key={a.id} 
                    className="p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition flex items-center justify-between gap-3 shadow-inner"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-neutral-800 hover:text-[#C8102E]">
                        <Link href={`/accused/${a.id}`}>{a.name}</Link>
                      </h4>
                      <p className="text-[10px] text-neutral-400 font-semibold">
                        Role: {a.role}
                      </p>
                    </div>

                    <span className={`text-[9px] border px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${getRiskColor(a.risk_score)} select-none`}>
                      Risk: {a.risk_score}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Victim Statement Summaries */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4">
            <h3 className="font-bold text-neutral-800 text-sm border-b border-neutral-100 pb-2 flex items-center gap-2 select-none">
              <Heart className="w-4 h-4 text-[#C8102E]" />
              <span>{t('victimList')} ({victims.length})</span>
            </h3>

            {victims.length === 0 ? (
              <div className="p-4 bg-neutral-50 rounded-xl border text-center">
                <span className="text-xs text-neutral-450 font-bold">No victim statements recorded.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {victims.map((v) => (
                  <div key={v.id} className="p-3 bg-neutral-50/50 border border-neutral-200 rounded-lg space-y-1.5 shadow-sm">
                    <div className="flex items-center justify-between text-[10px] text-neutral-400 font-bold select-none">
                      <span>{v.name} ({v.age} / {v.gender})</span>
                      <span>Statement ID: {v.id}</span>
                    </div>
                    <p className="text-xs text-neutral-600 font-semibold italic leading-relaxed">
                      "{isKn ? v.statement_summary_kn : v.statement_summary}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
