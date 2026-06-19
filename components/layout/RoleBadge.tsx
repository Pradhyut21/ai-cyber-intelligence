import React from 'react';
import { useI18n } from '@/lib/i18n';

interface RoleBadgeProps {
  role: 'investigator' | 'analyst' | 'supervisor' | 'policymaker';
  className?: string;
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, className = '' }) => {
  const { t } = useI18n();

  const config = {
    investigator: {
      label: t('role_investigator'),
      bg: 'bg-red-50 text-red-700 border-red-200',
      dot: 'bg-red-500'
    },
    analyst: {
      label: t('role_analyst'),
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      dot: 'bg-blue-500'
    },
    supervisor: {
      label: t('role_supervisor'),
      bg: 'bg-purple-50 text-purple-700 border-purple-200',
      dot: 'bg-purple-500'
    },
    policymaker: {
      label: t('role_policymaker'),
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500'
    }
  };

  const current = config[role] || config.investigator;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${current.bg} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot} mr-1.5`}></span>
      {current.label}
    </span>
  );
};
