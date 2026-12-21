import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';

interface EligibilityBadgeProps {
  status: 'eligible' | 'needs_info' | 'ineligible';
  percentage?: number;
  showIcon?: boolean;
}

export const EligibilityBadge: React.FC<EligibilityBadgeProps> = ({
  status,
  percentage,
  showIcon = true
}) => {
  const { t, isTamil } = useLanguage();

  if (status === 'eligible') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-sm">
        {showIcon && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
        <span>{t.eligibleLabel}</span>
        {percentage !== undefined && <span className="opacity-75">({percentage}%)</span>}
      </span>
    );
  }

  if (status === 'needs_info') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 shadow-sm">
        {showIcon && <HelpCircle className="w-3.5 h-3.5 text-amber-600" />}
        <span>{t.needsInfoLabel}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300 shadow-sm">
      {showIcon && <XCircle className="w-3.5 h-3.5 text-slate-500" />}
      <span>{t.ineligibleLabel}</span>
    </span>
  );
};
