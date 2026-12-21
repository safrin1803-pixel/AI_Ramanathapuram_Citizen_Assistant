import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { api } from '../services/api';
import { Scheme } from '../types';
import { SchemeCard } from '../components/SchemeCard';
import {
  Wheat,
  Droplets,
  Sun,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  PhoneCall,
  MapPin,
  CheckCircle2,
  Calendar,
  IndianRupee,
  HelpCircle,
  Sprout
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AgriculturePage: React.FC = () => {
  const { t, isTamil } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();
  const [agriSchemes, setAgriSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadAgriSchemes();
  }, [selectedDistrict]);

  const loadAgriSchemes = async () => {
    setLoading(true);
    try {
      const data = await api.getSchemes({ category: 'agriculture' });
      setAgriSchemes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const isNagapattinam = selectedDistrict === 'nagapattinam';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Agriculture Hero Banner */}
      <div className="relative rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-900 text-white p-8 sm:p-12 overflow-hidden shadow-xl border border-emerald-800/40">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold mb-4">
            <Wheat className="w-4 h-4 text-emerald-400" />
            <span>
              {isTamil
                ? `உழவர் நலத்துறை • ${currentDistrict.name_ta}`
                : `Department of Agriculture & Farmers Welfare • ${currentDistrict.name_en}`}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {isNagapattinam
              ? (isTamil ? "காவிரி கடைமடை வேளாண்மை & பயறு சாகுபடி" : "Cauvery Tail-End Delta Agriculture & Pulse Package")
              : t.agriTitle}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-emerald-100 leading-relaxed">
            {isNagapattinam
              ? (isTamil
                  ? "நாகப்பட்டினம் மாவட்ட கடைமடை பாசன விவசாயிகளுக்கான உளுந்து/பாசிப்பயறு 100% விதை மானியம், DAP இலைவழி தெளிப்பு ஊட்டச்சத்து, உழவன் செயலி மற்றும் பயிர் காப்பீட்டு வழிகாட்டி."
                  : "Certified pulse seed distribution, 50% DAP foliar spray subsidy, PM-KISAN, and PMFBY crop insurance for Nagapattinam tail-end delta farmers.")
              : t.agriSubtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="https://www.tnagrisnet.tn.gov.in/home/schemes/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-sm transition-colors"
            >
              <span>{isTamil ? "அக்ரிஸ்நெட் (Agrisnet) போர்டல்" : "TN Agrisnet Schemes"}</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <Link
              to="/chat"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-xs border border-white/20 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{isTamil ? "விவசாய உதவி குறித்து AI-யிடம் கேட்க" : "Ask Agri AI Assistant"}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* District Priority Crop Spotlight Section */}
      {isNagapattinam ? (
        /* Nagapattinam Cauvery Tail-End Delta Pulse Spotlight */
        <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-emerald-500/10 border border-emerald-300/60 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-700 text-white flex items-center justify-center font-bold text-2xl shadow-sm">
                🌱
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">
                    {isTamil ? "காவிரி டெல்டா சிறப்புத் தொகுப்பு" : "Cauvery Delta Agro Package"}
                  </span>
                  <span className="text-xs font-semibold text-emerald-800">
                    {isTamil ? "நாகப்பட்டினம் கடைமடை பயறு" : "Tail-End Delta Pulse"}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
                  {isTamil
                    ? "காவிரி கடைமடை நெல் தரிசு உளுந்து & பாசிப்பயறு உற்பத்தி தொகுப்பு"
                    : "Cauvery Tail-End Delta Pulse & Green Gram Production Package"}
                </h2>
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {isTamil
              ? "நாகப்பட்டினம் மாவட்ட கடைமடை வட்டாரங்களான கீழ்வேளூர், திருக்குவளை, வேதாரண்யம், நாகப்பட்டினத்தில் சம்பா நெல் அறுவடைக்கு பின் நெல் தரிசில் பயறு சாகுபடியை அதிகரிக்க தமிழ்நாடு அரசு 100% மானியத்தில் சான்று பெற்ற உளுந்து (வம்பன்-8/11) அல்லது பாசிப்பயறு விதைகளை ஏக்கருக்கு 8 கிலோ வழங்குகிறது. அத்துடன் 50% மானியத்தில் DAP இலைவழி தெளிப்பு ஊட்டச்சத்தும் வழங்கப்படுகிறது."
              : "To maximize tail-end delta farmland productivity after Samba paddy harvest, the Tamil Nadu Agriculture Department distributes 100% free certified seed kits (8 kg/acre black gram VBN-8/11 or green gram CO-8) and provides a 50% subsidy on DAP foliar spray nutrition across Kilvelur, Thirukuvalai, Vedaranyam, and Nagapattinam taluks."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-3.5 rounded-2xl bg-white border border-emerald-200">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
                <Sprout className="w-4 h-4 text-emerald-600" />
                <span>{isTamil ? "சான்று விதை 100% மானியம்" : "100% Free Certified Seeds"}</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                {isTamil ? "ஏக்கருக்கு 8 கிலோ உளுந்து/பாசிப்பயறு தரமான விதைகள் முழு மானியத்தில் வழங்கல்." : "8 kg/acre certified high-yielding pulse seed kits distributed through Agricultural Extension Centres."}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-emerald-200">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
                <Droplets className="w-4 h-4 text-teal-600" />
                <span>{isTamil ? "DAP இலைவழி தெளிப்பு 50%" : "50% DAP Foliar Spray"}</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                {isTamil ? "பூக்கும் பருவத்தில் மகசூலை அதிகரிக்க 2% DAP இலைவழி தெளிப்பு உரம் மானியம்." : "50% subsidy for 2% DAP nutrient spray during flowering to boost pod setting."}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-emerald-200">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{isTamil ? "ஈரப்பதம் & மண்வளப் பாதுகாப்பு" : "Residual Moisture Cultivation"}</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                {isTamil ? "கடைமடை களிமண் நிலங்களில் எஞ்சிய ஈரப்பதத்தில் சாகுபடி செய்யும் தொழில்நுட்ப ஆதரவு." : "Optimized cultivation protocols for delta clay soils utilizing post-harvest residual moisture."}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Ramanathapuram Mundu Chilli GI Tag Special Section */
        <div className="bg-gradient-to-r from-amber-500/10 via-red-500/10 to-amber-500/10 border border-amber-300/60 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 to-red-600 text-white flex items-center justify-center font-bold text-2xl shadow-sm">
                🌶️
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-bold uppercase tracking-wider">
                    {isTamil ? "புவிசார் குறியீடு (GI Tag)" : "Geographical Indication (GI Tag)"}
                  </span>
                  <span className="text-xs font-semibold text-amber-800">
                    {isTamil ? "ராமநாதபுரம் முண்டு மிளகாய்" : "Ramnad Mundu Chilli"}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
                  {isTamil
                    ? "ராமநாதபுரம் முண்டு மிளகாய் மதிப்புக்கூட்டுதல் & சிறப்பு மானியங்கள்"
                    : "Ramnad Mundu Chilli GI Crop Cluster & Solar Dryer Subsidies"}
                </h2>
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {isTamil
              ? "ராமநாதபுரத்தின் வறட்சி மற்றும் உப்பு மண்ணில் வளரும் பிரத்யேக முண்டு மிளகாய் புவிசார் குறியீடு (GI) அந்தஸ்து பெற்றுள்ளது. அரசு சார்பில் சூரிய ஒளி பாலிஹவுஸ் உலர் கூடங்கள் (Solar Polyhouse Dryers), சிமென்ட் களம் அமைத்தல், மிளகாய் அரைக்கும் இயந்திரங்கள் மற்றும் ஏற்றுமதி தரச் சான்றுகளுக்கு 50% முதல் 60% வரை மானியம் வழங்கப்படுகிறது."
              : "Ramnad Mundu Chilli holds a coveted GI tag, renowned for its round shape and high pungency even in saline, drought-prone soils. The Tamil Nadu Horticulture & Agri Department provides 50% to 60% capital subsidies for solar polyhouse dryers, drying yards, cleaning/grading machinery, and export clusters across Paramakudi, Kamuthi, Mudukulathur, and Kadaladi."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-3.5 rounded-2xl bg-white border border-amber-200">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-xs mb-1">
                <Sun className="w-4 h-4 text-amber-600" />
                <span>{isTamil ? "சூரிய ஒளி உலர் கூடம் மானியம்" : "Solar Polyhouse Dryer"}</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                {isTamil ? "மிளகாயின் நிறம் மாறாமல் தரமாக உலர்த்த 50% அரசு மானிய உதவி." : "50% capital subsidy to protect chilli color and aroma during post-harvest drying."}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-amber-200">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-xs mb-1">
                <Droplets className="w-4 h-4 text-teal-600" />
                <span>{isTamil ? "100% சொட்டுநீர் பாசனம்" : "100% Drip Irrigation"}</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                {isTamil ? "சிறு/குறு விவசாயிகளுக்கு மிளகாய் மற்றும் பயிர்களுக்கு 100% முழு மானியம்." : "100% subsidy for small/marginal farmers for water conservation in Ramnad arid soil."}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-amber-200">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-xs mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{isTamil ? "பயிர் காப்பீடு பாதுகாப்பு" : "PMFBY Crop Insurance"}</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                {isTamil ? "பருவமழை பொய்த்தால் ஏக்கருக்கு இழப்பீடு உறுதி செய்யும் காப்பீடு." : "Mandatory risk protection for Ramnad Samba paddy and Mundu chilli farmers."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Verified Agriculture Schemes Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {isTamil ? "வேளாண் நலத்திட்டங்களின் பட்டியல்" : "Verified Agriculture Welfare Schemes"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isTamil ? "விண்ணப்ப வழிமுறைகள் மற்றும் அதிகாரப்பூர்வ இணைப்புகள்" : "Step-by-step guidelines and official application portals"}
            </p>
          </div>
          <span className="text-xs text-slate-500">
            {agriSchemes.length} {isTamil ? "திட்டங்கள்" : "schemes"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agriSchemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>
      </div>

      {/* District Agriculture Contact & Uzhavan App Box */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Wheat className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">
              {isTamil ? "உழவன் செயலி (Uzhavan App) & நேரடி தொடர்பு" : "Uzhavan App & Farmer Support"}
            </h3>
          </div>
          <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
            {isTamil
              ? `விதை, உரம் இருப்பு நிலை, டிராக்டர் வாடகை, மற்றும் வானிலை முன்னறிவிப்புகளை உழவன் செயலியில் பெறலாம். மேலும் விவரங்களுக்கு ${currentDistrict.name_ta} மாவட்ட ஆட்சியர் வளாகத்திலுள்ள வேளாண்மை இணை இயக்குநர் அலுவலகத்தை அணுகவும்.`
              : `Access seed and fertilizer stock, tractor rentals, and crop weather advisories via the Tamil Nadu Uzhavan App or visit the Joint Director of Agriculture in the ${currentDistrict.name_en} Collectorate Complex.`}
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-600 pt-1">
            <div className="flex items-center gap-1 font-semibold">
              <PhoneCall className="w-3.5 h-3.5 text-blue-600" />
              <span>{isNagapattinam ? "04365-252700 / 04365-250100" : "04567-230048"}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {isTamil
                  ? `மாவட்ட ஆட்சியர் வளாகம், ${currentDistrict.name_ta}`
                  : `Collectorate Complex, ${currentDistrict.name_en}`}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="https://play.google.com/store/apps/details?id=com.tnega.uzhavan"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition-colors"
          >
            {isTamil ? "உழவன் செயலி பதிவிறக்கம்" : "Download Uzhavan App"}
          </a>
        </div>
      </div>
    </div>
  );
};
