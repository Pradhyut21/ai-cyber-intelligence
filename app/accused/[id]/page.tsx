'use client';

import React, { use, useState, useEffect } from 'react';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/supabase';
import { ChatMiniNetwork } from '@/components/chat/ChatMiniNetwork';
import { 
  ShieldAlert, 
  MapPin, 
  Calendar, 
  Sparkles, 
  ArrowLeft, 
  User, 
  Users,
  Landmark, 
  Scale,
  DollarSign,
  AlertTriangle,
  FolderOpen,
  Lock,
  Laptop,
  Coins,
  Skull,
  Briefcase,
  HelpCircle
} from 'lucide-react';

import Link from 'next/link';

interface AccusedDetailPageProps {
  params: Promise<{ id: string }>;
}

const getCrimeIcon = (type: string) => {
  switch (type) {
    case 'cybercrime': return <Laptop className="w-4 h-4 text-[#C8102E]" />;
    case 'financial fraud': return <Coins className="w-4 h-4 text-[#C8102E]" />;
    case 'theft': return <Lock className="w-4 h-4 text-[#C8102E]" />;
    case 'organized crime': return <Briefcase className="w-4 h-4 text-[#C8102E]" />;
    case 'homicide': return <Skull className="w-4 h-4 text-[#C8102E]" />;
    case 'narcotics': return <AlertTriangle className="w-4 h-4 text-[#C8102E]" />;
    case 'trafficking': return <Users className="w-4 h-4 text-[#C8102E]" />;
    default: return <Scale className="w-4 h-4 text-[#C8102E]" />;
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'open':
      return <span className="bg-red-50 text-[#C8102E] border border-red-200 px-2 py-0.5 rounded text-[10px] font-black uppercase">Open</span>;
    case 'under_investigation':
      return <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded text-[10px] font-black uppercase">Under Investigation</span>;
    case 'closed':
      return <span className="bg-emerald-50 text-emerald-700 border border-emerald-250 px-2 py-0.5 rounded text-[10px] font-black uppercase">Closed</span>;
    default:
      return <span className="bg-neutral-50 text-neutral-600 border border-neutral-200 px-2 py-0.5 rounded text-[10px] font-black uppercase">{status}</span>;
  }
};

const generateBehavioralTags = (acc: any) => {
  const tags: string[] = [];
  const mo = (acc.modus_operandi || '').toLowerCase();
  
  if (mo.includes('night') || mo.includes('midnight') || mo.includes('darkness')) {
    tags.push('Night Operations');
  }
  if (mo.includes('jewellery') || mo.includes('gold') || mo.includes('high-value') || mo.includes('commercial')) {
    tags.push('High-Value Target');
  }
  if (mo.includes('phishing') || mo.includes('financial') || mo.includes('bank') || mo.includes('money') || mo.includes('finance') || mo.includes('ponzi')) {
    tags.push('Financial Fraud');
  }
  if (mo.includes('darknet') || mo.includes('drug') || mo.includes('synthetic') || mo.includes('narcotics') || mo.includes('mdma')) {
    tags.push('Narcotics Ring');
  }
  if (mo.includes('sand') || mo.includes('mining') || mo.includes('mafia') || mo.includes('smuggling')) {
    tags.push('Organized Syndicate');
  }
  if (mo.includes('cyber') || mo.includes('social engineering') || mo.includes('phishing') || mo.includes('credentials') || mo.includes('encrypted')) {
    tags.push('Cyber Tactics');
  }
  if (acc.repeat_offender) {
    tags.push('Repeat Offender');
  }
  if (acc.total_cases > 4 || mo.includes('inter-state') || mo.includes('border') || mo.includes('district')) {
    tags.push('Cross-District Activity');
  }
  
  if (tags.length === 0) {
    tags.push('Active Suspect', 'Tactical Profile');
  }
  
  return tags;
};

