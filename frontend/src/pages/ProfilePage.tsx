import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage, ResponseLangMode, VoiceInputLang } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useDistrict, DistrictId, DISTRICT_CONFIGS } from '../context/DistrictContext';
import { api } from '../services/api';
import { UserProfile, UserPreference } from '../types';
import {
  User,
  ShieldCheck,
  Settings2,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  MapPin,
  Wheat,
  Fish,
  GraduationCap,
  HeartHandshake,
  Languages,
  Volume2,
  Info
} from 'lucide-react';

const RAMNAD_TALUKS = [
  { key: 'Ramanathapuram', en: 'Ramanathapuram', ta: 'ராமநாதபுரம்' },
  { key: 'Rameswaram', en: 'Rameswaram', ta: 'ராமேஸ்வரம்' },
  { key: 'Paramakudi', en: 'Paramakudi', ta: 'பரமக்குடி' },
  { key: 'Mudukulathur', en: 'Mudukulathur', ta: 'முதுகுளத்தூர்' },
  { key: 'Kamuthi', en: 'Kamuthi', ta: 'கமுதி' },
  { key: 'Kadaladi', en: 'Kadaladi', ta: 'கடலாடி' },
  { key: 'Thiruvadanai', en: 'Thiruvadanai', ta: 'திருவாடானை' },
  { key: 'Kilakarai', en: 'Kilakarai', ta: 'கீழக்கரை' },
  { key: 'Rajasingamangalam', en: 'Rajasingamangalam (RS Mangalam)', ta: 'ராஜசிங்கமங்கலம் (ஆர்.எஸ். மங்கலம்)' }
];

