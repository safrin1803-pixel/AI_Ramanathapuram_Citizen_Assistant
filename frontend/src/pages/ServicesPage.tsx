import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { api } from '../services/api';
import { GovernmentServiceItem, DepartmentItem, ServiceDocumentItem, ServiceStepItem } from '../types';
import { InteractiveDistrictMap } from '../components/InteractiveDistrictMap';
import { DocumentChecklist } from '../components/DocumentChecklist';
import {
  Building2,
  Landmark,
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  Search,
  FileText,
  Navigation,
  CheckCircle2,
  Map,
  X,
  FileCheck,
  HelpCircle,
  ArrowRight
} from 'lucide-react';

export const ServicesPage: React.FC = () => {
  const { t, isTamil } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();

  const [activeTab, setActiveTab] = useState<'services' | 'offices'>('services');
  const [services, setServices] = useState<GovernmentServiceItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // Selected service for detailed 10-point guide modal
  const [selectedService, setSelectedService] = useState<GovernmentServiceItem | null>(null);

  useEffect(() => {
    loadData();
  }, [searchQuery, activeTab, selectedDistrict]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'services') {
        const data = await api.getServices(undefined, searchQuery);
        setServices(data);
      } else {
        const data = await api.getDepartments();
        setDepartments(data);
      }
    } catch (e) {
      console.error('Error loading services/departments', e);
    } finally {
      setLoading(false);
    }
  };

  // Helper to parse JSON safely
  const parseJsonArray = <T,>(jsonStr?: string): T[] => {
    if (!jsonStr) return [];
    try {
      return JSON.parse(jsonStr) as T[];
    } catch {
      return [];
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 mb-2">
              <Landmark className="w-4 h-4 text-blue-600" />
              <span>
                {isTamil
                  ? `${currentDistrict.name_ta} அரசு இ-சேவை & அலுவலக வழிகாட்டி`
                  : `${currentDistrict.name_en} Citizen Services & Office Directory`}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t.navServices}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              {isTamil
                ? `வருவாய்த்துறை சான்றிதழ்கள் (சாதி, வருமானம், இருப்பிடம்), அதிகாரப்பூர்வ கட்டணங்கள் (₹60), ஆவண சரிபார்ப்பு மற்றும் ${departments.length || 'அரசு'} அலுவலகங்களின் நேரடி ஊடாடும் வரைபடம்.`
                : `Verified processing durations, required records checklist for revenue certificates, and real interactive OpenStreetMap directory for ${currentDistrict.name_en} district.`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              ✓ {isTamil ? "சரிபார்க்கப்பட்டது: 2026-10-23" : "Verified: 2026-10-23"}
            </span>
          </div>
        </div>

        {/* Tab Toggle: Services vs Office Finder */}
        <div className="flex gap-2 p-1.5 bg-slate-200/70 rounded-2xl max-w-md">
          <button
            onClick={() => setActiveTab('services')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'services'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{isTamil ? 'இ-சேவை சான்றிதழ்கள்' : 'e-Sevai Certificates'}</span>
          </button>
          <button
            onClick={() => setActiveTab('offices')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'offices'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>{isTamil ? 'நேரடி வரைபடம் & அலுவலகங்கள்' : 'Interactive Map & Offices'}</span>
          </button>
        </div>

        {/* Search Bar (Services Tab) */}
        {activeTab === 'services' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isTamil
                  ? 'சான்றிதழ் பெயர் அல்லது சேவையை தேடுங்கள் (எ.கா: சாதி, வருமானம், இருப்பிடம், ரேஷன்)...'
                  : 'Search certificate or service (e.g., Community, Income, Nativity, Ration, Patta)...'
              }
              className="w-full text-xs border-none bg-transparent focus:outline-none"
            />
          </div>
        )}

        {/* Tab 1: e-Sevai & Revenue Certificates Cards */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((srv) => {
              const reqDocs = parseJsonArray<string>(srv.required_documents_json);
              const mDocs = parseJsonArray<ServiceDocumentItem>(srv.mandatory_documents_json);

              return (
                <div
                  key={srv.id}
                  className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4 hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {srv.service_code}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {isTamil
                          ? `அரசு கட்டணம்: ₹${srv.official_fee_inr}`
                          : `Govt Fee: ₹${srv.official_fee_inr}`}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm leading-snug">
                      {isTamil ? srv.title_ta : srv.title_en}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {isTamil ? srv.description_ta : srv.description_en}
                    </p>

                    {/* Timeline & Validity */}
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>
                          {isTamil
                            ? `வழங்கும் காலம்: ${srv.processing_time_days} வேலை நாட்கள்`
                            : `Processing Duration: ${srv.processing_time_days} working days`}
                        </span>
                      </div>
                      {srv.validity_period && (
                        <div className="text-[11px] text-slate-500 pl-5">
                          {isTamil ? 'செல்லுபடியாகும் காலம்:' : 'Validity:'} {srv.validity_period}
                        </div>
                      )}
                    </div>

                    {/* Documents Peek */}
                    {reqDocs.length > 0 && (
                      <div className="pt-1">
                        <span className="text-[11px] font-bold text-slate-700 block mb-1">
                          {isTamil ? 'முக்கிய ஆவணங்கள்:' : 'Key Documents:'}
                        </span>
                        <ul className="text-[11px] text-slate-600 space-y-1 list-disc pl-4">
                          {reqDocs.slice(0, 3).map((d, idx) => (
                            <li key={idx}>{d}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Actions: View 10-Point Guide & Apply */}
                  <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                    <button
                      onClick={() => setSelectedService(srv)}
                      className="w-full py-2.5 px-4 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-blue-200"
                    >
                      <FileCheck className="w-4 h-4 text-blue-600" />
                      <span>
                        {isTamil
                          ? 'முழு வழிகாட்டி & ஆவண சரிபார்ப்பு'
                          : 'Full Guide & Documents Checklist'}
                      </span>
                    </button>

                    {srv.online_portal_url && (
                      <a
                        href={srv.online_portal_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all text-center"
                      >
                        <span>
                          {isTamil ? 'இ-சேவை தளத்தில் விண்ணப்பிக்க' : 'Apply on Official Portal'}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Real Interactive OpenStreetMap District Map */}
        {activeTab === 'offices' && (
          <InteractiveDistrictMap offices={departments} />
        )}
      </div>

      {/* 10-Point Structured Service Guide Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-5 sm:p-8 space-y-6 animate-scale-up">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {selectedService.service_code}
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {isTamil ? selectedService.title_ta : selectedService.title_en}
                </h3>
                <p className="text-xs text-slate-500">
                  {isTamil ? "10-அம்ச அதிகாரப்பூர்வ வழிகாட்டுதல்" : "Official 10-Point Actionable Service Guide"}
                </p>
              </div>

              <button
                onClick={() => setSelectedService(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 1. Purpose */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {isTamil ? "1. சான்றிதழின் முக்கிய பயன் (Purpose & Use)" : "1. Purpose and Intended Use"}
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                {(isTamil ? selectedService.purpose_ta : selectedService.purpose_en) ||
                  (isTamil ? selectedService.description_ta : selectedService.description_en)}
              </p>
            </div>

            {/* 2 & 3. Online Availability & Official Portal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <span className="text-[11px] font-bold text-emerald-800 block">
                  {isTamil ? "2. இணையவழி விண்ணப்ப வசதி" : "2. Online Availability"}
                </span>
                <span className="text-xs font-semibold text-emerald-900">
                  {selectedService.is_online_available
                    ? (isTamil ? "✓ ஆம், 24x7 ஆன்லைனில் விண்ணப்பிக்கலாம்" : "✓ Yes, Available 24x7 online")
                    : (isTamil ? "நேரடி விண்ணப்பம் மட்டுமே" : "Physical submission only")}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
                <span className="text-[11px] font-bold text-blue-800 block">
                  {isTamil ? "3. அதிகாரப்பூர்வ விண்ணப்ப தளம்" : "3. Official Portal"}
                </span>
                <a
                  href={selectedService.online_portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1 truncate"
                >
                  <span className="truncate">{selectedService.online_portal_url}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>

            {/* 4. Step-by-Step Instructions */}
            {selectedService.online_steps_json && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {isTamil ? "4. விண்ணப்பிக்கும் முறை - படி-படியாக" : "4. Step-by-Step Instructions"}
                </h4>
                <div className="space-y-2">
                  {parseJsonArray<ServiceStepItem>(selectedService.online_steps_json).map((st) => (
                    <div key={st.step_number} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-blue-700 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {st.step_number}
                      </span>
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm">
                          {isTamil ? st.title_ta : st.title_en}
                        </span>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {isTamil ? st.desc_ta : st.desc_en}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Interactive Documents Checklist Component */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {isTamil ? "5. தேவையான ஆவணங்கள் சரிபார்ப்பு" : "5. Interactive Documents Checklist"}
              </h4>
              <DocumentChecklist
                serviceTitle={(isTamil ? selectedService.title_ta : selectedService.title_en) || 'Service Checklist'}
                mandatoryDocuments={parseJsonArray<ServiceDocumentItem>(selectedService.mandatory_documents_json)}
                conditionalDocuments={parseJsonArray<ServiceDocumentItem>(selectedService.conditional_documents_json)}
              />
            </div>

            {/* 6 & 7. Fees, Processing Time & Physical Procedure */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[11px] font-bold text-slate-600 block">
                  {isTamil ? "6. அரசு கட்டணம் & காலம்" : "6. Verified Fee & Duration"}
                </span>
                <div className="text-xs font-bold text-slate-900">
                  {isTamil ? `கட்டணம்: ₹${selectedService.official_fee_inr}` : `Fee: ₹${selectedService.official_fee_inr}`}
                </div>
                <div className="text-xs text-slate-600">
                  {isTamil ? `காலம்: ${selectedService.processing_time_days} வேலை நாட்கள்` : `Duration: ${selectedService.processing_time_days} days`}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[11px] font-bold text-slate-600 block">
                  {isTamil ? "7. நேரடி விண்ணப்ப முறை" : "7. Physical Application"}
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {(isTamil ? selectedService.physical_application_ta : selectedService.physical_application_en) || selectedService.offline_office_type}
                </p>
              </div>
            </div>

            {/* 8 & 9. Service Centres & Helplines */}
            <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-blue-950">
                  {isTamil ? "8. அருகிலுள்ள சேவை மையம் (9 தாலுகாக்கள்)" : "8. Nearest Ramanathapuram Service Centres"}
                </span>
                <button
                  onClick={() => {
                    setSelectedService(null);
                    setActiveTab('offices');
                  }}
                  className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>{isTamil ? "வரைபடத்தில் காண்க" : "View on Interactive Map"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-slate-600 leading-relaxed">
                {isTamil
                  ? "ராமநாதபுரம், ராமேஸ்வரம், பரமக்குடி, முதுகுளத்தூர், கமுதி, கடலாடி, திருவாடானை, கீழக்கரை, ஆர்.எஸ்.மங்கலம் ஆகிய அனைத்து தாலுகா அலுவலகங்களிலும் அரசு இ-சேவை மையங்கள் செயல்படுகின்றன."
                  : "All 9 Ramanathapuram Taluk Offices host Arasu e-Sevai citizen facilitation counters."}
              </p>
              <div className="pt-2 border-t border-blue-100 flex flex-wrap items-center gap-3 font-semibold text-slate-700">
                <span>📞 {selectedService.helpline_numbers || "1800-425-1333 / 1100 / 04567-230056"}</span>
              </div>
            </div>

            {/* 10. Immediate Next Step */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
              <span className="text-xs font-bold text-emerald-900 block">
                {isTamil ? "10. அடுத்த உடனடி நடவடிக்கை (Immediate Action Step)" : "10. Immediate Next Step"}
              </span>
              <p className="text-xs text-emerald-800 leading-relaxed font-medium">
                {(isTamil ? selectedService.troubleshooting_next_step_ta : selectedService.troubleshooting_next_step_en) ||
                  (isTamil ? "ஆவணங்களை தயார் செய்து இ-சேவை தளத்தில் உடனடியாக விண்ணப்பிக்கலாம்." : "Prepare your documents and start your application on the official portal.")}
              </p>
            </div>

            {/* Modal Bottom CTA */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedService(null)}
                className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
              >
                {isTamil ? "மூடுக" : "Close"}
              </button>
              {selectedService.online_portal_url && (
                <a
                  href={selectedService.online_portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <span>{isTamil ? "இ-சேவை தளத்திற்குச் செல்க" : "Proceed to Official Portal"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