export default function AccusedDetailPage({ params }: AccusedDetailPageProps) {
  const { t, isKn } = useI18n();
  const { id } = use(params);
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'mo' | 'mo_timeline' | 'network' | 'financial'>('overview');
  const [avatarError, setAvatarError] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);

  // Load detailed records
  const offender = db.getAccusedById(id);

  useEffect(() => {
    if (offender) {
      const timer = setTimeout(() => {
        setAnimatedScore(offender.risk_score);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [offender]);

  if (!offender) {
    return (
      <div className="p-8 text-center">
        <h3 className="text-sm font-bold text-neutral-800">Suspect file not found</h3>
        <Link href="/accused" className="text-xs text-[#C8102E] hover:underline mt-2 inline-block">
          Return to index
        </Link>
      </div>
    );
  }

  const linkedCases = db.getCasesForAccused(offender.id);
  const transactions = db.getTransactionsByAccusedId(offender.id);

  // SVG Circular Gauge calculation
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // 0-40 green, 41-70 orange, 71-100 red
  const getRiskColor = (score: number) => {
    if (score >= 71) return 'text-[#C8102E]';
    if (score >= 41) return 'text-amber-500';
    return 'text-emerald-500';
  };

  const getRiskBg = (score: number) => {
    if (score >= 71) return 'stroke-[#C8102E]';
    if (score >= 41) return 'stroke-amber-500';
    return 'stroke-emerald-500';
  };

  const initials = offender.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="p-6 space-y-6">
      
      {/* Upper Navigation */}
      <div className="border-b border-neutral-200 pb-3 select-none">
        <Link 
          href="/accused" 
          className="flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isKn ? 'ಆರೋಪಿಗಳ ಡೈರೆಕ್ಟರಿ' : 'Back to Suspects Index'}</span>
        </Link>
      </div>

      {/* Hero suspenct info */}
      <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-5 w-full md:w-auto">
          {/* Avatar Photo circle */}
          <div className="w-[120px] h-[120px] rounded-full border-2 border-[#C8102E] shadow-lg flex items-center justify-center shrink-0 overflow-hidden bg-neutral-50 relative select-none">
            {!avatarError ? (
              <img
                src={`https://api.dicebear.com/7.x/personas/svg?seed=${offender.id}`}
                alt={offender.name}
                className="w-full h-full object-cover"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <span className="text-xl font-extrabold text-[#C8102E]">
                {initials}
              </span>
            )}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-extrabold text-neutral-850">
                {offender.name}
              </h2>
              {offender.repeat_offender && (
                <span className="text-[9px] bg-red-50 text-[#C8102E] border border-red-200 px-2 py-0.5 rounded font-extrabold uppercase tracking-wide select-none">
                  REPEAT OFFENDER
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-400 font-bold">
              Alias: <span className="text-neutral-600 font-semibold">{offender.alias || 'No registered alias'}</span>
            </p>
            <p className="text-xs text-neutral-450 font-bold flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-neutral-400" />
              <span>{offender.nationality} • {offender.gender} • Age {offender.age}</span>
            </p>
          </div>
        </div>

        {/* Circular Risk Score Gauge */}
        <div className="flex items-center gap-3 bg-neutral-50 px-5 py-3 rounded-2xl border border-neutral-200 shrink-0 select-none">
          <div className="relative flex items-center justify-center w-20 h-20">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                className="stroke-neutral-200"
                fill="transparent"
                strokeWidth="6"
                r={radius}
                cx="40"
                cy="40"
              />
              <circle
                className={`${getRiskBg(animatedScore)} transition-all duration-[1200ms] ease-out`}
                fill="transparent"
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                r={radius}
                cx="40"
                cy="40"
              />
            </svg>
            <span className={`absolute text-lg font-black tracking-tight ${getRiskColor(animatedScore)}`}>
              {animatedScore}
            </span>
          </div>
          <div>
            <span className="text-[9px] text-neutral-400 font-extrabold uppercase block tracking-wider">OFFENDER DANGER INDEX</span>
            <span className={`text-xs font-black uppercase ${getRiskColor(animatedScore)}`}>
              {animatedScore >= 71 ? 'CRITICAL STATUS' : (animatedScore >= 41 ? 'MEDIUM WARNING' : 'NORMAL JURISDICTION')}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Folder view */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        
        {/* Tab Selection (left 3 cols) */}
        <div className="lg:col-span-3 flex flex-col gap-2 bg-white p-3 rounded-xl border border-neutral-200 shadow-sm h-fit select-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`text-left px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'overview' ? 'bg-[#C8102E] text-white' : 'text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <User className="w-4 h-4" />
            <span>{t('overviewTab')}</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`text-left px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'history' ? 'bg-[#C8102E] text-white' : 'text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            <span>{t('caseHistoryTab')} ({linkedCases.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('mo')}
            className={`text-left px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'mo' ? 'bg-[#C8102E] text-white' : 'text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>{t('moAnalysisTab')}</span>
          </button>
          <button
            onClick={() => setActiveTab('mo_timeline')}
            className={`text-left px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'mo_timeline' ? 'bg-[#C8102E] text-white' : 'text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isKn ? 'ಎಂ.ಒ. ಕಾಲಗ್ರಾಫಿ' : 'MO Timeline'}</span>
          </button>
          <button
            onClick={() => setActiveTab('network')}
            className={`text-left px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'network' ? 'bg-[#C8102E] text-white' : 'text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{t('networkTab')}</span>
          </button>
          <button
            onClick={() => setActiveTab('financial')}
            className={`text-left px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'financial' ? 'bg-[#C8102E] text-white' : 'text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>{t('financialLinksTab')} ({transactions.length})</span>
          </button>
        </div>

        {/* Tab Detail Panel (right 7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-neutral-200 shadow-sm min-h-[300px]">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              <h3 className="font-extrabold text-neutral-800 text-sm border-b pb-2 select-none uppercase tracking-wide text-neutral-400">
                Personal Profiling Dossier
              </h3>
              
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-neutral-700">
                <div className="space-y-1">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold block select-none">Permanent Address</span>
                  <p className="text-neutral-800 leading-relaxed font-medium">{offender.address}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold block select-none">Nationality / Place of Birth</span>
                  <p className="text-neutral-800 font-medium">{offender.nationality}</p>
                </div>
              </div>

              {/* Behavioral Tags Section */}
              <div className="space-y-2">
                <span className="text-[10px] text-neutral-400 uppercase font-bold block select-none">Behavioral Tags</span>
                <div className="flex flex-wrap gap-2">
                  {generateBehavioralTags(offender).map((tag, i) => (
                    <span
                      key={i}
                      className="border border-[#C8102E] text-[#C8102E] px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-50/10"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-red-50/40 p-4 border border-red-200 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-[#C8102E] flex items-center gap-1.5 uppercase select-none">
                  <ShieldAlert className="w-4 h-4" />
                  Tactical Behavioral Summary
                </span>
                <p className="text-xs text-neutral-600 font-semibold leading-relaxed">
                  Offender is registered as active in regional divisions. Modus operandi analysis flags advanced technical bypass and coordination signatures. Heavy monitoring advised near boundary junctions.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: CASE HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-5">
              <h3 className="font-extrabold text-neutral-800 text-sm border-b pb-2 select-none uppercase tracking-wide text-neutral-400">
                Linked Case Chronology
              </h3>

              {linkedCases.length === 0 ? (
                <div className="text-center p-8">
                  <span className="text-xs text-neutral-450 font-bold">No registered case attachments logged.</span>
                </div>
              ) : (
                <div className="relative border-l ml-3 space-y-5 py-1 select-none">
                  {linkedCases.map((c, idx) => (
                    <div key={c.id} className="relative pl-6">
                      <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#C8102E]" />
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-800">{c.fir_number}</span>
                          <span className="text-[10px] text-neutral-450 font-bold flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {c.date_reported}
                          </span>
                        </div>
                        <h4 className="text-[11px] font-bold text-[#C8102E] hover:underline">
                          <Link href={`/cases/${c.id}`}>{isKn ? c.title_kn : c.title}</Link>
                        </h4>
                        <p className="text-[10px] text-neutral-500 font-medium">
                          Active Role: {c.role} • Status: {c.status.toUpperCase()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MO ANALYSIS */}
          {activeTab === 'mo' && (
            <div className="space-y-5">
              <h3 className="font-extrabold text-neutral-800 text-sm border-b pb-2 select-none uppercase tracking-wide text-neutral-400">
                Modus Operandi & Pattern Signature
              </h3>
              
              <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-250 space-y-2">
                <span className="text-[10px] font-bold text-neutral-400 uppercase select-none">Active Crime Operation Pattern</span>
                <p className="text-xs font-semibold text-neutral-700 italic leading-relaxed">
                  "{isKn ? offender.modus_operandi_kn : offender.modus_operandi}"
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-neutral-800 select-none">Operational Directives:</h4>
                <ul className="list-disc pl-4 space-y-1.5 text-neutral-500 font-semibold leading-relaxed">
                  <li>Suspect targets unattended high-value coordinates.</li>
                  <li>Incorporate mobile tower logs (CDR analysis) matching timelines in adjoining sectors.</li>
                  <li>Coordinate with highway checkpost authorities using photographic alias sheets.</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3.5: MO TIMELINE */}
          {activeTab === 'mo_timeline' && (
            <div className="space-y-5">
              <h3 className="font-extrabold text-neutral-800 text-sm border-b pb-2 select-none uppercase tracking-wide text-neutral-400">
                Modus Operandi Timeline
              </h3>

              {linkedCases.length === 0 ? (
                <div className="text-center p-8 select-none">
                  <span className="text-xs text-neutral-450 font-bold">No registered case attachments logged.</span>
                </div>
              ) : (
                <div className="relative border-l-2 border-neutral-200 ml-4 pl-6 space-y-6 py-2 select-none">
                  {[...linkedCases]
                    .sort((a, b) => new Date(b.date_reported).getTime() - new Date(a.date_reported).getTime())
                    .map((c) => (
                      <div key={c.id} className="relative">
                        {/* Timeline point */}
                        <span className="absolute -left-[32px] top-2 w-4 h-4 rounded-full border-2 border-white bg-[#C8102E] flex items-center justify-center shadow-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        </span>
                        
                        {/* Entry Box */}
                        <div className="bg-neutral-50/50 hover:bg-neutral-50 p-4 rounded-xl border border-neutral-200 transition duration-200 flex flex-col gap-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {/* CR number (red badge) */}
                            <span className="bg-[#C8102E] text-white px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide">
                              {c.fir_number}
                            </span>
                            
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-neutral-450 font-extrabold uppercase flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {c.date_reported}
                              </span>
                              {getStatusBadge(c.status)}
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5">
                            {/* Crime type icon */}
                            <div className="p-1.5 bg-white rounded-lg border border-neutral-200 shrink-0">
                              {getCrimeIcon(c.crime_type)}
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold text-neutral-850 hover:text-[#C8102E]">
                                <Link href={`/cases/${c.id}`}>{isKn ? c.title_kn : c.title}</Link>
                              </h4>
                              <p className="text-[11px] text-neutral-450 font-bold">
                                Station: <span className="text-neutral-600 font-semibold">{c.station} ({c.district})</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: NETWORK */}
          {activeTab === 'network' && (
            <div className="space-y-5">
              <h3 className="font-extrabold text-neutral-800 text-sm border-b pb-2 select-none uppercase tracking-wide text-neutral-400">
                Criminal Accomplice Network
              </h3>
              <ChatMiniNetwork 
                mentionedCases={[]} 
                mentionedAccused={[offender.id]} 
              />
            </div>
          )}

          {/* TAB 5: FINANCIAL LINKS */}
          {activeTab === 'financial' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-neutral-800 text-sm border-b pb-2 select-none uppercase tracking-wide text-neutral-400">
                Forensic Bank ledger auditing
              </h3>

              {transactions.length === 0 ? (
                <div className="text-center p-8 select-none">
                  <span className="text-xs text-neutral-450 font-bold">No suspicious transaction flags. All parameters nominal.</span>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-neutral-200 select-none">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-neutral-50 text-neutral-500 border-b font-bold uppercase text-[9px] tracking-wide">
                        <th className="p-3">{t('date')}</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Linked Case</th>
                        <th className="p-3">Flag Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-neutral-700 font-semibold">
                      {transactions.map((tx) => (
                        <tr 
                          key={tx.id} 
                          className={`hover:bg-neutral-50/50 transition ${
                            tx.flagged ? 'border-l-4 border-[#C8102E] bg-red-50/30' : ''
                          }`}
                        >
                          <td className="p-3 whitespace-nowrap text-neutral-450 font-bold">{tx.date}</td>
                          <td className={`p-3 font-extrabold ${tx.flagged ? 'text-[#C8102E]' : 'text-neutral-850'}`}>
                            ₹{tx.amount.toLocaleString()}
                          </td>
                          <td className="p-3 capitalize text-neutral-600 font-bold">{tx.transaction_type}</td>
                          <td className="p-3 font-bold text-neutral-400 hover:text-[#C8152E]">
                            <Link href={`/cases/${tx.linked_case_id}`}>
                              {tx.linked_case_id.startsWith('c_') ? `CR No. ${String(tx.linked_case_id.split('_')[1]).padStart(3, '0')}/2025` : tx.linked_case_id}
                            </Link>
                          </td>
                          <td className="p-3 text-[11px] text-neutral-500 font-medium max-w-xs truncate">
                            {tx.flagged ? tx.description : 'Nominal Transaction'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
