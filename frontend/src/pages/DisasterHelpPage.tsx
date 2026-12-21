import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { api } from '../services/api';
import { DisasterAlertItem, EmergencyContactItem, SafeShelterItem } from '../types';
import { DisasterSafeNavigationMap } from '../components/DisasterSafeNavigationMap';
import { LocationPermissionModal } from '../components/LocationPermissionModal';
import {
  AlertTriangle,
  PhoneCall,
  ShieldAlert,
  Clock,
  ExternalLink,
  MapPin,
  LifeBuoy,
  ShieldCheck,
  Info,
  Navigation,
  Compass,
  Zap,
  Users,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Send
} from 'lucide-react';

export const DisasterHelpPage: React.FC = () => {
  const { t, isTamil } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();
  const [searchParams] = useSearchParams();

  const [alerts, setAlerts] = useState<DisasterAlertItem[]>([]);
  const [shelters, setShelters] = useState<SafeShelterItem[]>([]);
  const [contacts, setContacts] = useState<EmergencyContactItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedAlert, setSelectedAlert] = useState<DisasterAlertItem | null>(null);
  const [selectedShelter, setSelectedShelter] = useState<SafeShelterItem | null>(null);
  const [selectedTaluk, setSelectedTaluk] = useState<string>('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [isSimulating, setIsSimulating] = useState(false);
  const [demoBanner, setDemoBanner] = useState<string | null>(null);

  // Dynamic Taluks List based on currently active District
  const districtTaluks = [
    { en: "All Taluks", ta: "அனைத்து தாலுகாக்கள்", value: "" },
    ...currentDistrict.taluks.map((t) => ({ en: t.en, ta: t.ta, value: t.key }))
  ];

  // Check URL query param for alert_id (e.g. from push notification click)
  const initialAlertId = searchParams.get('alert_id');

  useEffect(() => {
    setSelectedTaluk('');
    setSelectedAlert(null);
    setSelectedShelter(null);
    setDemoBanner(null);
    loadDisasterData();
  }, [selectedDistrict]);

  useEffect(() => {
    loadDisasterData();
  }, [selectedTaluk, userLocation]);

  const loadDisasterData = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (selectedTaluk) params.taluk = selectedTaluk;
      if (userLocation) {
        params.lat = userLocation.lat;
        params.lng = userLocation.lng;
      }

      const [alertsData, sheltersData, contactsData] = await Promise.all([
        api.getDisasterAlerts(params),
        api.getSafeShelters(params),
        api.getEmergencyContacts()
      ]);

      setAlerts(alertsData);
      setShelters(sheltersData);
      setContacts(contactsData);

      // Select initial alert if deep-linked or default to first
      if (initialAlertId) {
        const found = alertsData.find((a: any) => a.id === initialAlertId);
        if (found) {
          setSelectedAlert(found);
          const targetShelter = sheltersData[0];
          if (targetShelter) setSelectedShelter(targetShelter);
        }
      } else if (alertsData.length > 0 && !selectedAlert) {
        setSelectedAlert(alertsData[0]);
      }

      if (sheltersData.length > 0 && !selectedShelter) {
        setSelectedShelter(sheltersData[0]);
      }
    } catch (e) {
      console.error("Disaster data load error", e);
    } finally {
      setLoading(false);
    }
  };

  const handleGrantLocationPermission = () => {
    if (!navigator.geolocation) {
      setLocationError(isTamil ? "உங்கள் சாதனத்தில் GPS இயங்கவில்லை" : "Geolocation not supported");
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      },
      (err) => {
        setIsLocating(false);
        console.warn("Location error:", err);
        setLocationError(
          isTamil
            ? "இருப்பிட அனுமதி மறுக்கப்பட்டது. கீழே உங்கள் தாலுகாவை கைமுறையாக தேர்ந்தெடுக்கலாம்."
            : "Location permission denied. You can select your Taluk manually."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Trigger Simulated Disaster Alert (Dev/Demo Mode)
  const handleTriggerSimulationAlert = async () => {
    setIsSimulating(true);
    setDemoBanner(null);

    const isNagapattinam = selectedDistrict === 'nagapattinam';
    const alertId = isNagapattinam ? "DEMO-NAGAPATTINAM-STORM-2026" : "DEMO-KILAKARAI-FLOOD-2026";
    const targetTaluk = isNagapattinam ? "Nagapattinam" : "Kilakarai";
    const mockGps = isNagapattinam ? { lat: 10.7550, lng: 79.8450 } : { lat: 9.2340, lng: 78.7890 };

    try {
      await api.simulateDisasterAlert({
        alert_id: alertId,
        taluk: targetTaluk,
        force_resend: true
      });

      setDemoBanner(
        isNagapattinam
          ? (isTamil
              ? "⚠️ [டெமோ சோதனை] நாகப்பட்டினம் புயல் & அலை எழுச்சி எச்சரிக்கை வெற்றிகரமாக இயக்கப்பட்டது! கீச்சாங்குப்பம் புயல் நிவாரண மையத்திற்கு வழிகாட்டப்படுகிறது."
              : "⚠️ [DEMO ALERT] Simulated cyclone & storm surge warning for Nagapattinam triggered! Open safe navigation to Keechankuppam MPCS.")
          : (isTamil
              ? "⚠️ [டெமோ சோதனை] கீழக்கரை மாதிரி வெள்ள எச்சரிக்கை வெற்றிகரமாக இயக்கப்பட்டது! கீழக்கரை புயல் நிவாரண மையத்திற்கு வழிகாட்டப்படுகிறது."
              : "⚠️ [DEMO ALERT] Simulated flood warning for Kilakarai triggered! Open safe navigation to Kilakarai MPCS.")
      );

      // Focus on target taluk and set mock GPS near affected coastal area
      setSelectedTaluk(targetTaluk);
      setUserLocation(mockGps);

      await loadDisasterData();

      // Find and select matching alert and shelter
      const simAlert = alerts.find(a => a.id === alertId);
      if (simAlert) setSelectedAlert(simAlert);
      const targetShelter = shelters.find(s => s.taluk.toLowerCase() === targetTaluk.toLowerCase());
      if (targetShelter) setSelectedShelter(targetShelter);

      // Auto scroll to map
      const mapEl = document.getElementById('safe-navigation-map-section');
      if (mapEl) {
        mapEl.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (e) {
      console.error("Failed to trigger demo alert", e);
    } finally {
      setIsSimulating(false);
    }
  };

  const getGoogleMapsDirectionsUrl = (shelter: SafeShelterItem) => {
    const dest = `${shelter.latitude},${shelter.longitude}`;
    if (userLocation) {
      return `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${dest}&travelmode=driving`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${dest}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-red-950 via-slate-900 to-red-950 text-white p-6 sm:p-8 rounded-3xl border border-red-900 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-400/30 text-red-300 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span>
                {isTamil
                  ? `மாவட்ட பேரிடர் மேலாண்மை ஆணையம் • ${currentDistrict.name_ta}`
                  : `District Disaster Management Authority • ${currentDistrict.name_en}`}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              {isTamil ? "பேரிடர் முன்னெச்சரிக்கை & பாதுகாப்பான வழிசெலுத்தல்" : "Proactive Disaster Alert & Safe Navigation"}
            </h1>

            <p className="text-xs sm:text-sm text-red-100/80 leading-relaxed">
              {isTamil
                ? "வங்கக்கடல் புயல், சுனாமி மற்றும் வெள்ள அபாயங்களின் நேரலை அதிகாரப்பூர்வ எச்சரிக்கைகள் மற்றும் அருகிலுள்ள பல்நோக்கு புயல் பாதுகாப்பு மையங்களுக்கான நேரடி வழிகாட்டுதல்."
                : "Real-time official cyclone, tsunami, and flood warnings with direct turn-by-turn navigation to verified Multipurpose Cyclone Shelters."}
            </p>

            {/* Quick Emergency Helplines */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={`tel:${currentDistrict.deoc_tollfree.split('/')[0].trim()}`}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg transition-all"
              >
                <PhoneCall className="w-4 h-4" />
                <span>
                  {isTamil
                    ? `${currentDistrict.deoc_tollfree.split('/')[0].trim()} மாவட்ட DEOC (24x7)`
                    : `Call ${currentDistrict.deoc_tollfree.split('/')[0].trim()} (District DEOC)`}
                </span>
              </a>

              <a
                href="tel:1093"
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg transition-all"
              >
                <LifeBuoy className="w-4 h-4" />
                <span>{isTamil ? "1093 கடலோரக் காவல் (Marine Police)" : "Call 1093 (Marine Police)"}</span>
              </a>

              <button
                onClick={() => setIsPermissionModalOpen(true)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl flex items-center gap-2 border border-white/20 transition-all"
              >
                <Compass className="w-4 h-4 text-blue-300" />
                <span>{userLocation ? (isTamil ? "GPS இணைக்கப்பட்டுள்ளது" : "GPS Active") : (isTamil ? "என் இருப்பிடம் காண்க" : "Locate Me")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Demo Warning / Simulation Banner */}
        {demoBanner && (
          <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl flex items-start space-x-3 text-amber-950 animate-in fade-in">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs">
              <span className="font-bold block text-sm">{demoBanner}</span>
              <p className="mt-1 text-amber-800">
                {isTamil 
                  ? "வரைபடத்தில் உள்ள பாதுகாப்பு மையத்தை காணவும். கீழே உள்ள வழிகாட்டுதல் பட்டனை அழுத்திப் பார்க்கவும்."
                  : "View the designated Multipurpose Cyclone Shelter on the map. Use the navigation button to test real-world routing."}
              </p>
            </div>
          </div>
        )}

        {/* Location & Taluk Controls Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span>{isTamil ? "தாலுகா தேர்வு:" : "Select Taluk:"}</span>
            </span>
            <select
              value={selectedTaluk}
              onChange={(e) => setSelectedTaluk(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-blue-600 text-slate-800"
            >
              {districtTaluks.map((t) => (
                <option key={t.value} value={t.value}>
                  {isTamil ? t.ta : t.en}
                </option>
              ))}
            </select>

            {userLocation && (
              <span className="text-[11px] bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                <span>{isTamil ? "GPS நேரலை தூரம் கணக்கிடப்படுகிறது" : "GPS Live Proximity Active"}</span>
              </span>
            )}
          </div>

          {/* Development / Demo Trigger Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleTriggerSimulationAlert}
              disabled={isSimulating}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 border border-amber-600/30"
              title="Trigger simulated disaster alert for testing"
            >
              {isSimulating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-slate-900" />}
              <span>
                {selectedDistrict === 'nagapattinam'
                  ? (isTamil ? "டெமோ சோதனை: நாகப்பட்டினம் புயல் அபாயம்" : "Demo Test: Nagapattinam Storm Alert")
                  : (isTamil ? "டெமோ சோதனை: கீழக்கரை வெள்ள அபாயம்" : "Demo Test: Kilakarai Flood Alert")}
              </span>
            </button>
          </div>
        </div>

        {/* SECTION: Safe Navigation Map & Shelters Directory */}
        <div id="safe-navigation-map-section" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
              <span>{isTamil ? "அங்கீகரிக்கப்பட்ட புயல் பாதுகாப்பு மையங்கள் & நேரலை வரைபடம்" : "Verified Safe Shelters & Hazard Map"}</span>
            </h2>
            <span className="text-xs text-slate-500">
              {shelters.length} {isTamil ? "மையங்கள்" : "shelters"}
            </span>
          </div>

          <p className="text-xs text-slate-600">
            {isTamil 
              ? "தமிழ்நாடு பேரிடர் மேலாண்மை ஆணையத்தால் (TNSDMA) அங்கீகரிக்கப்பட்ட பல்நோக்கு புயல் பாதுகாப்பு மையங்கள் (MPCS). அபாய பகுதி சிவப்பு வட்டமாகவும், பாதுகாப்பு மையங்கள் பச்சை நிறத்திலும் காட்டப்பட்டுள்ளன."
              : "Officially designated Multipurpose Cyclone Shelters (MPCS) verified by TNSDMA. Hazard zones are displayed as translucent red boundaries."}
          </p>

          {/* Interactive Leaflet Map Component */}
          <DisasterSafeNavigationMap
            shelters={shelters}
            activeAlert={selectedAlert}
            userLocation={userLocation}
            selectedShelter={selectedShelter}
            onShelterSelect={(s) => setSelectedShelter(s)}
          />

          {/* Safe Shelters Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {shelters.map((shelter) => {
              const isSelected = selectedShelter?.id === shelter.id;
              return (
                <div
                  key={shelter.id}
                  onClick={() => setSelectedShelter(shelter)}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-emerald-50/70 border-emerald-600 shadow-md scale-[1.01]'
                      : 'bg-white border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                        {shelter.taluk}
                      </span>
                      {shelter.distance_km !== undefined && (
                        <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                          {shelter.distance_km} km {isTamil ? "தொலைவில்" : "away"}
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 leading-snug">
                      {isTamil ? shelter.name_ta : shelter.name_en}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {isTamil ? shelter.address_ta : shelter.address_en}
                    </p>

                    <div className="text-xs text-slate-700 flex items-center gap-1.5 pt-1">
                      <Users className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{isTamil ? "கொள்ளளவு:" : "Capacity:"} <strong>{shelter.capacity} {isTamil ? "நபர்கள்" : "people"}</strong></span>
                    </div>

                    {/* Facilities Pills */}
                    {shelter.facilities_ta && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {(isTamil ? shelter.facilities_ta : shelter.facilities_en || []).slice(0, 3).map((f, i) => (
                          <span key={i} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Direction & Call Actions */}
                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <a
                      href={getGoogleMapsDirectionsUrl(shelter)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 py-1.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{isTamil ? "பாதுகாப்பான வழி" : "Navigate"}</span>
                    </a>

                    <a
                      href={`tel:${shelter.contact_phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
                      title={shelter.contact_person}
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-slate-700" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION: Active Official Disaster Advisories */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-red-600" />
            <span>{isTamil ? "அதிகாரப்பூர்வ பேரிடர் எச்சரிக்கைகள் & பாதுகாப்பு வழிமுறைகள்" : "Official Disaster Alerts & Guidelines"}</span>
          </h2>

          <div className="space-y-4">
            {alerts.map((alt) => {
              const isSelected = selectedAlert?.id === alt.id;
              const isCrit = alt.severity.toLowerCase() === 'critical';
              const isSim = alt.is_simulation;

              return (
                <div
                  key={alt.id}
                  onClick={() => setSelectedAlert(alt)}
                  className={`p-6 rounded-2xl border-2 transition-all cursor-pointer space-y-4 ${
                    isSim
                      ? 'bg-amber-50/50 border-amber-300'
                      : isCrit
                      ? 'bg-white border-red-300 shadow-sm'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        isSim
                          ? 'bg-amber-200 text-amber-900 border border-amber-300'
                          : isCrit
                          ? 'bg-red-100 text-red-800 border border-red-200'
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {isSim ? "DEMO TEST • " : ""}{alt.severity.toUpperCase()} • {alt.category.replace('_', ' ')}
                      </span>
                      {alt.user_inside_hazard_zone && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-600 text-white animate-pulse">
                          {isTamil ? "⚠️ நீங்கள் அபாய மண்டலத்திற்குள் உள்ளீர்கள்!" : "⚠️ You are inside hazard zone!"}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500 font-medium">
                      {isTamil ? "வெளியிடப்பட்டது:" : "Issued:"} {alt.issued_at?.substring(0, 10)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">
                    {isTamil ? alt.title_ta : alt.title_en}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {isTamil ? alt.description_ta : alt.description_en}
                  </p>

                  {/* Safety Do's and Don'ts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    {alt.dos_and_donts_ta && (
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-1">
                        <strong className="text-emerald-800 flex items-center gap-1 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{isTamil ? "செய்ய வேண்டியவை (Do's)" : "Official Do's"}</span>
                        </strong>
                        <ul className="space-y-1 pl-4 list-disc text-[11px] text-emerald-900 leading-relaxed">
                          {(isTamil ? alt.dos_and_donts_ta : alt.dos_and_donts_en || []).map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {alt.instructions_ta && (
                      <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-xs text-red-950 space-y-1">
                        <strong className="text-red-800 flex items-center gap-1 font-bold">
                          <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                          <span>{isTamil ? "அவசர வழிமுறைகள்" : "Emergency Protocol"}</span>
                        </strong>
                        <p className="text-[11px] text-red-900 leading-relaxed whitespace-pre-line">
                          {isTamil ? alt.instructions_ta : alt.instructions_en}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Issuing Authority & Source Link */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 border-t border-slate-100">
                    <div>
                      <strong>{isTamil ? "வெளியிட்ட அதிகாரி:" : "Authority:"}</strong>{' '}
                      {isTamil ? alt.issuing_authority_ta : alt.issuing_authority_en}
                    </div>
                    {alt.source_url && (
                      <a
                        href={alt.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <span>{isTamil ? "அதிகாரப்பூர்வ தளம் (Official Source)" : "Official Source"}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION: 24x7 Emergency Helplines Directory */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">
            {isTamil ? "24x7 ராமநாதபுரம் அவசர கட்டுப்பாட்டு எண்கள்" : "24x7 Emergency Helplines Directory"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-2 hover:border-blue-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {contact.operational_hours}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {contact.area_coverage}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm leading-snug">
                    {isTamil ? contact.service_name_ta : contact.service_name_en}
                  </h3>

                  <p className="text-xs text-slate-500">
                    {contact.department_agency}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-slate-900 font-mono">
                    {contact.toll_free || contact.phone_number}
                  </span>

                  <a
                    href={`tel:${contact.toll_free || contact.phone_number}`}
                    className="p-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1 shadow-xs"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{isTamil ? "அழைக்க" : "Call"}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Location Permission & Privacy Modal */}
      <LocationPermissionModal
        isOpen={isPermissionModalOpen}
        onClose={() => setIsPermissionModalOpen(false)}
        onGrantPermission={handleGrantLocationPermission}
        onManualSelect={() => {
          const el = document.getElementById('safe-navigation-map-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    </div>
  );
};
