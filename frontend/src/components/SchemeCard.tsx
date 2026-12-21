import React from 'react';
import { Link } from 'react-router-dom';
import { Scheme, EligibilityResult } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { EligibilityBadge } from './EligibilityBadge';
import { Bookmark, BookmarkCheck, ArrowRight, ShieldCheck, IndianRupee, ExternalLink } from 'lucide-react';

interface SchemeCardProps {
  scheme: Scheme;
  eligibility?: EligibilityResult;
  isSaved?: boolean;
  onToggleSave?: (schemeId: string) => void;
}

export const SchemeCard: React.FC<SchemeCardProps> = ({
  scheme,
  eligibility,
  isSaved = false,
  onToggleSave
}) => {
  const { t, isTamil } = useLanguage();

  const title = isTamil ? scheme.name_ta : scheme.official_name_en;
  const secondaryTitle = isTamil ? scheme.official_name_en : scheme.name_ta;
  const description = isTamil ? scheme.short_description_ta : scheme.short_description_en;
  const benefitDesc = isTamil ? scheme.financial_benefit_desc_ta : scheme.financial_benefit_desc_en;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden hover:border-blue-300 group">
      <div className="p-5">
        {/* Top Meta: Gov Level, Category & Bookmark */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
              {scheme.government_level === 'central'
                ? (isTamil ? 'மத்திய அரசு' : 'Central Govt')
                : (isTamil ? 'தமிழ்நாடு அரசு' : 'Tamil Nadu Govt')}
            </span>
            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600">
              {scheme.category.replace('_', ' ')}
            </span>
          </div>

          {onToggleSave && (
            <button
              onClick={() => onToggleSave(scheme.id)}
              className={`p-1.5 rounded-full transition-colors ${
                isSaved
                  ? 'text-blue-700 bg-blue-50 hover:bg-blue-100'
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
              title={isSaved ? t.btnSaved : t.btnSaveScheme}
              aria-label={isSaved ? "Saved scheme" : "Save scheme"}
            >
              {isSaved ? <BookmarkCheck className="w-5 h-5 fill-blue-700" /> : <Bookmark className="w-5 h-5" />}
            </button>
          )}
        </div>

        {/* Title */}
        <Link to={`/schemes/${scheme.slug || scheme.id}`} className="block group-hover:text-blue-700 transition-colors">
          <h4 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
            {title}
          </h4>
          <p className="text-xs text-slate-500 font-normal mt-0.5 line-clamp-1">
            {secondaryTitle}
          </p>
        </Link>

        {/* Financial Benefit Highlight */}
        {scheme.financial_benefit_amount ? (
          <div className="mt-3 p-2.5 bg-emerald-50/70 border border-emerald-100 rounded-xl flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <IndianRupee className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-emerald-950">
                ₹{scheme.financial_benefit_amount.toLocaleString('en-IN')}{' '}
                <span className="font-normal text-[11px] text-emerald-700">
                  {scheme.benefit_frequency ? `/${scheme.benefit_frequency}` : ''}
                </span>
              </div>
              {benefitDesc && (
                <p className="text-[11px] text-emerald-800 truncate">
                  {benefitDesc}
                </p>
              )}
            </div>
          </div>
        ) : null}

        {/* Short Description */}
        <p className="mt-3 text-xs text-slate-600 leading-relaxed line-clamp-2">
          {description}
        </p>

        {/* Eligibility Pill if Evaluated */}
        {eligibility && (
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
            <EligibilityBadge
              status={eligibility.status}
              percentage={eligibility.match_percentage}
            />
            {eligibility.match_percentage >= 70 && eligibility.reasons && eligibility.reasons[0] && (
              <div className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200/80 flex items-start gap-1.5">
                <span className="text-emerald-600 font-bold text-xs mt-0.5">🌟</span>
                <span className="line-clamp-2 leading-tight">{eligibility.reasons[0]}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Meta & Action Links */}
      <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1 text-[11px] text-slate-500" title={`Verified official data: ${scheme.last_verified_date}`}>
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>{isTamil ? `சரிபார்க்கப்பட்டது: ${scheme.last_verified_date}` : `Verified: ${scheme.last_verified_date}`}</span>
        </div>

        <Link
          to={`/schemes/${scheme.slug || scheme.id}`}
          className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900 transition-colors"
        >
          <span>{t.btnViewDetails}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
