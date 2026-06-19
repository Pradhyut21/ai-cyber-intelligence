'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useI18n } from '@/lib/i18n';

// Lazy load Cytoscape graph to avoid SSR errors
const NetworkGraph = dynamic(() => import('@/components/network/NetworkGraph'), {
  ssr: false,
  loading: () => (
    <div className="h-[calc(100vh-80px)] flex flex-col items-center justify-center bg-red-50/20 border border-red-100 rounded-2xl animate-pulse">
      <span className="text-xs text-red-700 font-extrabold uppercase tracking-wide font-sans">Initializing relation mapping matrix...</span>
    </div>
  )
});

export default function NetworkPage() {
  const { t } = useI18n();

  return (
    <div className="p-6">
      <NetworkGraph />
    </div>
  );
}