export const ProfilePage: React.FC = () => {
  const {
    t,
    isTamil,
    interfaceLanguage,
    setInterfaceLanguage,
    responseLanguageMode,
    setResponseLanguageMode,
    voiceInputLanguage,
    setVoiceInputLanguage,
    autoReadAloud,
    setAutoReadAloud
  } = useLanguage();

  const { user, isAuthenticated, isLoading: authLoading, updateProfile, updatePreferences, deleteAccount, logout } = useAuth();
  const { currentDistrict, selectedDistrict, setSelectedDistrict, districtList } = useDistrict();
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [backendUrlInput, setBackendUrlInput] = useState<string>(() => localStorage.getItem('rmd_backend_url') || '');

  // Profile Form State
  const [profileForm, setProfileForm] = useState<Partial<UserProfile>>({
    taluk: currentDistrict.taluks[0]?.key || 'Ramanathapuram',
    district: currentDistrict.name_en,
    gender: '',
    age: undefined,
    social_category: '',
    occupation: '',
    annual_income: undefined,
    is_farmer: false,
    land_holding_acres: 0,
    is_fisherman: false,
    is_student: false,
    education_level: '',
    is_differently_abled: false,
    disability_percentage: 0
  });

  useEffect(() => {
    if (user?.profile) {
      setProfileForm({
        taluk: user.profile.taluk || currentDistrict.taluks[0]?.key || 'Ramanathapuram',
        district: user.profile.district || currentDistrict.name_en,
        gender: user.profile.gender || '',
        age: user.profile.age,
        social_category: user.profile.social_category || '',
        occupation: user.profile.occupation || '',
        annual_income: user.profile.annual_income,
        is_farmer: user.profile.is_farmer || false,
        land_holding_acres: user.profile.land_holding_acres || 0,
        is_fisherman: user.profile.is_fisherman || false,
        is_student: user.profile.is_student || false,
        education_level: user.profile.education_level || '',
        is_differently_abled: user.profile.is_differently_abled || false,
        disability_percentage: user.profile.disability_percentage || 0
      });
    }
  }, [user]);

  const handleProfileChange = (key: keyof UserProfile, val: any) => {
    setProfileForm(prev => ({ ...prev, [key]: val }));
    setSuccessMsg(null);
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      await updateProfile(profileForm);
      await updatePreferences({
        interface_language: interfaceLanguage,
        response_language_mode: responseLanguageMode,
        voice_input_language: voiceInputLanguage,
        auto_read_aloud: autoReadAloud
      });
      localStorage.setItem('rmd_user_profile', JSON.stringify(profileForm));
      setSuccessMsg(isTamil ? 'சுயவிவரம் மற்றும் அமைப்புகள் வெற்றிகரமாக சேமிக்கப்பட்டன!' : 'Profile and preferences successfully saved!');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || (isTamil ? 'சேமிப்பதில் பிழை ஏற்பட்டது.' : 'Failed to save profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      logout();
      navigate('/');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete account');
      setIsDeleting(false);
      setDeleteConfirmOpen(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Top Header Card */}
        <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center border-2 border-amber-400">
                <User className="w-8 h-8 text-amber-300" />
              </div>
              <div>
                <h1 className="text-2xl font-bold font-tamil">
                  {isAuthenticated ? (user?.full_name || 'Citizen User') : (isTamil ? 'விருந்தினர் சுயவிவரம்' : 'Guest Citizen Profile')}
                </h1>
                <p className="text-slate-300 text-sm flex items-center gap-2">
                  <span>{user?.email || (isTamil ? 'பதிவு செய்யப்படாத பயனர்' : 'Unregistered User')}</span>
                  {user?.role === 'admin' && (
                    <span className="bg-amber-500/20 text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded text-xs font-semibold">
                      Admin
                    </span>
                  )}
                </p>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-lg font-semibold text-sm transition shadow"
                >
                  {isTamil ? 'உள்நுழையவும்' : 'Sign In'}
                </Link>
                <Link
                  to="/register"
                  className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  {isTamil ? 'பதிவு செய்க' : 'Register'}
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Privacy & No Aadhaar Notice */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-900 flex items-start gap-3 text-sm">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">{isTamil ? 'பாதுகாப்பு மற்றும் தனியுரிமை உறுதிமொழி:' : 'Privacy & Security Guarantee:'}</span>{' '}
            {isTamil
              ? 'இந்த தளம் ஆதார் எண், வங்கி கணக்கு எண் அல்லது OTP போன்ற ரகசிய விவரங்களை ஒருபோதும் கேட்காது. நீங்கள் உள்ளிடும் விவரங்கள் அரசு நலத்திட்ட தகுதியை கணக்கிட மட்டுமே பயன்படுத்தப்படும்.'
              : 'This portal never asks for Aadhaar numbers, bank passwords, or OTPs. Demographic details are used solely to determine potential eligibility for Tamil Nadu and Central welfare schemes.'}
          </div>
        </div>

        {/* Feedback alerts */}
        {successMsg && (
          <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-4 rounded-xl flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0" />
            <span className="text-sm font-medium">{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="bg-red-50 border border-red-300 text-red-800 p-4 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <span className="text-sm font-medium">{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveAll} className="space-y-6">

          {/* Section 1: Demographics & Ramanathapuram Location */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <MapPin className="w-5 h-5 text-blue-700" />
              <h2 className="text-lg font-bold text-slate-900 font-tamil">
                {isTamil ? '1. இருப்பிடம் மற்றும் அடிப்படை விவரங்கள்' : '1. Location & Basic Demographics'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* District */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'மாவட்டம்' : 'District'}
                </label>
                <select
                  value={selectedDistrict}
                  onChange={e => {
                    const newDist = e.target.value as DistrictId;
                    setSelectedDistrict(newDist);
                    handleProfileChange('district', DISTRICT_CONFIGS[newDist]?.name_en || 'Ramanathapuram');
                    handleProfileChange('taluk', DISTRICT_CONFIGS[newDist]?.taluks[0]?.key || '');
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold"
                >
                  {districtList.map(d => (
                    <option key={d.id} value={d.id}>
                      {isTamil ? d.name_ta : d.name_en}
                    </option>
                  ))}
                </select>
              </div>

              {/* Taluk */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'வட்டாரம் / தாலுகா' : `Taluk (${currentDistrict.name_en})`}
                </label>
                <select
                  value={profileForm.taluk || currentDistrict.taluks[0]?.key}
                  onChange={e => handleProfileChange('taluk', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  {currentDistrict.taluks.map(t => (
                    <option key={t.key} value={t.key}>
                      {isTamil ? t.ta : t.en}
                    </option>
                  ))}
                </select>
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'வயது' : 'Age (Years)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  placeholder="e.g. 28"
                  value={profileForm.age || ''}
                  onChange={e => handleProfileChange('age', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'பாலினம்' : 'Gender'}
                </label>
                <select
                  value={profileForm.gender || ''}
                  onChange={e => handleProfileChange('gender', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">{isTamil ? '-- தேர்ந்தெடுக்கவும் --' : '-- Select Gender --'}</option>
                  <option value="male">{isTamil ? 'ஆண் (Male)' : 'Male'}</option>
                  <option value="female">{isTamil ? 'பெண் (Female)' : 'Female'}</option>
                  <option value="transgender">{isTamil ? 'திருநங்கை / திருநம்பி (Transgender)' : 'Transgender'}</option>
                  <option value="prefer_not_to_say">{isTamil ? 'குறிப்பிட விரும்பவில்லை' : 'Prefer not to say'}</option>
                </select>
              </div>

              {/* Social Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'சமூக பிரிவு (Social Category)' : 'Social Category (Community)'}
                </label>
                <select
                  value={profileForm.social_category || ''}
                  onChange={e => handleProfileChange('social_category', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">{isTamil ? '-- தேர்ந்தெடுக்கவும் --' : '-- Select Category --'}</option>
                  <option value="General">{isTamil ? 'பொதுப் பிரிவு (OC / General)' : 'General / OC'}</option>
                  <option value="BC">{isTamil ? 'பிற்படுத்தப்பட்டோர் (BC)' : 'Backward Class (BC)'}</option>
                  <option value="MBC">{isTamil ? 'மிகவும் பிற்படுத்தப்பட்டோர் (MBC/DNC)' : 'Most Backward Class (MBC/DNC)'}</option>
                  <option value="SC">{isTamil ? 'ஆதிதிராவிடர் (SC)' : 'Scheduled Caste (SC)'}</option>
                  <option value="ST">{isTamil ? 'பழங்குடியினர் (ST)' : 'Scheduled Tribe (ST)'}</option>
                </select>
              </div>

              {/* Annual Income */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'ஆண்டு குடும்ப வருமானம் (₹)' : 'Annual Family Income (₹)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="e.g. 72000"
                  value={profileForm.annual_income || ''}
                  onChange={e => handleProfileChange('annual_income', e.target.value ? parseFloat(e.target.value) : undefined)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Primary Occupation */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'முக்கிய தொழில்' : 'Primary Occupation'}
                </label>
                <select
                  value={profileForm.occupation || ''}
                  onChange={e => {
                    const occ = e.target.value;
                    handleProfileChange('occupation', occ);
                    if (occ === 'farmer') handleProfileChange('is_farmer', true);
                    if (occ === 'fisherman') handleProfileChange('is_fisherman', true);
                    if (occ === 'student') handleProfileChange('is_student', true);
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">{isTamil ? '-- தேர்ந்தெடுக்கவும் --' : '-- Select Occupation --'}</option>
                  <option value="farmer">{isTamil ? 'விவசாயி / உழவர்' : 'Farmer / Cultivator'}</option>
                  <option value="fisherman">{isTamil ? 'மீனவர் / மீன்பிடி தொழில்' : 'Fisherman / Fisherwoman'}</option>
                  <option value="student">{isTamil ? 'மாணவர் / மாணவி' : 'Student'}</option>
                  <option value="daily_wage">{isTamil ? 'தினக்கூலி தொழிலாளி (100 நாள் வேலை / கூலி)' : 'Daily Wage / MGNREGA'}</option>
                  <option value="self_employed">{isTamil ? 'சுயதொழில் / சிறு வணிகம்' : 'Self-Employed / MSME'}</option>
                  <option value="unemployed">{isTamil ? 'வேலை தேடுபவர்' : 'Unemployed Youth'}</option>
                  <option value="private">{isTamil ? 'தனியார் துறை பணியாளர்' : 'Private Sector'}</option>
                  <option value="homemaker">{isTamil ? 'இல்லத்தரசி (குடும்பத் தலைவி)' : 'Homemaker'}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Specific Occupation & Welfare Attributes */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Wheat className="w-5 h-5 text-amber-700" />
              <h2 className="text-lg font-bold text-slate-900 font-tamil">
                {isTamil ? '2. தொழில் மற்றும் சிறப்பு தகுதிகள்' : '2. Occupation & Specific Eligibility Attributes'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Farmer Toggle Card */}
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wheat className="w-5 h-5 text-amber-600" />
                    <span className="font-semibold text-slate-800 text-sm font-tamil">
                      {isTamil ? 'விவசாயி / வேளாண் தொழில்' : 'Farmer / Agriculture'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(profileForm.is_farmer)}
                    onChange={e => handleProfileChange('is_farmer', e.target.checked)}
                    className="w-5 h-5 text-amber-600 rounded focus:ring-amber-500 cursor-pointer"
                  />
                </div>

                {profileForm.is_farmer && (
                  <div className="pt-2 border-t border-amber-200/60">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isTamil ? 'நிலப்பரப்பு (ஏக்கரில்)' : 'Land Holding (in Acres)'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="e.g. 2.5"
                      value={profileForm.land_holding_acres || ''}
                      onChange={e => handleProfileChange('land_holding_acres', e.target.value ? parseFloat(e.target.value) : 0)}
                      className="w-full px-3 py-1.5 bg-white border border-amber-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                    <span className="text-[11px] text-amber-800 mt-1 block">
                      {isTamil
                        ? '2.5 ஏக்கர் வரை: குறு விவசாயி (100% சொட்டுநீர் மானியம்), 5 வரை: சிறு விவசாயி.'
                        : 'Up to 2.5 acres: Marginal farmer (100% drip subsidy), up to 5 acres: Small farmer.'}
                    </span>
                  </div>
                )}
              </div>

              {/* Fisherman Toggle Card */}
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Fish className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-slate-800 text-sm font-tamil">
                      {isTamil ? 'கடல் மீன்பிடி / மீனவர் நல வாரியம்' : 'Fisherman / Coastal Welfare'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(profileForm.is_fisherman)}
                    onChange={e => handleProfileChange('is_fisherman', e.target.checked)}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                  />
                </div>
                {profileForm.is_fisherman && (
                  <p className="text-xs text-blue-800">
                    {isTamil
                      ? 'மீன்பிடி தடைக்கால நிவாரணம் (₹8,000) மற்றும் குறைந்தகால நிவாரணம் (₹6,000) தகுதிகளை சோதிக்க உதவும்.'
                      : 'Helps evaluate eligibility for Fishing Ban Relief (₹8,000) and Lean Period Relief (₹6,000).'}
                  </p>
                )}
              </div>

              {/* Student Toggle Card */}
              <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-indigo-600" />
                    <span className="font-semibold text-slate-800 text-sm font-tamil">
                      {isTamil ? 'பள்ளி / கல்லூரி மாணவர்' : 'Student Status'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(profileForm.is_student)}
                    onChange={e => handleProfileChange('is_student', e.target.checked)}
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
                  />
                </div>

                {profileForm.is_student && (
                  <div className="pt-2 border-t border-indigo-200/60">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isTamil ? 'கல்வி நிலை' : 'Education Level'}
                    </label>
                    <select
                      value={profileForm.education_level || ''}
                      onChange={e => handleProfileChange('education_level', e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-indigo-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="">{isTamil ? '-- கல்வி நிலை --' : '-- Education Level --'}</option>
                      <option value="school_primary">{isTamil ? 'தொடக்கப் பள்ளி (1-5)' : 'Primary School (1-5)'}</option>
                      <option value="school_secondary">{isTamil ? 'உயர்நிலை / மேல்நிலை (6-12)' : 'High / Higher Secondary (6-12)'}</option>
                      <option value="diploma">{isTamil ? 'பட்டயப்படிப்பு (Diploma / ITI)' : 'Diploma / ITI'}</option>
                      <option value="undergraduate">{isTamil ? 'இளங்கலை பட்டப்படிப்பு (UG)' : 'Undergraduate (UG)'}</option>
                      <option value="postgraduate">{isTamil ? 'முதுகலை பட்டப்படிப்பு (PG / Research)' : 'Postgraduate (PG / PhD)'}</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Disability Card */}
              <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="w-5 h-5 text-purple-600" />
                    <span className="font-semibold text-slate-800 text-sm font-tamil">
                      {isTamil ? 'மாற்றுத்திறனாளி' : 'Differently Abled (PwD)'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(profileForm.is_differently_abled)}
                    onChange={e => handleProfileChange('is_differently_abled', e.target.checked)}
                    className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                  />
                </div>

                {profileForm.is_differently_abled && (
                  <div className="pt-2 border-t border-purple-200/60">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isTamil ? 'ஊனத்தின் சதவீதம் (%)' : 'Disability Percentage (%)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="e.g. 40"
                      value={profileForm.disability_percentage || ''}
                      onChange={e => handleProfileChange('disability_percentage', e.target.value ? parseInt(e.target.value) : 0)}
                      className="w-full px-3 py-1.5 bg-white border border-purple-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Section 3: Bilingual & Voice Preferences */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Languages className="w-5 h-5 text-indigo-700" />
              <h2 className="text-lg font-bold text-slate-900 font-tamil">
                {isTamil ? '3. மொழி & குரல் விருப்பத்தேர்வுகள்' : '3. Language & Voice Preferences'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Interface Language */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'இடைமுக மொழி (Interface Language)' : 'Interface Language'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setInterfaceLanguage('ta')}
                    className={`py-2 px-3 rounded-lg text-sm font-semibold border transition ${
                      interfaceLanguage === 'ta'
                        ? 'bg-blue-900 text-white border-blue-900 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    தமிழ் (Tamil)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInterfaceLanguage('en')}
                    className={`py-2 px-3 rounded-lg text-sm font-semibold border transition ${
                      interfaceLanguage === 'en'
                        ? 'bg-blue-900 text-white border-blue-900 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              {/* AI Response Language Mode */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'AI பதிலளிக்கும் மொழி முறை' : 'AI Response Language Mode'}
                </label>
                <select
                  value={responseLanguageMode}
                  onChange={e => setResponseLanguageMode(e.target.value as ResponseLangMode)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="match_input">{t.aiModeMatch}</option>
                  <option value="ta">{t.aiModeTamil}</option>
                  <option value="en">{t.aiModeEnglish}</option>
                  <option value="interface">{t.aiModeInterface}</option>
                </select>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  {isTamil
                    ? 'கேள்வி கேட்கப்பட்ட மொழியிலேயே பதிலளிக்க அல்லது எப்போதும் தமிழில் அளிக்க தேர்ந்தெடுக்கவும்.'
                    : 'Configure whether the AI replies in question language or always in Tamil.'}
                </span>
              </div>

              {/* Voice Input Language (Independent of UI) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'குரல் உள்ளீட்டு மொழி (Speech-to-Text)' : 'Voice Input Language'}
                </label>
                <select
                  value={voiceInputLanguage}
                  onChange={e => setVoiceInputLanguage(e.target.value as VoiceInputLang)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="ta-IN">தமிழ் (ta-IN - Tamil India)</option>
                  <option value="en-IN">English (en-IN - Indian English)</option>
                  <option value="en-US">English (en-US - US English)</option>
                </select>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  {isTamil
                    ? 'இடைமுக மொழியிலிருந்து முற்றிலும் தனித்தன்மை வாய்ந்தது.'
                    : 'Independent of your UI language setting.'}
                </span>
              </div>

              {/* Auto Read Aloud */}
              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50">
                <div>
                  <span className="text-sm font-semibold text-slate-800 font-tamil block">
                    {isTamil ? 'தானியங்கி வாசிப்பு (Auto Read Aloud)' : 'Auto Read Aloud'}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {isTamil ? 'AI பதில்களை தானாக குரலில் வாசிக்கச் செய்க' : 'Automatically speak out AI responses'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={autoReadAloud}
                  onChange={e => setAutoReadAloud(e.target.checked)}
                  className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
                />
              </div>

            </div>
          </div>

          {/* Network & Offline Mode Configuration */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
                <Settings2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  {isTamil ? 'இணைப்பு முறை & ஆஃப்லைன் தகவல் (App Mode)' : 'Connection & Embedded Datasets'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isTamil
                    ? '17 நலத்திட்டங்கள், 15 அரசு அலுவலகங்கள், 8 இ-சேவை சேவைகள் அனைத்தும் ஆஃப்லைனில் உங்கள் மொபைலிலேயே இயங்கும்.'
                    : '17 schemes, 15 departments, and 8 e-Sevai services are embedded directly in this app for offline use.'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isTamil ? 'நேரலை சர்வர் முகவரி (விருப்பத்தேர்வு)' : 'Optional Backend Server IP (e.g. http://192.168.1.5:8000)'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={backendUrlInput}
                    onChange={e => setBackendUrlInput(e.target.value)}
                    placeholder="http://192.168.1.X:8000"
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (backendUrlInput.trim()) {
                        localStorage.setItem('rmd_backend_url', backendUrlInput.trim());
                        alert(isTamil ? 'சர்வர் முகவரி சேமிக்கப்பட்டது!' : 'Server URL saved!');
                      } else {
                        localStorage.removeItem('rmd_backend_url');
                        alert(isTamil ? 'உள்ளமைக்கப்பட்ட ஆஃப்லைன் பயன்முறைக்கு மாற்றப்பட்டது!' : 'Switched to embedded standalone offline mode!');
                      }
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg"
                  >
                    {isTamil ? 'சேமி' : 'Save'}
                  </button>
                </div>
                <span className="text-[11px] text-emerald-600 font-medium mt-1 block">
                  ✓ {isTamil ? 'ஆஃப்லைன் டேட்டா தானாகவே பாதுகாப்பாக பயன்பாட்டிற்கு தயாராக உள்ளது.' : 'Verified offline datasets are pre-loaded and ready.'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-6 py-2.5 rounded-xl shadow-md transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? (isTamil ? 'சேமிக்கப்படுகிறது...' : 'Saving...') : (isTamil ? 'சுயவிவரத்தை சேமிக்க' : 'Save Profile')}</span>
            </button>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 px-4 py-2 rounded-xl text-sm font-medium transition"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isTamil ? 'கணக்கை நீக்குக' : 'Delete Account'}</span>
              </button>
            )}
          </div>
        </form>

        {/* Delete Confirmation Modal */}
        {deleteConfirmOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-3 text-red-600">
                <AlertCircle className="w-6 h-6" />
                <h3 className="text-lg font-bold">
                  {isTamil ? 'கணக்கை நிரந்தரமாக நீக்கவா?' : 'Delete Account Permanently?'}
                </h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isTamil
                  ? 'உங்கள் கணக்கு மற்றும் சேமிக்கப்பட்ட தகவல்கள் அனைத்தும் நிரந்தரமாக நீக்கப்படும். இந்த செயலை மீட்டமைக்க முடியாது.'
                  : 'Your account and all saved data will be deleted permanently. This action cannot be undone.'}
              </p>
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmOpen(false)}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100 text-sm font-medium"
                >
                  {isTamil ? 'ரத்து செய்க' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow"
                >
                  {isDeleting ? (isTamil ? 'நீக்கப்படுகிறது...' : 'Deleting...') : (isTamil ? 'ஆம், நீக்கு' : 'Yes, Delete')}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
