import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { ServiceDocumentItem } from '../types';
import {
  CheckSquare,
  Square,
  FileCheck2,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  FileText
} from 'lucide-react';

interface DocumentChecklistProps {
  serviceTitle: string;
  mandatoryDocuments: ServiceDocumentItem[];
  conditionalDocuments?: ServiceDocumentItem[];
  onAskMissingDocuments?: (missingList: string[]) => void;
  compact?: boolean;
}

export const DocumentChecklist: React.FC<DocumentChecklistProps> = ({
  serviceTitle,
  mandatoryDocuments,
  conditionalDocuments = [],
  onAskMissingDocuments,
  compact = false
}) => {
  const { isTamil } = useLanguage();
  const allDocs = [...mandatoryDocuments, ...conditionalDocuments];

  // Track checked document names
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const toggleDoc = (name: string) => {
    setCheckedDocs((prev) => ({
      ...prev,
      [name]: !prev[name]
    }));
  };

  const mandatoryTotal = mandatoryDocuments.length;
  const mandatoryReady = mandatoryDocuments.filter(
    (d) => checkedDocs[d.name_en] || checkedDocs[d.name_ta]
  ).length;
  const isAllMandatoryReady = mandatoryTotal > 0 && mandatoryReady === mandatoryTotal;

  const missingMandatoryNames = mandatoryDocuments
    .filter((d) => !checkedDocs[d.name_en] && !checkedDocs[d.name_ta])
    .map((d) => (isTamil ? d.name_ta : d.name_en));

  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4 ${compact ? 'text-xs' : 'text-sm'}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <FileCheck2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 leading-tight">
              {isTamil ? "தேவையான ஆவணங்கள் சரிபார்ப்புப் பட்டியல்" : "Required Documents Checklist"}
            </h4>
            <p className="text-[11px] text-slate-500">
              {isTamil
                ? "விண்ணப்பிக்கும் முன் உங்கள் ஆவணங்களை சரிபார்க்கவும்"
                : "Verify your documents before submitting application"}
            </p>
          </div>
        </div>

        {/* Status Counter */}
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              isAllMandatoryReady
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            {mandatoryReady} / {mandatoryTotal} {isTamil ? "ஆவணங்கள் தயார்" : "Ready"}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            isAllMandatoryReady ? 'bg-emerald-600' : 'bg-blue-600'
          }`}
          style={{ width: `${mandatoryTotal > 0 ? (mandatoryReady / mandatoryTotal) * 100 : 0}%` }}
        />
      </div>

      {/* Mandatory Documents List */}
      <div className="space-y-2.5">
        <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
          {isTamil ? "கட்டாய ஆவணங்கள் (Mandatory):" : "Mandatory Documents:"}
        </span>

        {mandatoryDocuments.map((doc, idx) => {
          const docKey = doc.name_en;
          const isChecked = Boolean(checkedDocs[doc.name_en] || checkedDocs[doc.name_ta]);
          const docName = isTamil ? doc.name_ta : doc.name_en;
          const whyNeeded = isTamil ? doc.why_needed_ta : doc.why_needed_en;

          return (
            <div
              key={idx}
              onClick={() => toggleDoc(docKey)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                isChecked
                  ? 'bg-emerald-50/60 border-emerald-300'
                  : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-600 cursor-pointer"
                aria-label={isChecked ? "Checked" : "Unchecked"}
              >
                {isChecked ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
              </button>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className={`font-semibold text-xs sm:text-sm ${isChecked ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                    {docName}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                      {isTamil ? "கட்டாயம்" : "Mandatory"}
                    </span>
                    {doc.max_size && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                        {doc.max_size}
                      </span>
                    )}
                  </div>
                </div>

                {whyNeeded && (
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {whyNeeded}
                  </p>
                )}

                {doc.formats && (
                  <span className="text-[10px] text-slate-400 block font-mono">
                    {isTamil ? "ஏற்றுக்கொள்ளப்படும் வடிவம்:" : "Formats:"} {doc.formats}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Conditional Documents List (if any) */}
      {conditionalDocuments.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
            {isTamil ? "நிபந்தனைக்குட்பட்ட ஆவணங்கள் (Conditional):" : "Conditional Documents:"}
          </span>

          {conditionalDocuments.map((doc, idx) => {
            const docKey = doc.name_en;
            const isChecked = Boolean(checkedDocs[doc.name_en] || checkedDocs[doc.name_ta]);
            const docName = isTamil ? doc.name_ta : doc.name_en;
            const condition = isTamil ? doc.condition_ta : doc.condition_en;

            return (
              <div
                key={idx}
                onClick={() => toggleDoc(docKey)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                  isChecked
                    ? 'bg-emerald-50/60 border-emerald-300'
                    : 'bg-amber-50/40 border-amber-200 hover:border-amber-300'
                }`}
              >
                <button
                  type="button"
                  className="mt-0.5 shrink-0 text-slate-400 hover:text-amber-600 cursor-pointer"
                  aria-label={isChecked ? "Checked" : "Unchecked"}
                >
                  {isChecked ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                  ) : (
                    <Square className="w-5 h-5 text-amber-400" />
                  )}
                </button>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className={`font-semibold text-xs sm:text-sm ${isChecked ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                      {docName}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                      {isTamil ? "நிபந்தனை" : "Conditional"}
                    </span>
                  </div>

                  {condition && (
                    <p className="text-[11px] text-slate-600 leading-snug">
                      ℹ️ {condition}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Action Bar */}
      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {isAllMandatoryReady ? (
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isTamil
                ? "அனைத்து முக்கிய ஆவணங்களும் தயார்! இப்போது விண்ணப்பிக்கலாம்."
                : "All mandatory documents ready! You can now proceed to apply."}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {isTamil
                ? `${missingMandatoryNames.length} முக்கிய ஆவணங்கள் இன்னும் தேவை.`
                : `${missingMandatoryNames.length} mandatory documents still pending.`}
            </span>
          </div>
        )}

        {/* Ask What is Missing Button */}
        {onAskMissingDocuments && !isAllMandatoryReady && (
          <button
            onClick={() => onAskMissingDocuments(missingMandatoryNames)}
            className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-blue-200 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
            <span>{isTamil ? "இந்த documents-ல எது இன்னும் தேவை?" : "Which documents are still needed?"}</span>
          </button>
        )}
      </div>
    </div>
  );
};
