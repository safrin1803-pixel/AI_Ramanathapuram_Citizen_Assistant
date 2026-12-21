import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { api } from '../services/api';
import { Scheme, DisasterAlertItem } from '../types';
import { SchemeCard } from '../components/SchemeCard';
import {
  Sparkles,
  Search,
  CheckCircle,
  Wheat,
  Fish,
  PhoneCall,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Landmark,
  Languages,
  Mic
} from 'lucide-react';

export const WelcomePage: React.FC = () => {
  const { interfaceLanguage, setInterfaceLanguage, t, isTamil } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();
  const navigate = useNavigate();

  const [featuredSchemes, setFeaturedSchemes] = useState<Scheme[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<DisasterAlertItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        const [schemesData, alertsData] = await Promise.all([
          api.getSchemes({ limit: 4, sort_by: 'popular' } as any),
          api.getDisasterAlerts()
        ]);
        setFeaturedSchemes(schemesData.slice(0, 4));
        setActiveAlerts(alertsData.filter(a => a.is_active));
      } catch (err) {
        console.error("Initial load error", err);
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, [selectedDistrict]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white overflow-hidden py-16 sm:py-24 border-b border-blue-900/50">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 text-xs font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              {isTamil
                ? `தமிழ்நாடு அரசு | ${currentDistrict.name_ta} மாவட்டம்`
                : `Govt of Tamil Nadu | ${currentDistrict.name_en} District`}
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            {isTamil ? (
              <>
                {currentDistrict.name_ta} மாவட்ட மக்களுக்கான <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-teal-300 to-amber-300">
                  AI குடிமக்கள் சேவை வழிகாட்டி
                </span>
              </>
            ) : (
              <>
                Empowering Citizens of {currentDistrict.name_en} with <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-teal-300 to-amber-300">
                  AI-Powered Welfare Intelligence
                </span>
              </>
            )}
          </h1>

          <p className="mt-4 sm:mt-6 text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            {t.welcomeSubtitle}
          </p>

          {/* Language Selection Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <div className="flex items-center gap-2 p-1.5 bg-slate-800/90 rounded-2xl border border-slate-700 shadow-xl">
              <button
                onClick={() => setInterfaceLanguage('ta')}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  interfaceLanguage === 'ta'
                    ? 'bg-gradient-to-r from-blue-600 to-teal-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                }`}
              >
                🇮🇳 தமிழ் (Tamil - முன்னிருப்பு)
              </button>
              <button
                onClick={() => setInterfaceLanguage('en')}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  interfaceLanguage === 'en'
                    ? 'bg-gradient-to-r from-blue-600 to-teal-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                }`}
              >
                English Interface
              </button>
            </div>
          </div>

          {/* Quick CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/chat"
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-600 hover:to-teal-600 text-white font-bold text-sm shadow-lg shadow-blue-500/25 flex items-center gap-2 transition-all transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>{isTamil ? "AI உதவியாளரிடம் கேட்க" : "Ask AI Assistant"}</span>
            </Link>

            <Link
              to="/schemes"
              className="px-6 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 flex items-center gap-2 transition-all"
            >
              <Search className="w-4 h-4" />
              <span>{t.btnExplore}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Verified Disaster Advisory Alert Banner if Active */}
      {activeAlerts.length > 0 && (
        <div className="bg-amber-500/10 border-b border-amber-300/40 text-amber-950 py-3 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                <strong>{t.emergencyAlertTitle}:</strong>{' '}
                {isTamil ? activeAlerts[0].title_ta : activeAlerts[0].title_en}
              </span>
            </div>
            <Link
              to="/disaster"
              className="font-bold underline hover:text-amber-800 shrink-0 text-xs"
            >
              {isTamil ? "முழு ஆலோசனை & உதவி எண்கள்" : "View Advisory & Helplines"} →
            </Link>
          </div>
        </div>
      )}

      {/* Main Core Domains Quick Navigation Grid */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-900">
            {isTamil ? `${currentDistrict.name_ta} மாவட்ட முக்கிய சேவைகள்` : `${currentDistrict.name_en} Priority Services`}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isTamil
              ? "விவசாயம், மீன்வளம், மகளிர் நலன் மற்றும் இ-சேவை சான்றிதழ்களை உடனுக்குடன் அணுகுங்கள்"
              : "Direct access to agriculture, fisheries, women welfare, and e-Sevai certificates"}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Card 1: Agriculture */}
          <Link
            to="/agriculture"
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 shadow-xs hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Wheat className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
              {selectedDistrict === 'nagapattinam'
                ? (isTamil ? "வேளாண்மை & காவிரி கடைமடை பயறு" : "Agriculture & Delta Pulse")
                : (isTamil ? "வேளாண்மை & முண்டு மிளகாய்" : "Agriculture & Ramnad Chilli")}
            </h3>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {selectedDistrict === 'nagapattinam'
                ? (isTamil
                    ? "கடைமடை நெல் தரிசு பயறு சாகுபடி, உளுந்து/பாசிப்பயறு 100% விதை மானியம் & DAP தெளிப்பு."
                    : "Cauvery tail-end rice fallow pulse cultivation, 100% free certified seeds & DAP spray.")
                : (isTamil
                    ? "முண்டு மிளகாய் GI சிறப்பு மானியம், PM-KISAN, மற்றும் பயிர் காப்பீடு வழிகாட்டி."
                    : "GI-tagged Mundu chilli cluster, PM-KISAN, and PMFBY crop insurance support.")}
            </p>
          </Link>

          {/* Card 2: Fisheries */}
          <Link
            to="/fisheries"
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 shadow-xs hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Fish className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-700 transition-colors">
              {selectedDistrict === 'nagapattinam'
                ? (isTamil ? "மீன்வளம் & உப்பள நலம்" : "Fisheries & Salt Pan Relief")
                : (isTamil ? "மீன்வளம் & கடலோர நலம்" : "Fisheries & Marine Welfare")}
            </h3>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {selectedDistrict === 'nagapattinam'
                ? (isTamil
                    ? "வேதாரண்யம் உப்பளத் தொழிலாளர் நிவாரணம் ₹5,000, தடைக்கால நிதி ₹8,000, ஆழ்கடல் படகு மானியம்."
                    : "Vedaranyam salt pan relief ₹5,000, fishing ban relief ₹8,000, and deep-sea tuna subsidies.")
                : (isTamil
                    ? "தடைக்கால நிவாரணம் ₹8,000, குறைவுகால நிதி ₹6,000, மற்றும் நாட்டுப்படகு என்ஜின் மானியம்."
                    : "Fishing ban relief ₹8,000, lean period relief ₹6,000, and engine subsidies.")}
            </p>
          </Link>

          {/* Card 3: Grievance 1100 */}
          <Link
            to="/grievance"
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <PhoneCall className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors">
              {isTamil ? "குறைதீர்ப்பு & முதல்வரின் முகவரி" : "Public Grievance (1100)"}
            </h3>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {isTamil
                ? "கட்டணமில்லா உதவி எண் 1100, திங்கட்கிழமை ஆட்சியர் மக்கள் குறைதீர்ப்பு வழிகாட்டுதல்."
                : "CM Helpline 1100 & District Collector's weekly Monday petition procedures."}
            </p>
          </Link>

          {/* Card 4: Disaster 1077 */}
          <Link
            to="/disaster"
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 shadow-xs hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-red-700 transition-colors">
              {isTamil ? "பேரிடர் & அவசர உதவி (1077)" : "Disaster & Emergency (1077)"}
            </h3>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {isTamil
                ? `${currentDistrict.name_ta} 24x7 பேரிடர் அவசர கட்டுப்பாட்டு அறை (${currentDistrict.deoc_tollfree.split('/')[0].trim()}) & வானிலை எச்சரிக்கைகள்.`
                : `24x7 ${currentDistrict.name_en} DEOC helpline (${currentDistrict.deoc_tollfree.split('/')[0].trim()}) & cyclone safety advisories.`}
            </p>
          </Link>
        </div>
      </section>

      {/* Featured Schemes Section */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex-1">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {t.featuredSchemes}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isTamil ? "அதிகாரப்பூர்வ அரசுத் தரவுதளத்திலிருந்து சரிபார்க்கப்பட்ட நலத்திட்டங்கள்" : "Verified welfare schemes from official government portals"}
            </p>
          </div>

          <Link
            to="/schemes"
            className="text-xs font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 group"
          >
            <span>{isTamil ? "அனைத்து திட்டங்களையும் காண்க" : "View All Schemes"}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-64 bg-slate-200 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredSchemes.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>
        )}
      </section>

      {/* Statutory Banner */}
      <section className="bg-blue-900 text-white py-8 px-4 sm:px-6 lg:px-8 text-center border-t border-blue-800">
        <div className="max-w-4xl mx-auto space-y-2">
          <ShieldCheck className="w-8 h-8 text-teal-300 mx-auto" />
          <h3 className="text-base font-bold">
            {isTamil ? "நம்பகமான அரசுத் தகவல் உறுதிப்பாடு" : "Official Government Information Integrity"}
          </h3>
          <p className="text-xs text-blue-200 leading-relaxed max-w-2xl mx-auto">
            {isTamil
              ? `இத்தளத்தில் உள்ள அனைத்து திட்ட தகவல்களும் ${currentDistrict.portal_url.replace('https://', '').replace('/', '')}, TNeGA, TN Agrisnet மற்றும் மத்திய/மாநில அதிகாரப்பூர்வ இணையதளங்களின்படி சரிபார்க்கப்பட்டவை ஆகும்.`
              : `All information is cross-referenced with ${currentDistrict.portal_url.replace('https://', '').replace('/', '')}, TNeGA, TN Agrisnet, and official state/central gazette releases.`}
          </p>
        </div>
      </section>
    </div>
  );
};
