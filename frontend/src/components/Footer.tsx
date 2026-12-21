import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { ShieldCheck, PhoneCall, ExternalLink, AlertTriangle, FileText } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t, isTamil } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();

  const isNagapattinam = selectedDistrict === 'nagapattinam';

  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Column 1: App Info */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                {isNagapattinam ? 'நாகை' : 'ரா'}
              </div>
              <span className="font-bold text-white text-sm">
                {isNagapattinam
                  ? (isTamil ? "நாகை 360 (Nagai 360)" : "Nagai 360")
                  : t.appName}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              {isTamil
                ? `${currentDistrict.name_ta} மாவட்ட குடிமக்களுக்கான அதிகாரப்பூர்வ சரிபார்க்கப்பட்ட இருமொழி AI அரசு நலத்திட்ட தகவல் தளம்.`
                : `Official verified bilingual AI citizen assistant for residents of ${currentDistrict.name_en} district, Tamil Nadu.`}
            </p>
            <div className="text-xs text-slate-400 space-y-1">
              <div>
                📍 {isNagapattinam
                  ? (isTamil ? "மாவட்ட ஆட்சியர் அலுவலகம், வெளிப்பாளையம், நாகப்பட்டினம் - 611001" : "Collectorate Complex, Velipalayam, Nagapattinam - 611001")
                  : (isTamil ? "மாவட்ட ஆட்சியர் பெருந்திட்ட வளாகம், ராமநாதபுரம் - 623503" : "Collectorate Master Plan Complex, Ramanathapuram - 623503")}
              </div>
              <div>
                📞 {isTamil ? `ஆட்சியர் அலுவலகம்: ${currentDistrict.collectorate_phone}` : `Collectorate Phone: ${currentDistrict.collectorate_phone}`}
              </div>
            </div>
          </div>

          {/* Column 2: Core Sections */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              {isTamil ? "முக்கிய சேவைகள்" : "Core Services"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/schemes" className="hover:text-white transition-colors">
                  {t.navSchemes}
                </Link>
              </li>
              <li>
                <Link to="/chat" className="hover:text-white transition-colors">
                  {t.navAssistant}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  {t.navServices}
                </Link>
              </li>
              <li>
                <Link to="/agriculture" className="hover:text-white transition-colors">
                  {t.navAgriculture}
                </Link>
              </li>
              <li>
                <Link to="/fisheries" className="hover:text-white transition-colors">
                  {t.navFisheries}
                </Link>
              </li>
              <li>
                <Link to="/grievance" className="hover:text-white transition-colors">
                  {t.navGrievance}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Emergency & Grievance Helplines */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              {isTamil ? "அவசர & உதவி எண்கள்" : "Emergency Helplines"}
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="font-semibold text-white">1077</span>
                <span className="text-slate-400">
                  {isTamil ? "மாவட்ட பேரிடர் கட்டுப்பாட்டு மையம் (24x7)" : "District Disaster DEOC"}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="font-semibold text-white">1100</span>
                <span className="text-slate-400">
                  {isTamil ? "முதலமைச்சரின் உதவி மையம் (CM Helpline)" : "CM Grievance Helpline"}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
                <span className="font-semibold text-white">1093</span>
                <span className="text-slate-400">
                  {isTamil ? "கடலோரக் காவல் படை (Marine Police)" : "Coastal Marine Police"}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="font-semibold text-white">112 / 108</span>
                <span className="text-slate-400">
                  {isTamil ? "காவல்துறை / அவசர ஆம்புலன்ஸ்" : "Police & Ambulance"}
                </span>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Portals */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              {isTamil ? "அரசு இணையதளங்கள்" : "Official Portals"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href={currentDistrict.portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>{currentDistrict.portal_url.replace('https://', '').replace('/', '')}</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.tnesevai.tn.gov.in/citizen/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>tnesevai.tn.gov.in</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.tnega.tn.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>tnega.tn.gov.in</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.fisheries.tn.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>fisheries.tn.gov.in</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.myscheme.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>myscheme.gov.in</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Notice */}
        <div className="my-6 p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-white block mb-0.5">
              {isTamil ? "அரசு மறுப்புரை & சட்ட அறிவிப்பு (Statutory Disclaimer):" : "Statutory Government Disclaimer:"}
            </span>
            <p className="text-[11px] leading-relaxed text-slate-400">
              {t.disclaimerText}
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
          <p>© {new Date().getFullYear()} {isNagapattinam ? "Nagai 360 (நாகை 360)" : "Mugavai 360 (முகவை 360)"}. All rights reserved.</p>
          <p>
            {isTamil
              ? `${currentDistrict.name_ta} மாவட்ட குடிமக்கள் நலனுக்காக உருவாக்கப்பட்ட பொதுச்சேவை தளம்`
              : `Citizen welfare public utility for ${currentDistrict.name_en} District, Tamil Nadu.`}
          </p>
        </div>
      </div>
    </footer>
  );
};
