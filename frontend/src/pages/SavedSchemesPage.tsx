import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Scheme, ChecklistItem } from '../types';
import { SchemeCard } from '../components/SchemeCard';
import {
  Bookmark,
  CheckSquare,
  Square,
  FileCheck,
  Printer,
  Trash2,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const SavedSchemesPage: React.FC = () => {
  const { t, isTamil } = useLanguage();
  const { isAuthenticated } = useAuth();

  const [savedSchemes, setSavedSchemes] = useState<Scheme[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadSavedData();
  }, [isAuthenticated]);

  const loadSavedData = async () => {
    setLoading(true);
    try {
      const [schemesData, checklistData] = await Promise.all([
        api.getSavedSchemes(),
        api.getChecklist()
      ]);
      setSavedSchemes(schemesData);
      setChecklist(checklistData);
    } catch (e) {
      console.error("Error loading saved items", e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCheck = async (item: ChecklistItem) => {
    try {
      if (item.id) {
        const updated = await api.toggleChecklistItem(item.id);
        setChecklist((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c))
        );
      } else {
        // Fallback for local toggle
        setChecklist((prev) =>
          prev.map((c) =>
            c.document_name === item.document_name ? { ...c, is_completed: !c.is_completed } : c
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUnsave = async (schemeId: string) => {
    try {
      await api.unsaveScheme(schemeId);
      setSavedSchemes((prev) => prev.filter((s) => s.id !== schemeId));
      // Reload checklist
      const newChecklist = await api.getChecklist();
      setChecklist(newChecklist);
    } catch (e) {
      console.error(e);
    }
  };

  const completedCount = checklist.filter((c) => c.is_completed).length;
  const progressPercent = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2">
            <Bookmark className="w-3.5 h-3.5" />
            <span>{isTamil ? "உங்கள் சேமிக்கப்பட்ட திட்டங்கள் & ஆவணத் திட்டம்" : "My Saved Schemes & Action Planner"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {isTamil ? "சேமித்த திட்டங்கள் & விண்ணப்ப ஆயத்தப் பட்டியல்" : "Saved Schemes & Action Checklist"}
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            {isTamil
              ? "நீங்கள் சேமித்த திட்டங்களுக்கு தேவையான அசல் ஆவணங்களை சரிபார்த்து விண்ணப்பிக்க தயாராகுங்கள்."
              : "Track your required documents and action items for saved schemes before visiting e-Sevai or Taluk offices."}
          </p>
        </div>

        {savedSchemes.length > 0 && (
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>{isTamil ? "அச்சிடுக (Print List)" : "Print Checklist"}</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">{isTamil ? "ஏற்றுகிறது..." : "Loading..."}</p>
        </div>
      ) : savedSchemes.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-xs">
          <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">
            {isTamil ? "சேமிக்கப்பட்ட திட்டங்கள் எதுவும் இல்லை" : "No Saved Schemes Yet"}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
            {isTamil
              ? "அரசு நலத்திட்டங்களை கண்டறிந்து 'திட்டத்தை சேமி' பொத்தானை கிளிக் செய்து உங்கள் தனிப்பட்ட ஆவண சரிபார்ப்புப் பட்டியலில் சேர்த்துக் கொள்ளலாம்."
              : "Explore verified schemes and click 'Save Scheme' to build your personalized document checklist and application action plan."}
          </p>
          <Link
            to="/schemes"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors"
          >
            <span>{t.btnExplore}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Saved Schemes Grid */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                {isTamil ? `சேமிக்கப்பட்ட திட்டங்கள் (${savedSchemes.length}):` : `Saved Schemes (${savedSchemes.length}):`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedSchemes.map((scheme) => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  isSaved={true}
                  onToggleSave={() => handleUnsave(scheme.id)}
                />
              ))}
            </div>
          </div>

          {/* Right Col: Interactive Scheme-to-Action Checklist */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5 sticky top-24">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-teal-600" />
                  <h3 className="text-base font-bold text-slate-900">
                    {isTamil ? "ஆவண தயாரிப்பு பட்டியல்" : "Document Action Checklist"}
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                  {completedCount}/{checklist.length}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-teal-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{progressPercent}% {isTamil ? "ஆவணங்கள் தயார்" : "Ready"}</span>
                  {progressPercent === 100 && (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {isTamil ? "விண்ணப்பிக்க தகுதி!" : "Ready to Apply!"}
                    </span>
                  )}
                </div>
              </div>

              {/* Checklist Items */}
              {checklist.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">
                  {isTamil ? "திட்டங்களின் ஆவணங்கள் இங்கு தொகுக்கப்படும்." : "Documents for saved schemes will appear here."}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
                  {checklist.map((item, index) => (
                    <div
                      key={item.id || index}
                      onClick={() => handleToggleCheck(item)}
                      className="py-3 flex items-start gap-3 cursor-pointer group select-none"
                    >
                      <button
                        type="button"
                        className="mt-0.5 shrink-0 text-slate-400 group-hover:text-blue-600 transition-colors"
                      >
                        {item.is_completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>

                      <div className="flex-1">
                        <span
                          className={`text-xs font-medium block leading-snug ${
                            item.is_completed ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {item.document_name}
                        </span>

                        {item.notes && (
                          <span className="text-[10px] text-slate-400 mt-0.5 block">
                            {item.notes}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Action Button: e-Sevai Direct Access */}
              <div className="pt-3 border-t border-slate-100">
                <Link
                  to="/services"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
                >
                  <span>{isTamil ? "இ-சேவை மையத்தில் விண்ணப்பிக்க" : "Find e-Sevai / Taluk Office"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
