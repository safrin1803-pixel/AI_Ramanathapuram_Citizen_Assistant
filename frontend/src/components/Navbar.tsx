import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useDistrict } from '../context/DistrictContext';
import {
  Sparkles,
  Search,
  Mic,
  Bookmark,
  User,
  Shield,
  Menu,
  X,
  Languages,
  PhoneCall,
  Wheat,
  Fish,
  AlertTriangle,
  LogOut,
  LogIn,
  Landmark,
  Bell,
  MapPin
} from 'lucide-react';
import { VoiceModal } from './VoiceModal';
import { NotificationModal } from './NotificationModal';
import { pushService } from '../services/pushNotifications';

export const Navbar: React.FC = () => {
  const { interfaceLanguage, setInterfaceLanguage, t, isTamil, voiceInputLanguage } = useLanguage();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { selectedDistrict, setSelectedDistrict, currentDistrict } = useDistrict();
  const location = useLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [hasNewAlert, setHasNewAlert] = useState(false);

  React.useEffect(() => {
    // Automatically initialize push notifications & FCM registration
    pushService.initPushNotifications().catch(console.error);

    const handlePushReceived = () => {
      setHasNewAlert(true);
    };

    window.addEventListener('rmd_push_received', handlePushReceived);
    return () => {
      window.removeEventListener('rmd_push_received', handlePushReceived);
    };
  }, []);

  const toggleLanguage = () => {
    setInterfaceLanguage(interfaceLanguage === 'ta' ? 'en' : 'ta');
  };

  const navLinks = [
    { to: '/', label: t.navHome, icon: Landmark },
    { to: '/chat', label: t.navAssistant, icon: Sparkles, highlight: true },
    { to: '/schemes', label: t.navSchemes, icon: Search },
    { to: '/services', label: t.navServices, icon: Landmark },
    { to: '/agriculture', label: t.navAgriculture, icon: Wheat },
    { to: '/fisheries', label: t.navFisheries, icon: Fish },
    { to: '/grievance', label: t.navGrievance, icon: PhoneCall },
    { to: '/disaster', label: t.navDisaster, icon: AlertTriangle, emergency: true },
    { to: '/saved', label: t.navSaved, icon: Bookmark },
  ];

  return (
    <>
      {/* Topmost Government Header */}
      <div className="bg-slate-900 text-slate-200 text-[11px] py-1.5 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-amber-400">
              {isTamil ? "தமிழ்நாடு அரசு" : "Government of Tamil Nadu"}
            </span>
            <span className="text-slate-400">|</span>
            <span className="font-medium text-slate-200">
              {isTamil ? currentDistrict.admin_title_ta : currentDistrict.admin_title_en}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* District Selector Pills */}
            <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-[11px]">
              <button
                onClick={() => setSelectedDistrict('ramanathapuram')}
                className={`px-2.5 py-0.5 rounded-md transition-all font-semibold ${
                  selectedDistrict === 'ramanathapuram'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="ராமநாதபுரம் மாவட்டம்"
              >
                {isTamil ? 'ராமநாதபுரம்' : 'Ramnad'}
              </button>
              <button
                onClick={() => setSelectedDistrict('nagapattinam')}
                className={`px-2.5 py-0.5 rounded-md transition-all font-semibold ${
                  selectedDistrict === 'nagapattinam'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="நாகப்பட்டினம் மாவட்டம்"
              >
                {isTamil ? 'நாகப்பட்டினம்' : 'Nagapattinam'}
              </button>
            </div>

            {/* 24x7 Helplines Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-300">
              <span className="bg-red-950 text-red-300 border border-red-800 px-2 py-0.5 rounded font-mono font-bold">
                1077 (DEOC)
              </span>
              <span className="bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded font-mono font-bold">
                1100 (CM)
              </span>
            </div>

            {/* Language Switch Button */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors border border-slate-700 text-xs"
              title="Switch language / மொழியை மாற்றவும்"
            >
              <Languages className="w-3.5 h-3.5 text-blue-400" />
              <span>{interfaceLanguage === 'ta' ? 'English' : 'தமிழ்'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo & Name */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-900 via-blue-700 to-teal-500 text-white flex items-center justify-center font-extrabold text-xs shadow-sm group-hover:scale-105 transition-transform tracking-tight">
                <span>360</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-900 leading-tight group-hover:text-blue-700 transition-colors">
                  {selectedDistrict === 'nagapattinam'
                    ? (isTamil ? "நாகை 360 (Nagai 360)" : "Nagai 360")
                    : t.appName}
                </span>
                <span className="text-[10px] text-slate-500 font-medium">
                  {isTamil
                    ? `${currentDistrict.name_ta} குடிமக்கள் சேவை & AI வழிகாட்டி`
                    : `${currentDistrict.name_en} Citizen Services & AI Assistant`}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : link.emergency
                        ? 'text-red-700 hover:bg-red-50'
                        : link.highlight
                        ? 'text-blue-700 hover:bg-blue-50'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${link.highlight ? 'text-blue-600 animate-pulse' : ''}`} />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Buttons */}
            <div className="hidden lg:flex items-center gap-2">
              {/* Notifications Button */}
              <button
                onClick={() => {
                  setIsNotificationModalOpen(true);
                  setHasNewAlert(false);
                }}
                className="relative p-2 rounded-xl text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                title={isTamil ? "அரசு அறிவிப்புகள்" : "Government Notifications"}
              >
                <Bell className="w-4 h-4" />
                {hasNewAlert && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white animate-pulse" />
                )}
              </button>

              {/* Voice Shortcut Button */}
              <button
                onClick={() => setIsVoiceModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm hover:from-blue-700 hover:to-teal-700 transition-all active:scale-95"
                title={t.btnVoiceInput}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{isTamil ? "குரல் வழி AI" : "Voice AI"}</span>
              </button>

              {/* Profile or Login */}
              {isAuthenticated ? (
                <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                  <Link
                    to="/profile"
                    className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    title={t.navProfile}
                  >
                    <User className="w-4 h-4" />
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="p-1.5 rounded-lg text-purple-700 hover:bg-purple-50"
                      title={t.navAdmin}
                    >
                      <Shield className="w-4 h-4" />
                    </Link>
                  )}
                  <button
                    onClick={logout}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title={t.navLogout}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t.navLogin}</span>
                </Link>
              )}
            </div>

            {/* Mobile Menu & Voice & Notification Buttons */}
            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                onClick={() => {
                  setIsNotificationModalOpen(true);
                  setHasNewAlert(false);
                }}
                className="relative p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                aria-label="Open notifications"
              >
                <Bell className="w-5 h-5" />
                {hasNewAlert && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white animate-pulse" />
                )}
              </button>
              <button
                onClick={() => setIsVoiceModalOpen(true)}
                className="p-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100"
                aria-label="Open voice input"
              >
                <Mic className="w-5 h-5" />
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Toggle navigation menu"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-6 space-y-1 animate-fade-in shadow-xl">
            {/* Mobile District Selector */}
            <div className="p-2.5 mb-2 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                {isTamil ? "மாவட்டத் தேர்வு (District Select):" : "Select District:"}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setSelectedDistrict('ramanathapuram');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center transition-all ${
                    selectedDistrict === 'ramanathapuram'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {isTamil ? "ராமநாதபுரம்" : "Ramanathapuram"}
                </button>
                <button
                  onClick={() => {
                    setSelectedDistrict('nagapattinam');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center transition-all ${
                    selectedDistrict === 'nagapattinam'
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {isTamil ? "நாகப்பட்டினம்" : "Nagapattinam"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
              <span className="text-xs text-slate-500 font-medium">
                {isTamil ? "மெனு & சேவைகள்" : "Menu & Services"}
              </span>
              <button
                onClick={toggleLanguage}
                className="px-2.5 py-1 text-xs font-semibold rounded bg-slate-100 text-blue-700"
              >
                {interfaceLanguage === 'ta' ? 'Switch to English' : 'தமிழுக்கு மாறுக'}
              </button>
            </div>

            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    location.pathname === link.to
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4 text-slate-500" />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 font-medium"
                  >
                    <User className="w-4 h-4" />
                    <span>{t.navProfile} ({user?.full_name})</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-purple-700 font-semibold"
                    >
                      <Shield className="w-4 h-4" />
                      <span>{t.navAdmin}</span>
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.navLogout}</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-sm font-bold bg-blue-700 text-white rounded-xl"
                >
                  {t.navLogin}
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Voice Assistant Modal */}
      <VoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSendTranscript={(transcript, voiceLang) => {
          // Navigate to chat with prompt
          window.location.href = `/chat?prompt=${encodeURIComponent(transcript)}&voice_lang=${voiceLang}`;
        }}
      />

      {/* Government Alerts & Push Notifications Modal */}
      <NotificationModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
      />
    </>
  );
};
