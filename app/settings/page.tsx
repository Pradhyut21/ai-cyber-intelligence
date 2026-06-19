'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/supabase';
import { toast } from 'react-hot-toast';

import { RoleBadge } from '@/components/layout/RoleBadge';
import { 
  User, 
  Settings as SettingsIcon, 
  ShieldCheck, 
  Bell, 
  Lock, 
  Monitor, 
  Languages,
  CheckCircle
} from 'lucide-react';

export default function SettingsPage() {
  const { t, isKn, language, setLanguage } = useI18n();
  const { currentUser, setCurrentUser } = useAppStore();

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Preferences local state
  const [notifyCritical, setNotifyCritical] = useState(true);
  const [notifyWarning, setNotifyWarning] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const availableUsers = db.getUsers();

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    alert(isKn ? 'ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಬದಲಾಯಿಸಲಾಗಿದೆ!' : 'Credentials successfully updated under KSP Active Directory.');
    setCurrentPassword('');
    setNewPassword('');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      
      {/* Save success toast */}
      {saveSuccess && (
        <div className="bg-emerald-50 border border-emerald-250 rounded-xl p-4 flex gap-3 text-emerald-800 animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="text-xs font-bold">
            {isKn ? 'ಆದ್ಯತೆಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ!' : 'Preferences successfully saved in local cache.'}
          </span>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Side: Profile & Simulated Role Swapper */}
        <div className="space-y-6 md:col-span-1">
          
          {/* Active Profile */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm flex flex-col items-center text-center space-y-3 select-none">
            <div className="w-16 h-16 bg-[#C8102E]/20 text-[#C8102E] rounded-full flex items-center justify-center text-2xl font-black border border-[#C8102E]/30 shadow-inner uppercase">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-extrabold text-neutral-800 text-sm">{currentUser.name}</h3>
              <p className="text-[10px] text-neutral-400 font-bold">{currentUser.email}</p>
            </div>
            <RoleBadge role={currentUser.role} />
            <div className="w-full border-t border-neutral-100 pt-3 text-[10px] text-neutral-500 font-semibold space-y-1">
              <div><strong>Station:</strong> {currentUser.station}</div>
              <div><strong>District:</strong> {currentUser.district}</div>
            </div>
          </div>

          {/* User Swapper Simulation */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-3">
            <h4 className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5 select-none">
              <ShieldCheck className="w-4 h-4 text-[#C8102E]" />
              {t('switchUserSim')}
            </h4>
            <p className="text-[9px] text-neutral-400 font-semibold leading-relaxed select-none">
              Swap simulated credentials to test specific Role-Based Access Control (RBAC) restrictions.
            </p>
            <div className="space-y-1.5">
              {availableUsers.map((u) => {
                const active = u.id === currentUser.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => {
                      setCurrentUser(u.id);
                      const roleName = t(`role_${u.role}` as any);
                      toast.success(`Viewing as ${roleName}`);
                    }}
                    className={`text-left w-full px-3 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between transition ${

                      active 
                        ? 'bg-red-50 border-red-200 text-[#C8102E] font-bold' 
                        : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    <div>
                      <span className="block truncate">{u.name}</span>
                      <span className="text-[9px] text-neutral-400 font-medium block">Role: {u.role.toUpperCase()}</span>
                    </div>
                    {active && <CheckCircle className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Side: Preferences Forms */}
        <div className="space-y-6 md:col-span-2">
          
          {/* Preferences Settings */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
            <h3 className="font-bold text-neutral-800 text-sm border-b pb-2 mb-4 flex items-center gap-2 select-none">
              <SettingsIcon className="w-4.5 h-4.5 text-[#C8102E]" />
              <span>{t('preferences')}</span>
            </h3>

            <form onSubmit={handleSavePreferences} className="space-y-4">
              
              {/* Language Switch */}
              <div className="space-y-1.5 select-none">
                <span className="text-[10px] font-black text-neutral-450 uppercase tracking-wider flex items-center gap-1">
                  <Languages className="w-4 h-4 text-neutral-400" />
                  {t('defaultLanguage')}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLanguage('EN')}
                    className={`px-4 py-2 border text-xs font-bold rounded-lg transition ${
                      language === 'EN' 
                        ? 'bg-[#C8102E] text-white border-[#C8102E]' 
                        : 'bg-white border-neutral-300 text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    English (EN)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('KN')}
                    className={`px-4 py-2 border text-xs font-bold rounded-lg transition ${
                      language === 'KN' 
                        ? 'bg-[#C8102E] text-white border-[#C8102E]' 
                        : 'bg-white border-neutral-300 text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    ಕನ್ನಡ (KN)
                  </button>
                </div>
              </div>

              {/* Notification Toggles */}
              <div className="space-y-2 border-t border-neutral-100 pt-4 select-none">
                <span className="text-[10px] font-black text-neutral-450 uppercase tracking-wider flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-neutral-400" />
                  Alert Notifications Desk
                </span>
                <div className="space-y-2 text-xs font-semibold text-neutral-600">
                  <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-900">
                    <input type="checkbox" checked={notifyCritical} onChange={(e) => setNotifyCritical(e.target.checked)} className="rounded border-neutral-300 text-[#C8102E] focus:ring-[#C8102E]" />
                    <span>Receive urgent Critical Priority alarms on top-bar</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-900">
                    <input type="checkbox" checked={notifyWarning} onChange={(e) => setNotifyWarning(e.target.checked)} className="rounded border-neutral-300 text-[#C8102E] focus:ring-[#C8102E]" />
                    <span>Receive Orange / Warning notices in feeds</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-900">
                    <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} className="rounded border-neutral-300 text-[#C8102E] focus:ring-[#C8102E]" />
                    <span>Play voice notification sounds on dashboard update</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="px-4 py-2 bg-[#C8102E] hover:bg-[#A50E26] text-white font-bold text-xs rounded-lg shadow-sm transition-all duration-150 ease-in-out hover:scale-[1.02] transform"
              >
                Save Profile Preferences
              </button>
            </form>
          </div>

          {/* Credentials Settings */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
            <h3 className="font-bold text-neutral-800 text-sm border-b pb-2 mb-4 flex items-center gap-2 select-none">
              <Lock className="w-4 h-4 text-[#C8102E]" />
              <span>{t('securitySection')}</span>
            </h3>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold text-neutral-450 uppercase">
                <div className="space-y-1">
                  <span>Current Password</span>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C8102E] mt-1 normal-case"
                  />
                </div>
                <div className="space-y-1">
                  <span>New Password</span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C8102E] mt-1 normal-case"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-4 py-2 bg-[#C8102E] hover:bg-[#A50E26] text-white font-bold text-xs rounded-lg shadow-sm transition-all duration-150 ease-in-out hover:scale-[1.02] transform"
              >
                Update Active Password
              </button>
            </form>
          </div>

          {/* Active Sessions */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm select-none">
            <h3 className="font-bold text-neutral-800 text-sm border-b pb-2 mb-4 flex items-center gap-2">
              <Monitor className="w-4.5 h-4.5 text-[#C8102E]" />
              <span>{t('activeSessions')}</span>
            </h3>
            
            <div className="space-y-3 font-semibold text-neutral-600">
              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg border text-xs">
                <div>
                  <span className="text-neutral-850 font-bold block">Windows Chrome Desk</span>
                  <span className="text-[9px] text-neutral-400 font-bold">192.168.1.45 • Active Session (Current)</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-black text-[9px] uppercase tracking-wide">
                  ONLINE
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg border text-xs">
                <div>
                  <span className="text-neutral-850 font-bold block">Secure Android Mobile</span>
                  <span className="text-[9px] text-neutral-400 font-bold">10.12.34.22 • Logged 2 hours ago</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500 font-bold text-[9px] uppercase tracking-wide">
                  STANDBY
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
