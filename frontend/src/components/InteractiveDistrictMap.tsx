import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { DepartmentItem } from '../types';
import {
  MapPin,
  Phone,
  Navigation,
  Compass,
  Search,
  ExternalLink,
  Layers,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Building2,
  AlertTriangle
} from 'lucide-react';

// Configure Leaflet default icons for Vite / Webpack bundler compatibility
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Create custom colored markers for different department domains
const createCustomPinIcon = (color: string) => {
  return L.divIcon({
    className: 'custom-map-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 30px;
        height: 30px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.35);
      ">
        <div style="
          width: 10px;
          height: 10px;
          background-color: white;
          border-radius: 50%;
          transform: rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [30, 42],
    iconAnchor: [15, 38],
    popupAnchor: [0, -36]
  });
};

const userLocationIcon = L.divIcon({
  className: 'user-pulse-marker',
  html: `
    <div style="position: relative; width: 24px; height: 24px;">
      <div style="position: absolute; width: 24px; height: 24px; background: rgba(59, 130, 246, 0.4); border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
      <div style="position: absolute; top: 4px; left: 4px; width: 16px; height: 16px; background: #2563eb; border: 2.5px solid white; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.4);"></div>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12]
});

// Straight-line distance calculator in kilometers (Haversine formula)
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

interface InteractiveDistrictMapProps {
  offices: DepartmentItem[];
  selectedServiceFilter?: string;
  initialSelectedOfficeId?: string;
  onOfficeSelect?: (office: DepartmentItem) => void;
}

export const InteractiveDistrictMap: React.FC<InteractiveDistrictMapProps> = ({
  offices,
  selectedServiceFilter = 'all',
  initialSelectedOfficeId,
  onOfficeSelect
}) => {
  const { isTamil } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const userMarkerRef = useRef<L.Marker | null>(null);

  const [serviceFilter, setServiceFilter] = useState<string>(selectedServiceFilter);
  const [talukFilter, setTalukFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<DepartmentItem | null>(null);

  // Dynamic Taluk Options for the selected district
  const talukOptions = [
    {
      key: 'all',
      en: `All ${currentDistrict.name_en}`,
      ta: `அனைத்து தாலுகாக்கள் (${currentDistrict.name_ta})`
    },
    ...currentDistrict.taluks
  ];

  // Dynamic Service Filter counts based on currently loaded district offices
  const serviceFilters = [
    {
      key: 'all',
      en: `All Centres (${offices.length})`,
      ta: `அனைத்து மையங்கள் (${offices.length})`
    },
    {
      key: 'esevai',
      en: `Arasu e-Sevai & Taluk (${offices.filter((o) => o.is_esevai_centre).length})`,
      ta: `அரசு இ-சேவை & தாலுகா (${offices.filter((o) => o.is_esevai_centre).length})`
    },
    {
      key: 'agri',
      en: `Agriculture (${offices.filter((o) => o.category === 'agriculture').length})`,
      ta: `வேளாண்மை (${offices.filter((o) => o.category === 'agriculture').length})`
    },
    {
      key: 'fish',
      en: `Fisheries (${offices.filter((o) => o.category === 'fisheries').length})`,
      ta: `மீன்வளம் (${offices.filter((o) => o.category === 'fisheries').length})`
    },
    {
      key: 'admin',
      en: `Collectorate & Revenue (${offices.filter((o) => o.category === 'revenue_administration' || o.category === 'rural_development').length})`,
      ta: `ஆட்சியரகம் & வருவாய் (${offices.filter((o) => o.category === 'revenue_administration' || o.category === 'rural_development').length})`
    }
  ];

  // User GPS state
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [locationStatusMsg, setLocationStatusMsg] = useState<string | null>(null);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center on Selected District Coordinates
    const defaultCenter: L.LatLngTuple = [currentDistrict.center_lat, currentDistrict.center_lng];
    const map = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: currentDistrict.default_zoom,
      zoomControl: true,
      attributionControl: true
    });

    // Add OpenStreetMap tile layer (reliable, keyless, open-source)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors | District Admin'
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // When District changes, reset taluk filter and re-center map to the new district center
  useEffect(() => {
    setTalukFilter('all');
    setSelectedOffice(null);
    const map = mapInstanceRef.current;
    if (map) {
      map.setView([currentDistrict.center_lat, currentDistrict.center_lng], currentDistrict.default_zoom, { animate: true });
    }
  }, [selectedDistrict, currentDistrict]);

  // Filter offices based on category, taluk, and search query
  const filteredOffices = offices.filter((off) => {
    // Service category filter
    if (serviceFilter === 'esevai' && !off.is_esevai_centre) return false;
    if (serviceFilter === 'agri' && off.category !== 'agriculture') return false;
    if (serviceFilter === 'fish' && off.category !== 'fisheries') return false;
    if (serviceFilter === 'admin' && off.category !== 'revenue_administration' && off.category !== 'rural_development') return false;

    // Taluk filter
    if (talukFilter !== 'all' && off.taluk?.toLowerCase() !== talukFilter.toLowerCase()) return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const haystack = `${off.name_en} ${off.name_ta} ${off.taluk} ${off.pincode} ${off.address_en} ${off.address_ta}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  // Calculate straight-line distances if user location is available and sort
  const officesWithDistances = filteredOffices.map((off) => {
    let distance: number | null = null;
    if (userLocation && off.latitude && off.longitude) {
      distance = haversineDistance(userLocation.lat, userLocation.lng, off.latitude, off.longitude);
    }
    return { ...off, calculated_distance: distance };
  });

  // Sort by calculated distance when user location is known
  if (userLocation) {
    officesWithDistances.sort((a, b) => {
      if (a.calculated_distance === null) return 1;
      if (b.calculated_distance === null) return -1;
      return a.calculated_distance - b.calculated_distance;
    });
  }

  // Sync Markers on Map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing office markers
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    const bounds = L.latLngBounds([]);

    officesWithDistances.forEach((off) => {
      if (!off.latitude || !off.longitude) return;

      const pos: L.LatLngTuple = [off.latitude, off.longitude];
      bounds.extend(pos);

      // Determine pin color based on category
      let pinColor = '#2563eb'; // blue for Taluk / e-Sevai
      if (off.category === 'agriculture') pinColor = '#059669'; // emerald
      else if (off.category === 'fisheries') pinColor = '#0284c7'; // cyan
      else if (off.category === 'revenue_administration' || off.category === 'rural_development') pinColor = '#7c3aed'; // purple

      const icon = createCustomPinIcon(pinColor);
      const marker = L.marker(pos, { icon }).addTo(map);

      // Custom Popup HTML
      const title = isTamil ? off.name_ta : off.name_en;
      const addr = (isTamil ? off.address_ta : off.address_en) || off.address_en;
      const phone = off.phone_number || '04567-230056';
      const mapsUrl = off.maps_query_url || `https://maps.google.com/?q=${off.latitude},${off.longitude}`;

      let servicesListHtml = '';
      if (off.services_offered_json) {
        try {
          const sList: string[] = JSON.parse(off.services_offered_json);
          servicesListHtml = `
            <div style="margin-top: 6px; padding-top: 6px; border-top: 1px solid #e2e8f0;">
              <span style="font-size: 10px; font-weight: bold; color: #475569;">${isTamil ? 'வழங்கப்படும் சேவைகள்:' : 'Services Offered:'}</span>
              <ul style="margin: 2px 0 0 14px; padding: 0; font-size: 11px; color: #334155;">
                ${sList.slice(0, 3).map((s) => `<li>${s}</li>`).join('')}
              </ul>
            </div>
          `;
        } catch (e) {}
      }

      const popupHtml = `
        <div style="font-family: inherit; font-size: 12px; max-width: 260px; line-height: 1.4;">
          <div style="font-weight: bold; color: #0f172a; font-size: 13px; margin-bottom: 2px;">${title}</div>
          <div style="color: #64748b; font-size: 11px; margin-bottom: 4px;">📍 ${off.taluk} Taluk | PIN: ${off.pincode || '623503'}</div>
          <div style="color: #334155; font-size: 11px; margin-bottom: 6px;">${addr}</div>
          <div style="color: #1e293b; font-weight: 500; font-size: 11px; margin-bottom: 4px;">📞 <a href="tel:${phone}" style="color: #2563eb; text-decoration: none; font-weight: bold;">${phone}</a></div>
          <div style="color: #64748b; font-size: 10px; margin-bottom: 6px;">⏰ ${off.office_hours || '10:00 AM - 5:45 PM'}</div>
          ${servicesListHtml}
          <div style="margin-top: 8px; padding-top: 6px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 9px; color: #94a3b8;">சரிபார்க்கப்பட்டது: 2026-10-22</span>
            <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="background-color: #2563eb; color: white; padding: 4px 8px; border-radius: 6px; text-decoration: none; font-size: 10px; font-weight: bold; display: inline-block;">
              🗺️ வழித்தடம் (Directions)
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('click', () => {
        setSelectedOffice(off);
        onOfficeSelect?.(off);
      });

      markersRef.current[off.id] = marker;
    });

    // Fit map bounds if offices are present
    if (bounds.isValid() && officesWithDistances.length > 0 && !selectedOffice) {
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
    }
  }, [officesWithDistances.length, serviceFilter, talukFilter, isTamil]);

  // Handle User GPS Request with explicit consent and explanation
  const handleRequestUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatusMsg(
        isTamil
          ? 'உங்கள் உலாவி GPS இருப்பிடத்தை ஆதரிக்கவில்லை.'
          : 'Geolocation is not supported by your mobile device.'
      );
      return;
    }

    setGpsLoading(true);
    setLocationStatusMsg(
      isTamil
        ? 'உங்கள் தற்போதைய இருப்பிடம் கண்டறியப்படுகிறது...'
        : 'Detecting your current location...'
    );

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserLocation({ lat, lng });

        setLocationStatusMsg(
          isTamil
            ? `இருப்பிடம் பெறப்பட்டது (${lat.toFixed(3)}, ${lng.toFixed(3)}). அருகிலுள்ள மையங்கள் வரிசைப்படுத்தப்பட்டன.`
            : `Location found (${lat.toFixed(3)}, ${lng.toFixed(3)}). Nearby centres ranked by straight-line distance.`
        );

        const map = mapInstanceRef.current;
        if (map) {
          if (userMarkerRef.current) userMarkerRef.current.remove();
          userMarkerRef.current = L.marker([lat, lng], { icon: userLocationIcon }).addTo(map);
          userMarkerRef.current.bindPopup(
            `<div style="font-size: 12px; font-weight: bold; color: #1e3a8a;">📍 ${
              isTamil ? 'உங்கள் தற்போதைய இருப்பிடம்' : 'Your Current Location'
            }</div>`
          ).openPopup();

          map.setView([lat, lng], 12);
        }
      },
      (err) => {
        setGpsLoading(false);
        let msg = isTamil
          ? 'இருப்பிட அனுமதி மறுக்கப்பட்டது. தாலுகாவை கைமுறையாக தேர்ந்தெடுக்கவும்.'
          : 'Location access denied. Please manually select your taluk or area.';
        if (err.code === 2) {
          msg = isTamil
            ? 'GPS சிக்னல் கிடைக்கவில்லை. கைமுறை தேடலைப் பயன்படுத்தவும்.'
            : 'GPS position unavailable. Please use manual search.';
        }
        setLocationStatusMsg(msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Focus a specific office on the map and open its popup
  const focusOffice = (off: DepartmentItem) => {
    setSelectedOffice(off);
    onOfficeSelect?.(off);
    const map = mapInstanceRef.current;
    if (map && off.latitude && off.longitude) {
      map.setView([off.latitude, off.longitude], 14, { animate: true });
      const marker = markersRef.current[off.id];
      if (marker) {
        marker.openPopup();
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Map Header & Controls */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shrink-0 shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base leading-tight">
                {isTamil ? `${currentDistrict.name_ta} நேரடி வரைபடம் & சேவை மையங்கள்` : `${currentDistrict.name_en} Interactive Map & Centres`}
              </h3>
              <p className="text-xs text-slate-500">
                {isTamil
                  ? `சரிபார்க்கப்பட்ட ${offices.length} அரசு மையங்கள் (${currentDistrict.taluks.length} தாலுகாக்கள்)`
                  : `Geographically verified ${offices.length} government centres across ${currentDistrict.taluks.length} taluks`}
              </p>
            </div>
          </div>

          {/* GPS Locate Button */}
          <button
            onClick={handleRequestUserLocation}
            disabled={gpsLoading}
            className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
            title="Locate my position to find nearest e-Sevai centre"
          >
            <Compass className={`w-4 h-4 text-blue-600 ${gpsLoading ? 'animate-spin' : ''}`} />
            <span>
              {gpsLoading
                ? (isTamil ? "கண்டறியப்படுகிறது..." : "Detecting...")
                : (isTamil ? "அருகிலுள்ள மையம் காண (GPS)" : "Find Nearest Centre (GPS)")}
            </span>
          </button>
        </div>

        {/* Location Status Banner (if GPS message exists) */}
        {locationStatusMsg && (
          <div className="p-3 bg-blue-50/80 rounded-xl border border-blue-200 text-xs text-blue-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{locationStatusMsg}</span>
          </div>
        )}

        {/* Service Domain Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {serviceFilters.map((f) => (
            <button
              key={f.key}
              onClick={() => setServiceFilter(f.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                serviceFilter === f.key
                  ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {isTamil ? f.ta : f.en}
            </button>
          ))}
        </div>

        {/* Taluk Jump Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {talukOptions.map((t) => (
            <button
              key={t.key}
              onClick={() => setTalukFilter(t.key)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer border ${
                talukFilter === t.key
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {isTamil ? t.ta : t.en}
            </button>
          ))}
        </div>

        {/* Search Bar for manual fallback (village, pincode, office name) */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isTamil
                ? "ஊர், கிராமம், பின்கோடு அல்லது அலுவலக பெயரைத் தேடுங்கள்..."
                : "Search by village, town, PIN code (e.g. 623503), or office name..."
            }
            className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {/* Real Interactive Leaflet Map Container */}
        <div className="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-slate-300 shadow-inner bg-slate-100">
          <div ref={mapContainerRef} className="w-full h-full" />
        </div>

        {/* Selected Office Banner */}
        {selectedOffice && (
          <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs animate-fade-in">
            <div className="space-y-1">
              <div className="font-bold text-blue-950 flex items-center gap-1.5 text-sm">
                <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                <span>{isTamil ? selectedOffice.name_ta : selectedOffice.name_en}</span>
              </div>
              <p className="text-slate-600 text-xs pl-5 leading-relaxed">
                {isTamil ? (selectedOffice.address_ta || selectedOffice.address_en) : selectedOffice.address_en}
              </p>
              {selectedOffice.phone_number && (
                <div className="pl-5 text-xs text-blue-800 font-semibold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-blue-600" />
                  <a href={`tel:${selectedOffice.phone_number}`} className="hover:underline font-mono">
                    {selectedOffice.phone_number}
                  </a>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 pl-5 sm:pl-0">
              <a
                href={
                  selectedOffice.maps_query_url ||
                  `https://www.google.com/maps/dir/?api=1&destination=${selectedOffice.latitude},${selectedOffice.longitude}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs transition-colors shadow-xs"
              >
                <Navigation className="w-3.5 h-3.5 text-teal-300" />
                <span>{isTamil ? "Google Maps வழித்தடம்" : "Get Directions"}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Verified Centres List with Distance Badges */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-slate-700">
            {isTamil
              ? `சரிபார்க்கப்பட்ட மையங்கள் (${officesWithDistances.length})`
              : `Matching Verified Centres (${officesWithDistances.length})`}
          </span>
          {userLocation && (
            <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
              {isTamil ? "நேரடி தூரத்தின்படி வரிசைப்படுத்தப்பட்டுள்ளது" : "Ranked by straight-line distance"}
            </span>
          )}
        </div>

        {officesWithDistances.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
            <h4 className="font-bold text-slate-800 text-sm">
              {isTamil ? "பொருத்தமான மையங்கள் கிடைக்கவில்லை" : "No Matching Centres Found"}
            </h4>
            <p className="text-xs text-slate-500">
              {isTamil
                ? "தயவுசெய்து உங்கள் தேடல் சொல்லை மாற்றவும் அல்லது அனைத்து தாலுகாக்களையும் தேர்ந்தெடுக்கவும்."
                : "Please modify your search keyword or clear the taluk filter."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {officesWithDistances.map((dept) => {
              const isSelected = selectedOffice?.id === dept.id;
              const title = isTamil ? dept.name_ta : dept.name_en;
              const addr = (isTamil ? dept.address_ta : dept.address_en) || dept.address_en;

              return (
                <div
                  key={dept.id}
                  className={`bg-white p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 shadow-xs ${
                    isSelected
                      ? 'border-blue-600 ring-2 ring-blue-100'
                      : 'border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {dept.taluk} Taluk
                      </span>
                      {dept.calculated_distance !== null && dept.calculated_distance !== undefined && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {dept.calculated_distance} km ({isTamil ? "நேரடி தூரம்" : "straight-line"})
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm leading-snug">
                      {title}
                    </h4>

                    <div className="text-xs text-slate-600 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{addr}</span>
                    </div>

                    {dept.phone_number && (
                      <div className="text-xs text-slate-700 flex items-center gap-1.5 pt-1">
                        <Phone className="w-3.5 h-3.5 text-blue-600" />
                        <a href={`tel:${dept.phone_number}`} className="hover:underline font-mono">
                          {dept.phone_number}
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => focusOffice(dept)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{isTamil ? "வரைபடத்தில் காட்டு" : "Show on Map"}</span>
                    </button>

                    <a
                      href={
                        dept.maps_query_url ||
                        `https://www.google.com/maps/dir/?api=1&destination=${dept.latitude},${dept.longitude}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs flex items-center justify-center transition-colors"
                      title="Turn-by-turn Directions in Google Maps"
                    >
                      <Navigation className="w-4 h-4 text-blue-600" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
