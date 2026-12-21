import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { SafeShelterItem, DisasterAlertItem } from '../types';
import {
  ShieldCheck,
  MapPin,
  Navigation,
  Phone,
  AlertTriangle,
  Info,
  Layers,
  Compass,
  CheckCircle,
  ExternalLink,
  Users
} from 'lucide-react';

interface DisasterSafeNavigationMapProps {
  shelters: SafeShelterItem[];
  activeAlert?: DisasterAlertItem | null;
  userLocation: { lat: number; lng: number } | null;
  onShelterSelect?: (shelter: SafeShelterItem) => void;
  selectedShelter?: SafeShelterItem | null;
}

// Custom Green Shield Marker for Designated Safe Shelters
const createShelterIcon = (isSelected: boolean) => {
  return L.divIcon({
    className: 'custom-shelter-marker',
    html: `
      <div style="
        background-color: ${isSelected ? '#15803d' : '#16a34a'};
        width: ${isSelected ? '38px' : '32px'};
        height: ${isSelected ? '38px' : '32px'};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid white;
        box-shadow: 0 ${isSelected ? '6px 12px' : '3px 6px'} rgba(22, 163, 74, 0.45);
        transition: all 0.3s ease;
      ">
        <div style="
          width: 14px;
          height: 14px;
          background-color: white;
          border-radius: 3px;
          transform: rotate(45deg);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="width: 6px; height: 6px; background-color: #16a34a; border-radius: 50%;"></div>
        </div>
      </div>
    `,
    iconSize: isSelected ? [38, 50] : [32, 42],
    iconAnchor: isSelected ? [19, 46] : [16, 38],
    popupAnchor: [0, -38]
  });
};

