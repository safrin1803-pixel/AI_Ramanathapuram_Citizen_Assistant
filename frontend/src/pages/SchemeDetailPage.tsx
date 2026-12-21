import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Scheme, EligibilityResult } from '../types';
import { EligibilityBadge } from '../components/EligibilityBadge';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  IndianRupee,
  ShieldCheck,
  FileText,
  ListOrdered,
  Building2,
  AlertCircle,
  HelpCircle,
  Share2,
  Printer,
  ChevronRight,
  Info
} from 'lucide-react';

export const SchemeDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { t, isTamil } = useLanguage();
  const { user, isAuthenticated } = useAuth();

  const [scheme, setScheme] = useState<Scheme | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [eligibility, setEligibility] = useState<EligibilityResult | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      loadSchemeDetail(slug);
    }
  }, [slug]);

  const loadSchemeDetail = async (idOrSlug: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getSchemeDetail(idOrSlug);
      setScheme(data);

      // Check if user has saved this scheme
      if (isAuthenticated) {
        const savedList = await api.getSavedSchemes();
        const found = savedList.some((s) => s.id === data.id);
        setIsSaved(found);

        // Auto evaluate eligibility if user has profile
        if (user?.profile) {
          evaluateEligibility(data.id, user.profile);
        }
      }
    } catch (err: any) {
      setError(err?.message || "Scheme could not be loaded");
    } finally {
      setLoading(false);
    }
  };

  const evaluateEligibility = async (schemeId: string, profile: any) => {
    setIsEvaluating(true);
    try {
      const res = await api.checkSchemeEligibility(schemeId, profile);
      setEligibility(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleToggleSave = async () => {
    if (!scheme) return;
    try {
      if (isSaved) {
        await api.unsaveScheme(scheme.id);
        setIsSaved(false);
        setSavedSuccessMsg(isTamil ? "திட்டம் பட்டியலிலிருந்து நீக்கப்பட்டது" : "Removed from saved schemes");
      } else {
        await api.saveScheme(scheme.id);
        setIsSaved(true);
        setSavedSuccessMsg(
          isTamil
            ? "திட்டம் மற்றும் ஆவணங்கள் உங்கள் 'சேமித்தவை' சரிபார்ப்புப் பட்டியலில் சேர்க்கப்பட்டது!"
            : "Scheme & required documents saved to your Action Checklist!"
        );
      }
      setTimeout(() => setSavedSuccessMsg(null), 3500);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500">
          {isTamil ? "அரசுத் திட்டத்தின் விரிவான விபரங்களை ஏற்றுகிறது..." : "Loading verified scheme details..."}
        </p>
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900">
          {isTamil ? "திட்டம் கிடைக்கவில்லை" : "Scheme Not Found"}
        </h2>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          {isTamil
            ? "கோரப்பட்ட அரசு நலத்திட்டம் நீக்கப்பட்டிருக்கலாம் அல்லது இணைய முகவரி தவறாக இருக்கலாம்."
            : "The requested welfare scheme could not be found or the link may be invalid."}
        </p>
        <Link
          to="/schemes"
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.btnBack}</span>
        </Link>
      </div>
    );
  }

  const title = isTamil ? scheme.name_ta : scheme.official_name_en;
  const secondaryTitle = isTamil ? scheme.official_name_en : scheme.name_ta;
  const description = isTamil
    ? scheme.detailed_description_ta || scheme.short_description_ta
    : scheme.detailed_description_en || scheme.short_description_en;
  const benefitDesc = isTamil ? scheme.financial_benefit_desc_ta : scheme.financial_benefit_desc_en;
  const nonFinancialBenefit = isTamil ? scheme.non_financial_benefit_ta : scheme.non_financial_benefit_en;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Button & Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.btnBack}</span>
        </button>

        {/* Action Buttons: Save & Print */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleSave}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              isSaved
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4 fill-blue-700" /> : <Bookmark className="w-4 h-4" />}
            <span>{isSaved ? t.btnSaved : t.btnSaveScheme}</span>
          </button>

          <button
            onClick={() => window.print()}
            className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
            title="Print scheme details"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {savedSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-2xl flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedSuccessMsg}</span>
          </div>
          <Link to="/saved" className="font-bold underline text-emerald-900">
            {isTamil ? "சரிபார்ப்புப் பட்டியலை காண்க →" : "View Checklist →"}
          </Link>
        </div>
      )}

      {/* Main Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
            {scheme.government_level === 'central'
              ? (isTamil ? 'மத்திய அரசு திட்டம்' : 'Central Government')
              : (isTamil ? 'தமிழ்நாடு அரசு திட்டம்' : 'Government of Tamil Nadu')}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
            {scheme.category.replace('_', ' ')}
          </span>
          {scheme.is_active && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              ● {isTamil ? "செயலில் உள்ள திட்டம்" : "Active"}
            </span>
          )}
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            {title}
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">
            {secondaryTitle}
          </p>
        </div>

        {/* Financial Benefit Highlight Card */}
        {scheme.financial_benefit_amount ? (
          <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xl shadow-xs shrink-0">
                <IndianRupee className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg sm:text-xl font-black text-emerald-950">
                  ₹{scheme.financial_benefit_amount.toLocaleString('en-IN')}{' '}
                  {scheme.benefit_frequency && (
                    <span className="text-xs font-semibold text-emerald-700">
                      / {scheme.benefit_frequency}
                    </span>
                  )}
                </div>
                {benefitDesc && (
                  <p className="text-xs text-emerald-900 mt-0.5 leading-snug">
                    {benefitDesc}
                  </p>
                )}
              </div>
            </div>

            {/* Official Apply Online Button */}
            {scheme.application_portal_url && (
              <a
                href={scheme.application_portal_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors shrink-0"
              >
                <span>{t.btnApplyOnline}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        ) : scheme.application_portal_url ? (
          <div className="flex justify-end">
            <a
              href={scheme.application_portal_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors"
            >
              <span>{t.btnApplyOnline}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        ) : null}

        {/* Detailed Scheme Description */}
        <div>
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
            {isTamil ? "திட்டத்தின் நோக்கம் & விளக்கம்" : "Scheme Objectives & Overview"}
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {description}
          </p>
          {nonFinancialBenefit && (
            <div className="mt-3 p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs text-blue-900">
              <span className="font-bold">{isTamil ? "கூடுதல் பலன்கள்:" : "Additional Benefits:"} </span>
              {nonFinancialBenefit}
            </div>
          )}
        </div>
      </div>

      {/* Eligibility Evaluation Banner */}
      {eligibility && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              {isTamil ? "உங்கள் சுயவிவரத்தின்படி தகுதி நிலை" : "Eligibility Assessment for Your Profile"}
            </h3>
            <EligibilityBadge status={eligibility.status} percentage={eligibility.match_percentage} />
          </div>

          {/* Reasons */}
          {eligibility.reasons && eligibility.reasons.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <span className="text-xs font-semibold text-slate-700">
                {isTamil ? "காரணங்கள் / விதிகள்:" : "Evaluation Factors:"}
              </span>
              <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                {eligibility.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Missing Info */}
          {eligibility.missing_fields && eligibility.missing_fields.length > 0 && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
              <span className="font-bold">
                {isTamil ? "முடிவு செய்ய தேவையான கூடுதல் தகவல்கள்:" : "Information needed to confirm eligibility:"}{' '}
              </span>
              {eligibility.missing_fields.join(', ')}
            </div>
          )}
        </div>
      )}

      {/* Rules and Eligibility Conditions List */}
      {scheme.rules && scheme.rules.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-blue-700" />
            <h2 className="text-base font-bold text-slate-900">
              {isTamil ? "தகுதி வரம்புகள் & நிபந்தனைகள்" : "Eligibility Criteria & Rules"}
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {scheme.rules.map((rule) => {
              const ruleDesc = isTamil ? rule.description_ta : rule.description_en;
              return (
                <div key={rule.id} className="py-3 flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                    ✓
                  </div>
                  <div className="flex-1">
                    <p className="text-xs sm:text-sm text-slate-800 font-medium">
                      {ruleDesc}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">
                        {rule.rule_key}
                      </span>
                      {rule.is_mandatory && (
                        <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                          {isTamil ? "கட்டாயம்" : "Mandatory"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Required Documents Section */}
      {scheme.documents && scheme.documents.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-700" />
              <h2 className="text-base font-bold text-slate-900">
                {isTamil ? "விண்ணப்பிக்க தேவையான ஆவணங்கள்" : "Required Documents Checklist"}
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              {isTamil ? `மொத்தம் ${scheme.documents.length} ஆவணங்கள்` : `${scheme.documents.length} documents`}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scheme.documents.map((doc) => {
              const docName = isTamil ? doc.document_name_ta : doc.document_name_en;
              const howTo = isTamil ? doc.how_to_obtain_ta : doc.how_to_obtain_en;
              const authority = isTamil ? doc.issuing_authority_ta : doc.issuing_authority_en;

              return (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        {docName}
                      </h4>
                      {doc.is_mandatory && (
                        <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded shrink-0">
                          {isTamil ? "கட்டாயம்" : "Mandatory"}
                        </span>
                      )}
                    </div>

                    {authority && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        <span className="font-semibold text-slate-600">
                          {isTamil ? "வழங்கும் துறை:" : "Issuing Authority:"}{' '}
                        </span>
                        {authority}
                      </p>
                    )}

                    {howTo && (
                      <p className="text-[11px] text-slate-600 mt-2 bg-white p-2 rounded-xl border border-slate-100">
                        <span className="font-semibold text-slate-700">
                          {isTamil ? "பெறும் வழிமுறை:" : "How to obtain:"}{' '}
                        </span>
                        {howTo}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">{isTamil ? "கிடைக்கும் முறை:" : "Availability:"}</span>
                    <span className="font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                      {doc.digital_availability}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step-by-Step Application Steps */}
      {scheme.steps && scheme.steps.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 mb-6">
            <ListOrdered className="w-5 h-5 text-indigo-700" />
            <h2 className="text-base font-bold text-slate-900">
              {isTamil ? "விண்ணப்பிக்கும் படிநிலைகள் (Step-by-Step)" : "Application Process Steps"}
            </h2>
          </div>

          <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
            {scheme.steps
              .sort((a, b) => a.step_number - b.step_number)
              .map((step) => {
                const stepTitle = isTamil ? step.title_ta : step.title_en;
                const stepDesc = isTamil ? step.description_ta : step.description_en;

                return (
                  <div key={step.id} className="relative flex items-start gap-4 pl-1">
                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 z-10 shadow-xs">
                      {step.step_number}
                    </div>
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex-1">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        {stepTitle}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-line">
                        {stepDesc}
                      </p>
                      {step.action_url && (
                        <a
                          href={step.action_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline mt-2"
                        >
                          <span>{isTamil ? "படிவத்தை திறக்க" : "Open Step Portal"}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Verified Government Source Citation & Statutory Disclaimer */}
      <div className="bg-slate-900 text-slate-300 rounded-3xl p-6 text-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-white">
              {isTamil ? "சரிபார்க்கப்பட்ட அதிகாரப்பூர்வ மூலம்:" : "Verified Source Citation:"}
            </span>
            <a
              href={scheme.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline break-all"
            >
              {scheme.source_url}
            </a>
          </div>
          {scheme.last_verified_date && (
            <div className="text-slate-400 text-[11px]">
              {isTamil ? "கடைசியாக சரிபார்க்கப்பட்ட நாள்: " : "Last Verified: "}
              <span className="text-slate-200 font-mono">{scheme.last_verified_date}</span>
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <p className="text-[11px] text-slate-400 leading-relaxed">
          <span className="text-amber-400 font-bold">{isTamil ? "சட்டப்பூர்வ அறிவிப்பு: " : "Statutory Disclaimer: "}</span>
          {isTamil
            ? scheme.disclaimer_ta || t.disclaimerText
            : scheme.disclaimer_en || t.disclaimerText}
        </p>
      </div>
    </div>
  );
};
