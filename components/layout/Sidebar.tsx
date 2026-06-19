import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { useAppStore } from '@/lib/store';
import { RoleBadge } from './RoleBadge';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Network, 
  BarChart3, 
  FolderOpen, 
  UserX, 
  Bell, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  Shield
} from 'lucide-react';

interface SidebarProps {
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = () => {
  const pathname = usePathname();
  const { t } = useI18n();
  const { sidebarExpanded, toggleSidebar, currentUser, alerts } = useAppStore();
  
  // Calculate unread alerts
  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  const role = currentUser?.role || 'investigator';

  // Navigation Items with RBAC Access Definitions
  const navItems = [
    {
      path: '/dashboard',
      label: t('dashboard'),
      icon: LayoutDashboard,
      roles: ['investigator', 'analyst', 'supervisor', 'policymaker']
    },
    {
      path: '/chat',
      label: t('chat'),
      icon: MessageSquare,
      roles: ['investigator', 'analyst', 'supervisor']
    },
    {
      path: '/network',
      label: t('network'),
      icon: Network,
      roles: ['investigator', 'analyst', 'supervisor']
    },
    {
      path: '/analytics',
      label: t('analytics'),
      icon: BarChart3,
      roles: ['investigator', 'analyst', 'supervisor', 'policymaker']

    },
    {
      path: '/cases',
      label: t('cases'),
      icon: FolderOpen,
      roles: ['investigator', 'analyst', 'supervisor']
    },
    {
      path: '/accused',
      label: t('accused'),
      icon: UserX,
      roles: ['investigator', 'analyst', 'supervisor']
    },
    {
      path: '/alerts',
      label: t('alerts'),
      icon: Bell,
      roles: ['investigator', 'analyst', 'supervisor', 'policymaker'],
      badge: unreadAlertsCount > 0 ? unreadAlertsCount : undefined
    },
    {
      path: '/settings',
      label: t('settings'),
      icon: Settings,
      roles: ['investigator', 'analyst', 'supervisor', 'policymaker']
    }
  ];

  // Filter items based on user role
  const visibleNavItems = navItems.filter(item => item.roles.includes(role));

  return (
    <aside 
      className={`fixed inset-y-0 left-0 z-20 flex flex-col h-full bg-[#1A1A1A] text-white border-r border-neutral-800 transition-all duration-300 ${
        sidebarExpanded ? 'w-60' : 'w-16'
      }`}
    >
      {/* Header with logo & emblem */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-neutral-800">
        <div className="flex items-center gap-3 overflow-hidden">
          {/* Mock Emblem */}
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#C8102E] shrink-0 border border-white/20">
            <Shield className="w-4 h-4 text-white" />
          </div>
          {sidebarExpanded && (
            <div className="flex flex-col select-none">
              <span className="text-sm font-bold tracking-wider text-white">
                {t('appName')}
              </span>
              <span className="text-[9px] text-neutral-400 font-medium">
                KSP DATATHON 2026
              </span>
            </div>
          )}
        </div>
        
        {sidebarExpanded && (
          <button 
            onClick={toggleSidebar}
            className="p-1 rounded bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation list */}
      <nav className="flex-1 px-2 py-4 space-y-1.5 overflow-y-auto">
        {!sidebarExpanded && (
          <div className="flex justify-center mb-4">
            <button 
              onClick={toggleSidebar}
              className="p-2 rounded bg-neutral-800 text-neutral-400 hover:text-white transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {visibleNavItems.map((item) => {
          // A route is active if the pathname starts with the path
          const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
                isActive 
                  ? 'bg-red-950/40 text-[#C8102E] border-l-4 border-[#C8102E]' 
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60 border-l-4 border-transparent'
              }`}
            >
              <Icon 
                className={`w-5 h-5 shrink-0 transition-colors ${
                  isActive ? 'text-[#C8102E]' : 'text-neutral-400 group-hover:text-white'
                }`} 
              />
              {sidebarExpanded ? (
                <span className="truncate">{item.label}</span>
              ) : (
                <span className="absolute left-14 scale-0 group-hover:scale-100 bg-[#1A1A1A] text-white text-xs px-2 py-1 rounded shadow-lg border border-neutral-700 transition-all origin-left z-30">
                  {item.label}
                </span>
              )}
              {item.badge !== undefined && (
                <span className={`ml-auto flex items-center justify-center h-5 px-1.5 rounded-full text-[10px] font-bold ${
                  isActive ? 'bg-[#C8102E] text-white' : 'bg-red-600 text-white'
                } ${!sidebarExpanded ? 'absolute top-1 right-2 h-4 w-4 p-0' : ''}`}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Info / Role Badge at Bottom */}
      <div className="p-3 border-t border-neutral-800 bg-[#141414] overflow-hidden">
        <div className={`flex items-center ${sidebarExpanded ? 'gap-3' : 'justify-center'}`}>
          {/* User Avatar Placeholder */}
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#C8102E]/20 text-[#C8102E] border border-[#C8102E]/40 font-bold shrink-0">
            {currentUser?.name ? currentUser.name.charAt(0) : 'K'}
          </div>
          
          {sidebarExpanded && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-semibold text-white truncate">
                {currentUser?.name || 'KSP Officer'}
              </span>
              <span className="text-[10px] text-neutral-400 truncate mb-1">
                {currentUser?.station || 'Station Limit'}
              </span>
              <RoleBadge role={role} />
            </div>
          )}
        </div>

        {sidebarExpanded && (
          <Link
            href="/settings"
            className="flex items-center justify-center gap-2 mt-3 w-full py-1.5 rounded border border-neutral-800 text-xs font-medium text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t('switchUserSim')}</span>
          </Link>
        )}
      </div>
    </aside>
  );
};
