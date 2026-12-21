import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { api } from '../services/api';
import { GrievanceItem } from '../types';
import {
  PhoneCall,
  Calendar,
  FileText,
  Clock,
  ExternalLink,
  ShieldCheck,
  Building,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Landmark,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const GrievancePage: React.FC = () => {
  const { t, isTamil } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();
  const [routes, setRoutes] = useState<GrievanceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadGrievanceRoutes();
  }, [selectedDistrict]);

  const loadGrievanceRoutes = async () => {
    setLoading(true);
    try {
      const data = await api.getGrievanceRoutes();
      setRoutes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const isNagapattinam = selectedDistrict === 'nagapattinam';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Grievance Hero Banner */}
      <div className="relative rounded-3xl bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-white p-8 sm:p-12 overflow-hidden shadow-xl border border-blue-900/40">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-semibold mb-4">
            <PhoneCall className="w-4 h-4 text-blue-400" />
            <span>{isTamil ? "முதல்வரின் முகவரி & மக்கள் குறைதீர்ப்பு" : "Chief Minister Helpline & Grievance Redressal"}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {t.grievanceTitle}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-blue-100 leading-relaxed">
            {t.grievanceSubtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="tel:1100"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{isTamil ? "1100 அழைக்கவும் (கட்டணமில்லா சேவை)" : "Call 1100 (Toll-Free)"}</span>
            </a>

            <a
              href="https://cmhelpline.tnega.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-xs border border-white/20 transition-colors"
            >
              <span>{isTamil ? "ஆன்லைன் மனு பதிவு போர்டல்" : "File Petition Online"}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* 2 Primary Grievance Channels: 1100 vs Collector Monday */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Channel 1: CM Helpline 1100 */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-blue-50 text-blue-700 border border-blue-100">
                24x7 Toll-Free
              </span>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                {isTamil ? "30 நாட்களில் தீர்வு" : "30-Day Timebound"}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {isTamil ? "முதல்வரின் முகவரி (CM Helpline 1100)" : "Mudhalvarin Mugavari (CM Helpline 1100)"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                {isTamil
                  ? "தமிழ்நாடு அரசின் அனைத்துத் துறை குறைகளையும் ஒரே இடத்தில் தெரிவிக்கலாம். 1100 எண்ணுக்கு அழைத்து அல்லது இணையதளம் வழியாக மனு பதிவு செய்யலாம். உங்கள் மனுவிற்கு தனித்துவமான மனு எண் (Petition ID) SMS மூலம் அனுப்பப்படும். துறை அதிகாரியால் 30 நாட்களுக்குள் ஆய்வு செய்யப்பட்டு முடிவு தெரிவிக்கப்படும்."
                  : "A unified grievance redressal platform for all Tamil Nadu state departments. Citizens can dial 1100 toll-free or register online. Receive an instant tracking SMS and timebound resolution within 30 statutory days."}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">{isTamil ? "அழைப்பு கட்டணம்:" : "Call Charges:"}</span>
                <span className="font-bold text-emerald-700">{isTamil ? "முற்றிலும் இலவசம்" : "100% Toll-Free"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">{isTamil ? "கண்காணிப்பு வழிமுறை:" : "Tracking:"}</span>
                <span className="font-semibold text-slate-800">SMS / WhatsApp / Web Portal</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <a
              href="tel:1100"
              className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>1100</span>
            </a>
            <a
              href="https://cmhelpline.tnega.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-blue-700"
            >
              <span>{isTamil ? "மனு நிலையை அறிய" : "Track Petition"}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Channel 2: Collectorate Monday Grievance Day */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-50 text-amber-800 border border-amber-100">
                {isTamil ? "நேரடி மக்கள் குறைதீர்ப்பு" : "In-Person Collector Hearing"}
              </span>
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-500" />
                <span>{isTamil ? "ஒவ்வொரு திங்கட்கிழமை" : "Every Monday"}</span>
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {isTamil ? "மாவட்ட ஆட்சியர் மக்கள் குறைதீர்க்கும் நாள்" : "District Collector Grievance Day"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                {isNagapattinam
                  ? (isTamil
                      ? "நாகப்பட்டினம் மாவட்ட ஆட்சியர் வளாகத்தில் (வெளிப்பாளையம்) ஒவ்வொரு திங்கட்கிழமையும் காலை 10:00 மணிக்கு மாவட்ட ஆட்சியர், மாவட்ட வருவாய் அலுவலர் மற்றும் அனைத்து துறை அதிகாரிகள் முன்னிலையில் நேரடியாக மனு அளிக்கலாம். முதியோர், மாற்றுத்திறனாளிகளுக்கு தனி சிறப்பு வரிசை வசதி உண்டு."
                      : "Held every Monday at 10:00 AM at the District Collectorate Complex in Velipalayam, Nagapattinam. Citizens can personally hand over petitions to the District Collector and departmental heads. Priority seating and ramp access for elders and differently-abled persons.")
                  : (isTamil
                      ? "ராமநாதபுரம் மாவட்ட ஆட்சியர் வளாகத்தில் ஒவ்வொரு திங்கட்கிழமையும் காலை 10:00 மணிக்கு மாவட்ட ஆட்சியர், மாவட்ட வருவாய் அலுவலர் மற்றும் அனைத்து துறை அதிகாரிகள் முன்னிலையில் நேரடியாக மனு அளிக்கலாம். முதியோர், மாற்றுத்திறனாளிகளுக்கு தனி சிறப்பு வரிசை வசதி உண்டு."
                      : "Held every Monday at 10:00 AM at the District Collectorate Complex in Ramanathapuram. Citizens can personally hand over petitions to the District Collector and departmental heads. Priority seating and ramp access for elders and differently-abled persons.")}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">{isTamil ? "நேரம் & நாள்:" : "Schedule:"}</span>
                <span className="font-bold text-slate-800">{isTamil ? "திங்கள் காலை 10:00 மணி முதல்" : "Mondays from 10:00 AM"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">{isTamil ? "இடம்:" : "Venue:"}</span>
                <span className="font-semibold text-slate-800">
                  {isNagapattinam
                    ? (isTamil ? "மாவட்ட ஆட்சியர் அலுவலகம், வெளிப்பாளையம், நாகப்பட்டினம்" : "Collectorate Auditorium, Velipalayam, Nagapattinam")
                    : (isTamil ? "மாவட்ட ஆட்சியர் அலுவலகம், ராமநாதபுரம்" : "Collectorate Auditorium, Ramnad")}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              {isTamil ? "ஆதார் அட்டை நகல் இணைக்க வேண்டும்" : "Attach Aadhaar copy"}
            </span>
            <Link
              to="/services"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
            >
              <span>{isTamil ? "ஆட்சியர் அலுவலக வரைபடம் →" : "Collectorate Map →"}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Guide to Writing an Effective Grievance Petition */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {isTamil ? "மனு எழுதும்போது கவனிக்க வேண்டிய முக்கிய குறிப்புகள்" : "Checklist for Drafting an Effective Petition"}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTamil ? "மனு விரைவாக பரிசீலிக்கப்பட கீழே உள்ள வழிமுறைகளை பின்பற்றவும்" : "Follow these instructions to avoid delays in departmental review"}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">1</span>
            <h4 className="font-bold text-slate-900">{isTamil ? "அனுப்புநர் & முகவரி" : "Applicant Contact Info"}</h4>
            <p className="text-slate-600">
              {isTamil ? "உங்கள் முழு பெயர், தாலுகா, கிராமம், மற்றும் சரியான செல்போன் எண்ணை தெளிவாக குறிப்பிடவும்." : "Mention full name, taluk, village name, and active mobile number for SMS tracking."}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">2</span>
            <h4 className="font-bold text-slate-900">{isTamil ? "சுருக்கமான பொருள்" : "Clear Subject Line"}</h4>
            <p className="text-slate-600">
              {isTamil ? "மனுவின் நோக்கம் (எ.கா. முதியோர் ஓய்வூதியம் பெறுதல், பட்டா பெயர் மாற்றம்) ஒரே வரியில் இருக்க வேண்டும்." : "Explicitly state the exact request (e.g. OAP pension approval, Patta transfer, road repair)."}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">3</span>
            <h4 className="font-bold text-slate-900">{isTamil ? "ஆவண நகல்கள்" : "Attach Copies"}</h4>
            <p className="text-slate-600">
              {isTamil ? "ஆதார் அட்டை, ரேஷன் கார்டு மற்றும் முந்தைய மனுக்களின் ஒப்புகைச் சீட்டு நகல்களை இணைக்கவும்." : "Attach xerox copies of Aadhaar card, Smart Ration card, and any previous petition receipts."}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">4</span>
            <h4 className="font-bold text-slate-900">{isTamil ? "ஒப்புகைச் சீட்டு" : "Receipt Collection"}</h4>
            <p className="text-slate-600">
              {isTamil ? "மனு அளித்தவுடன் கணினி பதிவு செய்யப்பட்ட ஒப்புகை எண் (Acknowledgement Slip) பெறுவதை உறுதி செய்யவும்." : "Always collect the computerized petition acknowledgement slip with reference barcode."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