// User Location Blue Marker
const userMarkerIcon = L.divIcon({
  className: 'custom-user-marker',
  html: `
    <div style="
      position: relative;
      width: 24px;
      height: 24px;
    ">
      <div style="
        position: absolute;
        inset: -6px;
        background-color: rgba(37, 99, 235, 0.3);
        border-radius: 50%;
        animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
      "></div>
      <div style="
        width: 24px;
        height: 24px;
        background-color: #2563eb;
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      "></div>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

export const DisasterSafeNavigationMap: React.FC<DisasterSafeNavigationMapProps> = ({
  shelters,
  activeAlert,
  userLocation,
  onShelterSelect,
  selectedShelter
}) => {
  const { isTamil } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const hazardCircleRef = useRef<L.Circle | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Default center on Selected District
    const initialCenter: [number, number] = [currentDistrict.center_lat, currentDistrict.center_lng];
    const initialZoom = currentDistrict.default_zoom;

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: true,
      attributionControl: true
    });

    // High quality OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // When District or Shelters change, fit bounds or pan to district
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (shelters.length > 0) {
      const bounds = L.latLngBounds([]);
      shelters.forEach(s => {
        if (s.latitude && s.longitude) {
          bounds.extend([s.latitude, s.longitude]);
        }
      });
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 });
        return;
      }
    }

    map.setView([currentDistrict.center_lat, currentDistrict.center_lng], currentDistrict.default_zoom);
  }, [selectedDistrict, currentDistrict, shelters.length]);

  // Update Hazard Zone Circle overlay when active alert changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (hazardCircleRef.current) {
      hazardCircleRef.current.remove();
      hazardCircleRef.current = null;
    }

    if (activeAlert?.affected_zone) {
      const { center_lat, center_lng, radius_km } = activeAlert.affected_zone;
      const radiusMeters = radius_km * 1000;

      const circle = L.circle([center_lat, center_lng], {
        color: '#dc2626',
        fillColor: '#ef4444',
        fillOpacity: 0.22,
        weight: 2,
        dashArray: '6, 6'
      }).addTo(map);

      circle.bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; line-height: 1.4;">
          <strong style="color: #dc2626;">⚠️ ${isTamil ? 'அபாய மண்டலம்' : 'Hazard Zone'}</strong><br/>
          <span>${isTamil ? activeAlert.title_ta : activeAlert.title_en}</span><br/>
          <small style="color: #64748b;">${isTamil ? 'பரப்பளவு' : 'Radius'}: ${radius_km} km</small>
        </div>
      `);

      hazardCircleRef.current = circle;

      // Pan to hazard zone
      map.setView([center_lat, center_lng], 11, { animate: true });
    }
  }, [activeAlert, isTamil]);

  // Update Shelters Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old shelter markers
    Object.values(markersRef.current).forEach(m => m.remove());
    markersRef.current = {};

    shelters.forEach((shelter) => {
      if (!shelter.latitude || !shelter.longitude) return;

      const isSelected = selectedShelter?.id === shelter.id;
      const marker = L.marker([shelter.latitude, shelter.longitude], {
        icon: createShelterIcon(isSelected),
        title: isTamil ? shelter.name_ta : shelter.name_en
      }).addTo(map);

      marker.on('click', () => {
        if (onShelterSelect) {
          onShelterSelect(shelter);
        }
      });

      marker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; line-height: 1.4; min-width: 180px;">
          <div style="display: flex; align-items: center; gap: 4px; color: #15803d; font-weight: bold; margin-bottom: 4px;">
            <span>🛡️ ${isTamil ? 'பாதுகாப்பு மையம்' : 'Safe Shelter'}</span>
          </div>
          <strong style="font-size: 13px; color: #0f172a;">${isTamil ? shelter.name_ta : shelter.name_en}</strong>
          <p style="margin: 4px 0; color: #475569; font-size: 11px;">${isTamil ? shelter.address_ta : shelter.address_en}</p>
          <div style="font-size: 11px; margin-top: 4px;">
            <strong>${isTamil ? 'கொள்ளளவு' : 'Capacity'}:</strong> ${shelter.capacity} ${isTamil ? 'நபர்கள்' : 'persons'}
          </div>
          <div style="margin-top: 6px;">
            <a href="tel:${shelter.contact_phone}" style="display: inline-block; padding: 2px 8px; background: #16a34a; color: white; border-radius: 4px; text-decoration: none; font-size: 10px; font-weight: bold;">
              📞 ${shelter.contact_phone}
            </a>
          </div>
        </div>
      `);

      markersRef.current[shelter.id] = marker;
    });
  }, [shelters, selectedShelter, isTamil, onShelterSelect]);

  // Update User Location Marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation) {
      const userMarker = L.marker([userLocation.lat, userLocation.lng], {
        icon: userMarkerIcon,
        zIndexOffset: 1000
      }).addTo(map);

      userMarker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px;">
          <strong style="color: #2563eb;">📍 ${isTamil ? 'உங்கள் தற்போதைய இருப்பிடம்' : 'Your Location'}</strong>
        </div>
      `);

      userMarkerRef.current = userMarker;
    }
  }, [userLocation, isTamil]);

  // Pan to selected shelter
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedShelter) return;

    map.setView([selectedShelter.latitude, selectedShelter.longitude], 13, {
      animate: true
    });

    const marker = markersRef.current[selectedShelter.id];
    if (marker) {
      marker.openPopup();
    }
  }, [selectedShelter]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="h-80 sm:h-96 w-full z-0" />

      {/* Map Legend Overlay */}
      <div className="absolute top-3 right-3 z-10 bg-white/90 backdrop-blur-xs p-2.5 rounded-xl border border-slate-200 shadow-md text-[11px] space-y-1.5 pointer-events-auto">
        <div className="flex items-center space-x-2 font-semibold text-slate-800">
          <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block border border-white"></span>
          <span>{isTamil ? 'புயல் பாதுகாப்பு மையம்' : 'Safe Shelter'}</span>
        </div>
        {activeAlert?.affected_zone && (
          <div className="flex items-center space-x-2 font-semibold text-red-600">
            <span className="w-3 h-3 rounded-full bg-red-500/50 inline-block border border-red-600"></span>
            <span>{isTamil ? 'அபாய பகுதி (Hazard)' : 'Hazard Zone'}</span>
          </div>
        )}
        {userLocation && (
          <div className="flex items-center space-x-2 font-semibold text-blue-600">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block ring-2 ring-blue-300"></span>
            <span>{isTamil ? 'உங்கள் இடம்' : 'Your Location'}</span>
          </div>
        )}
      </div>
    </div>
  );
};
