'use client';

import React from 'react';
import { useI18n } from '@/lib/i18n';
import { useAppStore } from '@/lib/store';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function UnauthorizedPage() {
  const { t, isKn } = useI18n();
  const { setCurrentUser } = useAppStore();

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-8 select-none">
      <div className="max-w-md w-full text-center bg-white p-8 rounded-2xl shadow-lg border border-neutral-200">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5 text-[#C8102E]">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 mb-2 font-inter">
          {t('accessRestricted')}
        </h2>
        <p className="text-sm text-neutral-500 mb-6 leading-relaxed">
          {t('restrictedMsg')}
        </p>

        <div className="space-y-3">
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-[#C8102E] text-white font-semibold text-sm hover:bg-red-800 transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('goBackHome')}</span>
          </Link>
          
          <div className="border-t border-neutral-100 my-4 pt-4">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wide block mb-2">
              {t('switchUserSim')}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { setCurrentUser('user_1'); window.location.href = '/dashboard'; }}
                className="px-3 py-1.5 rounded bg-neutral-100 hover:bg-neutral-200 text-[11px] font-semibold text-neutral-700 transition"
              >
                Investigator (Praveen)
              </button>
              <button
                onClick={() => { setCurrentUser('user_2'); window.location.href = '/dashboard'; }}
                className="px-3 py-1.5 rounded bg-neutral-100 hover:bg-neutral-200 text-[11px] font-semibold text-neutral-700 transition"
              >
                Crime Analyst (Swathi)
              </button>
              <button
                onClick={() => { setCurrentUser('user_3'); window.location.href = '/dashboard'; }}
                className="px-3 py-1.5 rounded bg-neutral-100 hover:bg-neutral-200 text-[11px] font-semibold text-neutral-700 transition"
              >
                Supervisor (Rajesh)
              </button>
              <button
                onClick={() => { setCurrentUser('user_4'); window.location.href = '/dashboard'; }}
                className="px-3 py-1.5 rounded bg-neutral-100 hover:bg-neutral-200 text-[11px] font-semibold text-neutral-700 transition"
              >
                Policymaker (AK Singh)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
