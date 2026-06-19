import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { useAppStore } from '@/lib/store';
import { db } from '@/lib/supabase';
import { RoleBadge } from './RoleBadge';
import { toast } from 'react-hot-toast';
import { 
  Search, 
  Bell, 
  ChevronDown, 
  Globe,
  User,
  Settings,
  ShieldCheck
} from 'lucide-react';

interface TopbarProps {
  title?: string;
}

export const Topbar: React.FC<TopbarProps> = ({ title }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { t, language, setLanguage, isKn } = useI18n();
  const { currentUser, setCurrentUser, alerts } = useAppStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadAlerts = alerts.filter(a => !a.read);
  
  // Available users list for simulation
  const availableUsers = db.getUsers();

  // Get human readable page name if not provided
  const getPageTitle = () => {
    if (title) return title;
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length === 0) return t('dashboard');
    const firstPart = parts[0];
    
    // Check specific pages
    if (firstPart === 'dashboard') return t('dashboard');
    if (firstPart === 'chat') return t('chat');
    if (firstPart === 'network') return t('network');
    if (firstPart === 'analytics') return t('analytics');
    if (firstPart === 'cases') return t('cases');
    if (firstPart === 'accused') return t('accused');
    if (firstPart === 'alerts') return t('alerts');
    if (firstPart === 'settings') return t('settings');
    
    return firstPart.toUpperCase();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    // Redirect to cases or accused browser with search query
    // Search is handled globally
    if (pathname.includes('/accused')) {
      router.push(`/accused?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push(`/cases?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleUserChange = (userId: string) => {
    setCurrentUser(userId);
    setDropdownOpen(false);

    const user = db.getUserById(userId);
    if (user) {
      const roleName = t(`role_${user.role}` as any);
      toast.success(`Viewing as ${roleName}`);
    }
    
    // Push refresh or navigate to dashboard to reset role context
    router.refresh();
    router.push('/dashboard');
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchingCases = trimmedQuery.length >= 3 ? db.getCases().filter(c => 
    c.fir_number.toLowerCase().includes(trimmedQuery) ||
    c.title.toLowerCase().includes(trimmedQuery) ||
    (c.title_kn && c.title_kn.toLowerCase().includes(trimmedQuery))
  ) : [];

  const matchingAccused = trimmedQuery.length >= 3 ? db.getAccused().filter(a => 
    a.name.toLowerCase().includes(trimmedQuery) ||
    (a.alias && a.alias.toLowerCase().includes(trimmedQuery))
  ) : [];

  const showDropdown = trimmedQuery.length >= 3 && (matchingCases.length > 0 || matchingAccused.length > 0);

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-6 bg-white border-b border-neutral-200 shadow-sm border-t-2 border-t-[#C8102E]">
      {/* Title */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold text-neutral-900 tracking-tight select-none">
          {getPageTitle()}
        </h1>
      </div>

      {/* Language Toggle Center */}
      <div className="flex items-center gap-1.5 px-3 py-1 bg-neutral-100 rounded-full border border-neutral-200">
        <Globe className="w-4 h-4 text-neutral-500" />
        <button
          onClick={() => setLanguage('EN')}
          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold transition ${
            language === 'EN' 
              ? 'bg-[#C8102E] text-white shadow-sm' 
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          EN
        </button>
        <button
          onClick={() => setLanguage('KN')}
          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold transition ${
            language === 'KN' 
              ? 'bg-[#C8102E] text-white shadow-sm' 
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          ಕನ್ನಡ
        </button>
      </div>

      {/* Right Search, Notifications, Profile Swapper */}
      <div className="flex items-center gap-4">
        {/* Search Input */}
        <div className="relative hidden md:block">
          <form onSubmit={handleSearchSubmit}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-64 pl-9 pr-4 py-1.5 bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white text-xs border border-neutral-300 rounded-full focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E] transition-all"
            />
            <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-neutral-400" />
          </form>

          {showDropdown && (
            <>
              <div 
                className="fixed inset-0 z-40 bg-transparent" 
                onClick={() => setSearchQuery('')}
              />
              <div className="absolute right-0 mt-2 w-80 bg-white border border-neutral-200 rounded-xl shadow-xl z-50 py-2 max-h-96 overflow-y-auto select-none">
                {matchingCases.length > 0 && (
                  <div className="px-4 py-1.5 border-b border-neutral-100 last:border-0">
                    <span className="text-[10px] font-black text-neutral-450 uppercase tracking-wider block mb-1">
                      {isKn ? 'ಪ್ರಕರಣಗಳು' : 'Cases'}
                    </span>
                    <div className="space-y-1">
                      {matchingCases.slice(0, 5).map((c) => (
                        <button
                          key={c.id}
                          onClick={() => {
                            setSearchQuery('');
                            router.push(`/cases/${c.id}`);
                          }}
                          className="text-left w-full px-2 py-1.5 rounded hover:bg-neutral-50 flex flex-col transition duration-150"
                        >
                          <span className="text-[10px] bg-red-50 text-[#C8102E] border border-red-200/50 px-1.5 py-0.25 rounded font-extrabold w-fit uppercase">
                            {c.fir_number}
                          </span>
                          <span className="text-[11px] font-bold text-neutral-700 mt-0.5 truncate w-full">
                            {isKn ? c.title_kn || c.title : c.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {matchingAccused.length > 0 && (
                  <div className="px-4 py-1.5 border-b border-neutral-100 last:border-0">
                    <span className="text-[10px] font-black text-neutral-450 uppercase tracking-wider block mb-1">
                      {isKn ? 'ಆರೋಪಿಗಳು' : 'Accused'}
                    </span>
                    <div className="space-y-1">
                      {matchingAccused.slice(0, 5).map((a) => (
                        <button
                          key={a.id}
                          onClick={() => {
                            setSearchQuery('');
                            router.push(`/accused/${a.id}`);
                          }}
                          className="text-left w-full px-2 py-1.5 rounded hover:bg-neutral-50 flex flex-col transition duration-150"
                        >
                          <span className="text-[11px] font-bold text-neutral-850">
                            {a.name}
                          </span>
                          <span className="text-[9px] text-neutral-400 font-semibold">
                            Alias: {a.alias || 'No registered alias'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Notifications Icon */}
        <Link href="/alerts" className="relative p-2 rounded-full hover:bg-neutral-100 transition group">
          <Bell className="w-5 h-5 text-neutral-600 group-hover:text-neutral-900 transition-colors" />
          {unreadAlerts.length > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C8102E]"></span>
            </span>
          )}
        </Link>

        {/* Profile Dropdown Simulation */}
        <div className="relative">
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1 px-2 rounded-lg hover:bg-neutral-100 transition border border-neutral-100"
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#C8102E] text-white font-bold text-sm shrink-0 shadow-sm">
              {currentUser?.name ? currentUser.name.charAt(0) : 'K'}
            </div>
            <div className="text-left hidden lg:block">
              <p className="text-xs font-semibold text-neutral-800 line-clamp-1">
                {currentUser?.name}
              </p>
              <p className="text-[10px] text-neutral-400 font-medium">
                {t(`role_${currentUser?.role}` as any)}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
          </button>

          {/* Role Swapper Dropdown */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-neutral-200 rounded-xl shadow-xl z-30 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-2 border-b border-neutral-100">
                <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                  {t('switchUserSim')}
                </p>
              </div>
              <div className="max-h-60 overflow-y-auto py-1">
                {availableUsers.map((u) => {
                  const isSelected = u.id === currentUser?.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => handleUserChange(u.id)}
                      className={`flex flex-col text-left w-full px-4 py-2 text-sm hover:bg-neutral-50 transition ${
                        isSelected ? 'bg-red-50/50' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-semibold text-neutral-800 text-xs">
                          {u.name}
                        </span>
                        {isSelected && <ShieldCheck className="w-4 h-4 text-[#C8102E]" />}
                      </div>
                      <span className="text-[10px] text-neutral-400">
                        {u.station} ({u.role.toUpperCase()})
                      </span>
                    </button>
                  );
                })}
              </div>
              
              <div className="border-t border-neutral-100 mt-1 pt-1.5 px-2">
                <Link
                  href="/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2 w-full px-3 py-1.5 rounded-lg text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 transition"
                >
                  <Settings className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{t('settings')}</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
