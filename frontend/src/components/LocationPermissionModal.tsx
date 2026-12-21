import React from 'react';
import { MapPin, ShieldCheck, X, Navigation, CheckCircle, Lock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface LocationPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGrantPermission: () => void;
  onManualSelect: () => void;
}

export const LocationPermissionModal: React.FC<LocationPermissionModalProps> = ({
  isOpen,
  onClose,
  onGrantPermission,
  onManualSelect
}) => {
  const { isTamil } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header Icon Banner */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-6 text-white text-center relative">
          <button 
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3 backdrop-blur-xs border border-white/30">
            <MapPin className="w-8 h-8 text-white animate-bounce" />
          </div>

          <h3 className="font-bold text-lg leading-snug">
            {isTamil ? 'இருப்பிட அனுமதி & பேரிடர் பாதுகாப்பு' : 'Location Permission & Disaster Safety'}
          </h3>
          <p className="text-xs text-blue-100 mt-1">
            {isTamil ? 'உங்களை பாதுகாப்பான இடத்திற்கு வழிகாட்ட உதவுகிறது' : 'Helps route you to designated safe emergency shelters'}
          </p>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4">
          <div className="space-y-2.5 text-xs text-slate-600">
            <div className="flex items-start space-x-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                <strong>{isTamil ? 'அபாய மண்டல எச்சரிக்கை:' : 'Hazard Zone Detection:'}</strong>{' '}
                {isTamil 
                  ? 'நீங்கள் புயல் அல்லது வெள்ளத்தால் பாதிக்கப்பட்ட பகுதியில் இருக்கிறீர்களா என்பதை அறிய மட்டும் பயன்படுகிறது.'
                  : 'Used only to check if you are within an active flood or cyclone hazard perimeter.'}
              </p>
            </div>

            <div className="flex items-start space-x-2.5">
              <Navigation className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <p>
                <strong>{isTamil ? 'அருகிலுள்ள புயல் பாதுகாப்பு மையம்:' : 'Nearest Safe Shelter:'}</strong>{' '}
                {isTamil
                  ? 'உங்களுக்கு மிக அருகிலுள்ள அதிகாரப்பூர்வ நிவாரண மையத்திற்கான தூரத்தைக் கணக்கிட உதவுகிறது.'
                  : 'Calculates direct distance and navigation to the closest designated cyclone shelter.'}
              </p>
            </div>

            <div className="flex items-start space-x-2.5">
              <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                <strong>{isTamil ? 'தனிநபர் தகவல் பாதுகாப்பு:' : 'Privacy First:'}</strong>{' '}
                {isTamil
                  ? 'உங்கள் நேரலை இருப்பிடம் சேமிக்கப்படாது; பின்னணியில் தொடர்ந்து கண்காணிக்கப்பட மாட்டாது.'
                  : 'Your live location is never sold, tracked continuously, or stored without consent.'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <button
              onClick={() => {
                onGrantPermission();
                onClose();
              }}
              className="w-full py-2.5 px-4 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <MapPin className="w-4 h-4" />
              <span>{isTamil ? 'இருப்பிட அனுமதியை வழங்குக (Allow Location)' : 'Allow Location Access'}</span>
            </button>

            <button
              onClick={() => {
                onManualSelect();
                onClose();
              }}
              className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors"
            >
              {isTamil ? 'கைமுறையாக தாலுகாவை தேர்ந்தெடுக்க (Choose Taluk Manually)' : 'Select Taluk / Area Manually'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
