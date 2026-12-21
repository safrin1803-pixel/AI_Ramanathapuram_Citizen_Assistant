import React, { createContext, useContext, useState, useEffect } from 'react';

export type DistrictId = 'ramanathapuram' | 'nagapattinam';

export interface TalukItem {
  key: string;
  en: string;
  ta: string;
}

export interface DistrictInfo {
  id: DistrictId;
  name_en: string;
  name_ta: string;
  admin_title_en: string;
  admin_title_ta: string;
  center_lat: number;
  center_lng: number;
  default_zoom: number;
  collectorate_phone: string;
  deoc_tollfree: string;
  portal_url: string;
  taluks: TalukItem[];
}

export const DISTRICT_CONFIGS: Record<DistrictId, DistrictInfo> = {
  ramanathapuram: {
    id: 'ramanathapuram',
    name_en: 'Ramanathapuram',
    name_ta: 'ராமநாதபுரம்',
    admin_title_en: 'Ramanathapuram District Administration',
    admin_title_ta: 'ராமநாதபுரம் மாவட்ட நிர்வாகம்',
    center_lat: 9.3639,
    center_lng: 78.8395,
    default_zoom: 10,
    collectorate_phone: '04567-230056',
    deoc_tollfree: '1077 / 04567-230060',
    portal_url: 'https://ramanathapuram.nic.in/',
    taluks: [
      { key: 'Ramanathapuram', en: 'Ramanathapuram', ta: 'ராமநாதபுரம்' },
      { key: 'Rameswaram', en: 'Rameswaram', ta: 'ராமேஸ்வரம்' },
      { key: 'Paramakudi', en: 'Paramakudi', ta: 'பரமக்குடி' },
      { key: 'Mudukulathur', en: 'Mudukulathur', ta: 'முதுகுளத்தூர்' },
      { key: 'Kamuthi', en: 'Kamuthi', ta: 'கமுதி' },
      { key: 'Kadaladi', en: 'Kadaladi', ta: 'கடலாடி' },
      { key: 'Thiruvadanai', en: 'Thiruvadanai', ta: 'திருவாடானை' },
      { key: 'Kilakarai', en: 'Kilakarai', ta: 'கீழக்கரை' },
      { key: 'Rajasingamangalam', en: 'Rajasingamangalam (RS Mangalam)', ta: 'ராஜசிங்கமங்கலம் (ஆர்.எஸ். மங்கலம்)' }
    ]
  },
  nagapattinam: {
    id: 'nagapattinam',
    name_en: 'Nagapattinam',
    name_ta: 'நாகப்பட்டினம்',
    admin_title_en: 'Nagapattinam District Administration',
    admin_title_ta: 'நாகப்பட்டினம் மாவட்ட நிர்வாகம்',
    center_lat: 10.7656,
    center_lng: 79.8427,
    default_zoom: 11,
    collectorate_phone: '04365-252700',
    deoc_tollfree: '1077 / 04365-251992',
    portal_url: 'https://nagapattinam.nic.in/',
    taluks: [
      { key: 'Nagapattinam', en: 'Nagapattinam', ta: 'நாகப்பட்டினம்' },
      { key: 'Kilvelur', en: 'Kilvelur', ta: 'கீழ்வேளூர்' },
      { key: 'Thirukuvalai', en: 'Thirukuvalai', ta: 'திருக்குவளை' },
      { key: 'Vedaranyam', en: 'Vedaranyam', ta: 'வேதாரண்யம்' }
    ]
  }
};

interface DistrictContextType {
  selectedDistrict: DistrictId;
  setSelectedDistrict: (id: DistrictId) => void;
  currentDistrict: DistrictInfo;
  districtList: DistrictInfo[];
}

const DistrictContext = createContext<DistrictContextType | undefined>(undefined);

export const DistrictProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedDistrict, setSelectedDistrictState] = useState<DistrictId>(() => {
    const saved = localStorage.getItem('rmd_selected_district');
    return (saved === 'nagapattinam' ? 'nagapattinam' : 'ramanathapuram');
  });

  const setSelectedDistrict = (id: DistrictId) => {
    setSelectedDistrictState(id);
    localStorage.setItem('rmd_selected_district', id);
    window.dispatchEvent(new CustomEvent('district_changed', { detail: { district: id } }));
  };

  const currentDistrict = DISTRICT_CONFIGS[selectedDistrict] || DISTRICT_CONFIGS.ramanathapuram;
  const districtList = [DISTRICT_CONFIGS.ramanathapuram, DISTRICT_CONFIGS.nagapattinam];

  return (
    <DistrictContext.Provider value={{ selectedDistrict, setSelectedDistrict, currentDistrict, districtList }}>
      {children}
    </DistrictContext.Provider>
  );
};

export const useDistrict = (): DistrictContextType => {
  const context = useContext(DistrictContext);
  if (!context) {
    throw new Error('useDistrict must be used within a DistrictProvider');
  }
  return context;
};
