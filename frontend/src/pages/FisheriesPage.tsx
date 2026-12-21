import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { api } from '../services/api';
import { Scheme } from '../types';
import { SchemeCard } from '../components/SchemeCard';
import {
  Fish,
  Anchor,
  ShieldAlert,
  Fuel,
  Compass,
  LifeBuoy,
  PhoneCall,
  ExternalLink,
  MapPin,
  Sparkles,
  ShieldCheck,
  IndianRupee,
  AlertTriangle
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const FisheriesPage: React.FC = () => {
  const { t, isTamil } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();
  const [fishSchemes, setFishSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadFisheriesSchemes();
  }, [selectedDistrict]);

  const loadFisheriesSchemes = async () => {
    setLoading(true);
    try {
      const data = await api.getSchemes({ category: 'fisheries' });
      setFishSchemes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const isNagapattinam = selectedDistrict === 'nagapattinam';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Fisheries Hero Banner */}
      <div className="relative rounded-3xl bg-gradient-to-br from-cyan-950 via-blue-950 to-slate-900 text-white p-8 sm:p-12 overflow-hidden shadow-xl border border-cyan-800/40">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xs font-semibold mb-4">
            <Anchor className="w-4 h-4 text-cyan-400" />
            <span>
              {isTamil
                ? `மீன்வளம் & மீனவர் நலத்துறை • ${currentDistrict.name_ta}`
                : `Department of Fisheries & Fishermen Welfare • ${currentDistrict.name_en}`}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {t.fishTitle}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-cyan-100 leading-relaxed">
            {t.fishSubtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="https://www.fisheries.tn.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs sm:text-sm shadow-sm transition-colors"
            >
              <span>{isTamil ? "மீன்வளத்துறை அதிகாரப்பூர்வ போர்டல்" : "TN Fisheries Official Portal"}</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <Link
              to="/chat"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-xs border border-white/20 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{isTamil ? "மீனவர் உதவிகள் குறித்து AI-யிடம் கேட்க" : "Ask Marine AI Assistant"}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Coastal Security Emergency 1093 Box */}
      <div className="bg-gradient-to-r from-blue-900 to-cyan-900 text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col md:flex-row items-center justify-between gap-6 border border-cyan-700">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-400 animate-ping" />
            <span className="px-2.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider">
              24x7 Marine Distress Hotline
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            {isTamil ? "கடலோரப் பாதுகாப்பு குழுமம் அவசர எண்: 1093" : "Coastal Security Police Emergency Helpline: 1093"}
          </h2>
          <p className="text-xs sm:text-sm text-cyan-100 max-w-2xl leading-relaxed">
            {isTamil
              ? `${currentDistrict.name_ta} கடல் பகுதியில் மீன்பிடிக்கும் போது படகு பழுது, ஆழ்கடல் அவசரம் அல்லது புயல் இடர்களின் போது கட்டணமில்லா எண் 1093 அல்லது VHF அலைவரிசை 16-ல் தொடர்பு கொள்ளவும்.`
              : `For search & rescue, boat engine failure, or marine distress in the coastal waters of ${currentDistrict.name_en}, dial toll-free 1093 or hail Marine Police over VHF Marine Channel 16.`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <a
            href="tel:1093"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-md transition-colors"
          >
            <PhoneCall className="w-4 h-4" />
            <span>{isTamil ? "1093 அழைக்கவும்" : "Call 1093 Toll-Free"}</span>
          </a>
        </div>
      </div>

      {/* 3 Key Fisherman Welfare Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Pillar 1: Fishing Ban Period Relief */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold mb-4">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              {isTamil ? "மீன்பிடி தடைக்கால நிவாரணம் ₹8,000" : "Fishing Ban Period Relief ₹8,000"}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {isTamil
                ? "கிழக்கு கடற்கரையில் ஏப்ரல் 15 முதல் ஜூன் 14 வரை (61 நாட்கள்) அமலில் உள்ள மீன்பிடி தடைக்காலத்தில், வாழ்வாதார உதவியாக பதிவு பெற்ற கடல் மீனவர் குடும்பங்களுக்கு ₹8,000 வங்கிக் கணக்கில் நேரடியாக வழங்கப்படுகிறது."
                : "During the mandatory 61-day annual marine fishing ban (April 15 to June 14) on the East Coast, ₹8,000 is directly credited to registered marine fishers' bank accounts."}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">{isTamil ? "உதவி தொகை:" : "Amount:"}</span>
            <span className="font-bold text-emerald-700">₹8,000 / {isTamil ? "ஆண்டுதோறும்" : "Year"}</span>
          </div>
        </div>

        {/* Pillar 2: Lean Period Relief / Salt Pan Relief */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold mb-4">
              <IndianRupee className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              {isNagapattinam
                ? (isTamil ? "வேதாரண்யம் உப்பள நலம் ₹5,000" : "Vedaranyam Salt Pan Relief ₹5,000")
                : (isTamil ? "மீனவர் சேமிப்பு மற்றும் நிவாரணம் ₹6,000" : "Special Lean Period Relief ₹6,000")}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {isNagapattinam
                ? (isTamil
                    ? "வடகிழக்கு பருவமழை காலத்தில் வேதாரண்யம் உப்பு உற்பத்தி நிறுத்தப்படுவதால் பதிவு பெற்ற உப்பளத் தொழிலாளர்களுக்கு ₹5,000 நேரடி பண நிவாரணம்."
                    : "One-time ₹5,000 cash relief during the monsoon production shutdown for registered salt pan workers across Vedaranyam and Agasthiyampalli.")
                : (isTamil
                    ? "மீன்பிடி குறைந்த பருவத்தில் (Lean Period) மீனவர்களுக்கு உதவ, மீனவர் பங்களிப்பு ₹1,500 மற்றும் அரசுகளின் பங்களிப்பு ₹4,500 சேர்த்து மொத்தம் ₹6,000 வழங்கப்படுகிறது."
                    : "A joint savings cum relief scheme for lean monsoon fishing months: ₹1,500 fisher contribution + ₹4,500 govt contribution, disbursed as ₹6,000.")}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">{isTamil ? "உதவி தொகை:" : "Amount:"}</span>
            <span className="font-bold text-emerald-700">
              {isNagapattinam ? "₹5,000 / பருவகாலம்" : "₹6,000 / ஆண்டுதோறும்"}
            </span>
          </div>
        </div>

        {/* Pillar 3: Subsidized Diesel / Deep Sea Long-Liner */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold mb-4">
              <Fuel className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              {isNagapattinam
                ? (isTamil ? "ஆழ்கடல் படகு மாற்று மானியம் ₹30 லட்சம்" : "Deep-Sea Tuna Longliner Subsidy")
                : (isTamil ? "விற்பனை வரி விலக்கு பெற்ற மானிய டீசல்" : "Subsidized High-Speed Diesel (HSD)")}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {isNagapattinam
                ? (isTamil
                    ? "இழுவை விசைப்படகுகளை ஆழ்கடல் சூரை மீன்பிடி படகுகளாக மாற்றியமைக்க 50% மானியம் (அதிகபட்சம் ₹30 லட்சம் வரை) வழங்கப்படுகிறது."
                    : "50% capital subsidy (up to ₹30 Lakhs) for mechanized fishing boat owners to convert to eco-friendly deep-sea Tuna longliners and gill-netters.")
                : (isTamil
                    ? "விசைப்படகுகளுக்கு ஆண்டுக்கு 18,000 லிட்டர் வரையிலும், மோட்டார் பொருத்தப்பட்ட நாட்டுப் படகுகளுக்கு 4,000 லிட்டர் வரையிலும் விற்பனை வரி விலக்குடன் மானிய டீசல் வழங்கப்படுகிறது."
                    : "Full sales tax exemption on high-speed diesel: up to 18,000 liters/year for mechanized boats and up to 4,000 liters/year for motorized craft.")}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">{isTamil ? "அனுமதி / மானியம்:" : "Limit / Subsidy:"}</span>
            <span className="font-bold text-cyan-800">
              {isNagapattinam ? "50% (₹30 Lakh max)" : "18,000 L / 4,000 L"}
            </span>
          </div>
        </div>
      </div>

      {/* Verified Fisheries Schemes Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {isTamil ? "மீன்வள நலத்திட்டங்களின் பட்டியல்" : "Verified Fisheries Welfare Schemes"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isTamil
                ? `${currentDistrict.name_ta} மாவட்ட மீனவர் நலவாரிய திட்டங்கள்`
                : `Official ${currentDistrict.name_en} Marine & Inland Fisheries schemes`}
            </p>
          </div>
          <span className="text-xs text-slate-500">
            {fishSchemes.length} {isTamil ? "திட்டங்கள்" : "schemes"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {fishSchemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>
      </div>

      {/* District Fisheries Offices */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            {isTamil
              ? `${currentDistrict.name_ta} மாவட்ட மீன்வளத்துறை உதவி இயக்குநர் அலுவலகங்கள்`
              : `${currentDistrict.name_en} Assistant Director of Fisheries Offices`}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTamil ? "விண்ணப்பப் பதிவு மற்றும் சான்றொப்பம் பெற நேரடியாக தொடர்பு கொள்ளவும்" : "Contact your local coastal AD office for vessel registration and biometric cards"}
          </p>
        </div>

        {isNagapattinam ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-slate-900 block text-sm">
                {isTamil ? "நாகப்பட்டினம் மீன்வள இணை இயக்குநர்" : "Joint Director of Fisheries (Nagapattinam)"}
              </span>
              <p className="text-slate-600">
                {isTamil ? "மீன்பிடி துறைமுக வளாகம், நாகப்பட்டினம் - 611001" : "Fishing Harbour Complex, Nagapattinam - 611001"}
              </p>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-mono font-semibold text-blue-700">
                <PhoneCall className="w-3.5 h-3.5" />
                <a href="tel:04365250130" className="hover:underline">04365-250130</a>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-slate-900 block text-sm">
                {isTamil ? "கடலோர காவல் நிலையம் (கீச்சாங்குப்பம்)" : "Coastal Marine Police Station (Keechankuppam)"}
              </span>
              <p className="text-slate-600">
                {isTamil ? "கீச்சாங்குப்பம் துறைமுக சாலை, நாகப்பட்டினம் - 611001" : "Keechankuppam Harbour Road, Nagapattinam - 611001"}
              </p>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-mono font-semibold text-blue-700">
                <PhoneCall className="w-3.5 h-3.5" />
                <a href="tel:04365247100" className="hover:underline">04365-247100 / 1093</a>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-slate-900 block text-sm">
                {isTamil ? "வேதாரண்யம் உப்பள & கடலோர நலப் பிரிவு" : "Vedaranyam Salt Pan & Coastal Welfare"}
              </span>
              <p className="text-slate-600">
                {isTamil ? "வட்டாட்சியர் அலுவலக வளாகம், வேதாரண்யம் - 614810" : "Taluk Office Complex, Vedaranyam - 614810"}
              </p>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-mono font-semibold text-blue-700">
                <PhoneCall className="w-3.5 h-3.5" />
                <a href="tel:04369250225" className="hover:underline">04369-250225</a>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-slate-900 block text-sm">
                {isTamil ? "ராமேஸ்வரம் மீன்வள உதவி இயக்குநர்" : "AD Fisheries (Rameswaram)"}
              </span>
              <p className="text-slate-600">
                {isTamil ? "மீன்பிடி துறைமுக வளாகம், ராமேஸ்வரம் - 623526" : "Fishing Harbour Complex, Rameswaram - 623526"}
              </p>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-mono font-semibold text-blue-700">
                <PhoneCall className="w-3.5 h-3.5" />
                <a href="tel:04573221250" className="hover:underline">04573-221250</a>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-slate-900 block text-sm">
                {isTamil ? "மண்டபம் மீன்வள உதவி இயக்குநர்" : "AD Fisheries (Mandapam)"}
              </span>
              <p className="text-slate-600">
                {isTamil ? "மரைன் பாலம் சாலை, மண்டபம் - 623518" : "Marine Bridge Road, Mandapam - 623518"}
              </p>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-mono font-semibold text-blue-700">
                <PhoneCall className="w-3.5 h-3.5" />
                <a href="tel:04573241235" className="hover:underline">04573-241235</a>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-slate-900 block text-sm">
                {isTamil ? "ராமநாதபுரம் தெற்கு (கீழக்கரை/ஏர்வாடி)" : "AD Fisheries (Ramanathapuram South)"}
              </span>
              <p className="text-slate-600">
                {isTamil ? "மாவட்ட ஆட்சியர் வளாகம், ராமநாதபுரம் - 623503" : "Collectorate Complex, Ramanathapuram - 623503"}
              </p>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-mono font-semibold text-blue-700">
                <PhoneCall className="w-3.5 h-3.5" />
                <a href="tel:04567230054" className="hover:underline">04567-230054</a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
