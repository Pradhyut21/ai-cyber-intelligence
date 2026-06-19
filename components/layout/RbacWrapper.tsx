'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ShieldAlert, ArrowLeft, Users } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';

export const RbacWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const { currentUser, sidebarExpanded, setCurrentUser } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Avoid mismatch during SSR hydration by showing a clean spinner/skeleton layout
    return (
      <div className="flex items-center justify-center min-h-screen bg-neutral-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C8102E]"></div>
      </div>
    );
  }

  const role = currentUser?.role || 'investigator';

  // Mapping paths to allowed roles
  const pathPermissions: Record<string, string[]> = {
    '/dashboard': ['investigator', 'analyst', 'supervisor', 'policymaker'],
    '/chat': ['investigator', 'analyst', 'supervisor'],
    '/network': ['investigator', 'analyst', 'supervisor'],
    '/analytics': ['investigator', 'analyst', 'supervisor', 'policymaker'],

    '/cases': ['investigator', 'analyst', 'supervisor'],
    '/accused': ['investigator', 'analyst', 'supervisor'],
    '/alerts': ['investigator', 'analyst', 'supervisor', 'policymaker'],
    '/settings': ['investigator', 'analyst', 'supervisor', 'policymaker']
  };

  // Determine if active path is restricted
  let isRestricted = false;
  
  // Check matching prefixes for subroutes (e.g. /cases/123 -> /cases)
  for (const [route, roles] of Object.entries(pathPermissions)) {
    if (pathname === route || pathname.startsWith(route + '/')) {
      if (!roles.includes(role)) {
        isRestricted = true;
      }
    }
  }

  // Handle redirects/restricted page
  if (isRestricted) {
    return (
      <div className="flex h-screen bg-neutral-50 overflow-hidden font-inter">
        {/* Sidebar */}
        <Sidebar />
        
        {/* Main Content Area */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${
          sidebarExpanded ? 'pl-60' : 'pl-16'
        }`}>
          <Topbar />
          
          <main className="flex-1 flex items-center justify-center p-8 bg-neutral-50">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-md w-full text-center bg-white p-8 rounded-2xl shadow-lg border border-neutral-200"
            >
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
                      onClick={() => {
                        setCurrentUser('user_1');
                        toast.success(`Viewing as ${t('role_investigator')}`);
                      }}
                      className="px-3 py-1.5 rounded bg-neutral-100 hover:bg-neutral-200 text-[11px] font-semibold text-neutral-700 transition"
                    >
                      Investigator (Praveen)
                    </button>
                    <button
                      onClick={() => {
                        setCurrentUser('user_2');
                        toast.success(`Viewing as ${t('role_analyst')}`);
                      }}
                      className="px-3 py-1.5 rounded bg-neutral-100 hover:bg-neutral-200 text-[11px] font-semibold text-neutral-700 transition"
                    >
                      Crime Analyst (Swathi)
                    </button>
                    <button
                      onClick={() => {
                        setCurrentUser('user_3');
                        toast.success(`Viewing as ${t('role_supervisor')}`);
                      }}
                      className="px-3 py-1.5 rounded bg-neutral-100 hover:bg-neutral-200 text-[11px] font-semibold text-neutral-700 transition"
                    >
                      Supervisor (Rajesh)
                    </button>
                    <button
                      onClick={() => {
                        setCurrentUser('user_4');
                        toast.success(`Viewing as ${t('role_policymaker')}`);
                      }}
                      className="px-3 py-1.5 rounded bg-neutral-100 hover:bg-neutral-200 text-[11px] font-semibold text-neutral-700 transition"
                    >
                      Policymaker (AK Singh)
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-neutral-50 overflow-hidden font-inter">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content Area */}
      <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${
        sidebarExpanded ? 'pl-60' : 'pl-16'
      }`}>
        <Topbar />
        
        <main className="flex-1 overflow-y-auto bg-neutral-50">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};
