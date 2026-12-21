import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useDistrict } from '../context/DistrictContext';
import { api } from '../services/api';
import { Scheme, CategoryInfo, EligibilityResult } from '../types';
import { SchemeCard } from '../components/SchemeCard';
import {
  Search,
  Filter,
  ArrowUpDown,
  CheckCircle2,
  HelpCircle,
  XCircle,
  Sparkles,
  Bookmark,
  ShieldCheck,
  RefreshCw,
  UserCheck,
  ChevronRight
} from 'lucide-react';

export const SchemesPage: React.FC = () => {
  const { t, isTamil } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const { currentDistrict, selectedDistrict } = useDistrict();

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGovLevel, setSelectedGovLevel] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('popular');
  const [loading, setLoading] = useState<boolean>(true);

  // Eligibility evaluation state
  const [eligibilityMap, setEligibilityMap] = useState<Record<string, EligibilityResult>>({});
  const [evaluating, setEvaluating] = useState<boolean>(false);
  const [savedSchemeIds, setSavedSchemeIds] = useState<Set<string>>(new Set());
  const [filterRecommendedOnly, setFilterRecommendedOnly] = useState<boolean>(false);
  const [recommendedCount, setRecommendedCount] = useState<number>(0);
  const [hasEvaluated, setHasEvaluated] = useState<boolean>(false);

  useEffect(() => {
    loadCategories();
    loadSchemes();
    runEligibilityCheck();
    if (isAuthenticated) {
      loadSavedSchemes();
    }
  }, [selectedCategory, selectedGovLevel, sortBy, selectedDistrict]);

  const loadCategories = async () => {
    try {
      const cats = await api.getCategories();
      setCategories(cats);
    } catch (e) {
      console.error("Categories error", e);
    }
  };

  const loadSchemes = async () => {
    setLoading(true);
    try {
      const data = await api.getSchemes({
        category: selectedCategory,
        search: searchQuery,
        government_level: selectedGovLevel || undefined,
        sort_by: sortBy
      });
      setSchemes(data);
    } catch (e) {
      console.error("Schemes error", e);
    } finally {
      setLoading(false);
    }
  };

  const loadSavedSchemes = async () => {
    try {
      const saved = await api.getSavedSchemes();
      setSavedSchemeIds(new Set(saved.map(s => s.id)));
    } catch (e) {
      console.error("Saved schemes load error", e);
    }
  };

  const runEligibilityCheck = async () => {
    setEvaluating(true);
    try {
      let p = user?.profile;
      if (!p || Object.keys(p).length === 0) {
        try {
          const cached = localStorage.getItem('rmd_user_profile');
          if (cached) p = JSON.parse(cached);
        } catch {}
      }

      const res = await api.checkAllEligibility(p);
      const map: Record<string, EligibilityResult> = {};
      let highMatch = 0;

      res.results.forEach((r) => {
        map[r.scheme_id] = r;
        if (r.match_percentage >= 70) {
          highMatch++;
        }
      });

      setEligibilityMap(map);
      setRecommendedCount(highMatch);
      setHasEvaluated(true);

      // Re-sort schemes so high match percentages appear at the very top!
      setSchemes((prev) => {
        const sorted = [...prev];
        sorted.sort((a, b) => {
          const scoreA = map[a.id]?.match_percentage || 0;
          const scoreB = map[b.id]?.match_percentage || 0;
          return scoreB - scoreA;
        });
        return sorted;
      });
    } catch (e) {
      console.error("Eligibility check error", e);
    } finally {
      setEvaluating(false);
    }
  };

  const handleToggleSave = async (schemeId: string) => {
    if (!isAuthenticated) {
      alert(isTamil ? "திட்டங்களை சேமிக்க தயவுசெய்து உள்நுழையவும்." : "Please login to bookmark schemes.");
      return;
    }

    const isSaved = savedSchemeIds.has(schemeId);
    try {
      if (isSaved) {
        await api.unsaveScheme(schemeId);
        setSavedSchemeIds(prev => {
          const next = new Set(prev);
          next.delete(schemeId);
          return next;
        });
      } else {
        await api.saveScheme(schemeId);
        setSavedSchemeIds(prev => new Set(prev).add(schemeId));
      }
    } catch (e) {
      console.error("Save toggle error", e);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadSchemes();
  };

  const displayedSchemes = schemes.filter((s) => {
    if (filterRecommendedOnly) {
      const match = eligibilityMap[s.id]?.match_percentage || 0;
      return match >= 70;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title & Eligibility Match Banner */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{isTamil ? "சரிபார்க்கப்பட்ட அரசு நலத்திட்டங்கள்" : "Verified Government Welfare Directory"}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t.navSchemes}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              {isTamil
                ? `${currentDistrict.name_ta} மாவட்ட மக்களுக்குரிய மத்திய மற்றும் மாநில அரசு நலத்திட்டங்கள், உதவித்தொகைகள், கல்வி, விவசாயம் மற்றும் மகளிர் உரிமைத் திட்டங்கள்.`
                : `Explore state and central government welfare schemes, scholarships, farmer subsidies, fisheries relief, and basic income benefits for ${currentDistrict.name_en} residents.`}
            </p>
          </div>

          {/* Eligibility Action Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={runEligibilityCheck}
              disabled={evaluating}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-700 to-teal-700 hover:from-blue-800 hover:to-teal-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>
                {evaluating
                  ? (isTamil ? "தகுதியை சரிபார்க்கிறது..." : "Evaluating...")
                  : (isTamil ? "என் தகுதியை சரிபார்க்க" : "Evaluate My Eligibility")}
              </span>
            </button>
          </div>
        </div>

        {/* Personalized Recommendation Banner */}
        {hasEvaluated && recommendedCount > 0 && (
          <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm font-bold text-lg">
                ✨
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                  <span>
                    {isTamil
                      ? `உங்கள் சுயவிவரப்படி ${recommendedCount} திட்டங்கள் உங்களுக்குப் பரிந்துரைக்கப்பட்டுள்ளன!`
                      : `Based on your profile, ${recommendedCount} schemes are recommended for you!`}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-800 font-bold">
                    {recommendedCount} {isTamil ? "பொருத்தம்" : "Matches"}
                  </span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isTamil
                    ? 'உங்கள் வயது, தொழில், பாலினம் மற்றும் வருமானம் அடிப்படையில் அதிக பொருத்தம் கொண்ட திட்டங்கள் மேலே வரிசைப்படுத்தப்பட்டுள்ளன.'
                    : 'Schemes with the highest eligibility match based on your personal data are ranked first.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-stretch sm:self-auto shrink-0">
              <button
                onClick={() => setFilterRecommendedOnly(!filterRecommendedOnly)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  filterRecommendedOnly
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-50'
                }`}
              >
                <span>
                  {filterRecommendedOnly
                    ? (isTamil ? 'அனைத்தையும் காட்டு' : 'Show All')
                    : (isTamil ? '🌟 பரிந்துரைக்கப்பட்டவை மட்டும்' : '🌟 Show Only Recommended')}
                </span>
              </button>
              <Link
                to="/profile"
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 transition-all text-center flex items-center gap-1"
              >
                <UserCheck className="w-3.5 h-3.5 text-blue-700" />
                <span>{isTamil ? 'சுயவிவரம் மாற்ற' : 'Edit Profile'}</span>
              </Link>
            </div>
          </div>
        )}

        {/* Search & Filters Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs"
            >
              {isTamil ? "தேடு" : "Search"}
            </button>
          </form>

          {/* Quick Filter Selectors */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-2 border-t border-slate-100">
            {/* Government Level Filter */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-600">{isTamil ? "அரசு நிலை:" : "Govt Level:"}</span>
              <select
                value={selectedGovLevel}
                onChange={(e) => setSelectedGovLevel(e.target.value)}
                className="border border-slate-200 rounded-lg p-1.5 bg-slate-50 font-medium text-slate-700 focus:outline-none"
              >
                <option value="">{isTamil ? "அனைத்து நிலைகளும்" : "All Levels"}</option>
                <option value="state">{isTamil ? "தமிழ்நாடு அரசு" : "Tamil Nadu State"}</option>
                <option value="central">{isTamil ? "மத்திய அரசு" : "Central Govt"}</option>
                <option value="district">{isTamil ? "மாவட்ட அளவிலானது" : "District Level"}</option>
              </select>
            </div>

            {/* Quick Recommended Filter Pill */}
            {recommendedCount > 0 && (
              <button
                onClick={() => setFilterRecommendedOnly(!filterRecommendedOnly)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border ${
                  filterRecommendedOnly
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                }`}
              >
                <span>🌟 {isTamil ? "உங்களுக்கானவை" : "Recommended for You"}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  filterRecommendedOnly ? 'bg-emerald-800 text-emerald-100' : 'bg-emerald-200 text-emerald-900 font-extrabold'
                }`}>
                  {recommendedCount}
                </span>
              </button>
            )}

            {/* Sort Order */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-600">{isTamil ? "வரிசைப்படுத்துக:" : "Sort By:"}</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-slate-200 rounded-lg p-1.5 bg-slate-50 font-medium text-slate-700 focus:outline-none"
              >
                <option value="popular">{isTamil ? "முக்கியத்துவம் வாய்ந்தவை" : "Popular"}</option>
                <option value="benefit">{isTamil ? "அதிக நிதி உதவி" : "Highest Financial Benefit"}</option>
                <option value="recent">{isTamil ? "சமீபத்தில் சரிபார்க்கப்பட்டது" : "Recently Verified"}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Scroll Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat, idx) => {
            const catKey: string = (cat.key || cat.id || 'all') as string;
            return (
              <button
                key={catKey || idx}
                onClick={() => {
                  setSelectedCategory(catKey);
                  setFilterRecommendedOnly(false);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border shrink-0 flex items-center gap-1.5 ${
                  selectedCategory === catKey && !filterRecommendedOnly
                    ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>{isTamil ? (cat.name_ta || cat.title_ta) : (cat.name_en || cat.title_en)}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  selectedCategory === catKey && !filterRecommendedOnly ? 'bg-blue-800 text-blue-100' : 'bg-slate-100 text-slate-500'
                }`}>
                  {cat.count ?? cat.scheme_count ?? ''}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scheme Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <div key={n} className="h-64 bg-slate-200 rounded-2xl" />
            ))}
          </div>
        ) : displayedSchemes.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center max-w-md mx-auto space-y-3">
            <Search className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-800 text-base">
              {isTamil ? "திட்டங்கள் எதுவும் கிடைக்கவில்லை" : "No Schemes Found"}
            </h3>
            <p className="text-xs text-slate-500">
              {isTamil
                ? "வடிகட்டிகளை மாற்றி அல்லது வேறு சொற்களைக் கொண்டு மீண்டும் தேடவும்."
                : "Try adjusting your search terms or category filters."}
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setSelectedGovLevel('');
                setFilterRecommendedOnly(false);
                loadSchemes();
              }}
              className="px-4 py-2 bg-blue-50 text-blue-700 text-xs font-bold rounded-xl hover:bg-blue-100"
            >
              {isTamil ? "வடிகட்டிகளை மீட்டமைக்க" : "Reset Filters"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedSchemes.map((scheme) => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                eligibility={eligibilityMap[scheme.id]}
                isSaved={savedSchemeIds.has(scheme.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
