export interface Translations {
  appName: string;
  appTagline: string;
  districtName: string;
  navHome: string;
  navAssistant: string;
  navSchemes: string;
  navServices: string;
  navAgriculture: string;
  navFisheries: string;
  navGrievance: string;
  navDisaster: string;
  navSaved: string;
  navProfile: string;
  navAdmin: string;
  navLogin: string;
  navLogout: string;
  
  // Common Buttons & Actions
  searchPlaceholder: string;
  filterAll: string;
  btnExplore: string;
  btnCheckEligibility: string;
  btnSaveScheme: string;
  btnSaved: string;
  btnApplyOnline: string;
  btnViewDetails: string;
  btnBack: string;
  btnSubmit: string;
  btnCancel: string;
  btnSend: string;
  btnVoiceInput: string;
  btnClear: string;
  btnRetry: string;
  
  // Eligibility Badges
  eligibleLabel: string;
  needsInfoLabel: string;
  ineligibleLabel: string;
  disclaimerText: string;
  
  // Dashboard & Sections
  welcomeTitle: string;
  welcomeSubtitle: string;
  chooseLanguage: string;
  featuredSchemes: string;
  emergencyAlertTitle: string;
  quickServices: string;
  
  // AI Assistant
  aiChatPlaceholder: string;
  aiSuggestedPrompt1: string;
  aiSuggestedPrompt2: string;
  aiSuggestedPrompt3: string;
  aiListening: string;
  aiProcessing: string;
  aiSpeaking: string;
  aiVerifiedSource: string;
  aiResponseMode: string;
  aiModeMatch: string;
  aiModeTamil: string;
  aiModeEnglish: string;
  aiModeInterface: string;
  aiVoiceLangPrompt: string;
  
  // Categories
  catAll: string;
  catAgri: string;
  catFish: string;
  catWomen: string;
  catEdu: string;
  catEmp: string;
  catPension: string;
  catDisability: string;
  catHousing: string;
  catHealth: string;
  catBusiness: string;
  catEsevai: string;
  
  // Agriculture & Fisheries
  agriTitle: string;
  agriSubtitle: string;
  fishTitle: string;
  fishSubtitle: string;
  munduChilliTitle: string;
  fishingBanReliefTitle: string;
  
  // Grievance & Disaster
  grievanceTitle: string;
  grievanceSubtitle: string;
  disasterTitle: string;
  disasterSubtitle: string;
  deocNumber: string;
  cmHelplineNumber: string;
}

export const translations: Record<'ta' | 'en', Translations> = {
  ta: {
    appName: "முகவை 360 (Mugavai 360)",
    appTagline: "ராமநாதபுரம் மாவட்ட குடிமக்கள் நலத்திட்ட வழிகாட்டி & AI சேவை",
    districtName: "ராமநாதபுரம் மாவட்டம்",
    navHome: "முகப்பு",
    navAssistant: "AI உதவியாளர்",
    navSchemes: "நலத்திட்டங்கள்",
    navServices: "இ-சேவை & அலுவலகங்கள்",
    navAgriculture: "வேளாண்மை",
    navFisheries: "மீன்வளம்",
    navGrievance: "குறைதீர்ப்பு (1100)",
    navDisaster: "பேரிடர் & அவசரம் (1077)",
    navSaved: "சேமித்தவை",
    navProfile: "சுயவிவரம்",
    navAdmin: "நிர்வாகம்",
    navLogin: "உள்நுழை",
    navLogout: "வெளியேறு",
    
    searchPlaceholder: "திட்டம், சான்றிதழ், பயிர், நிவாரணம் பற்றி தேடுங்கள்...",
    filterAll: "அனைத்தும்",
    btnExplore: "திட்டங்களை காண்க",
    btnCheckEligibility: "தகுதியை சரிபார்க்க",
    btnSaveScheme: "திட்டத்தை சேமி",
    btnSaved: "சேமிக்கப்பட்டது",
    btnApplyOnline: "அரசு தளத்தில் விண்ணப்பிக்க",
    btnViewDetails: "முழு விபரம்",
    btnBack: "பின்னே செல்",
    btnSubmit: "சமர்ப்பிக்க",
    btnCancel: "ரத்து செய்",
    btnSend: "அனுப்பு",
    btnVoiceInput: "குரல் வழி பேசுங்கள்",
    btnClear: "அழி",
    btnRetry: "மீண்டும் முயற்சி செய்",
    
    eligibleLabel: "பயன்பெற வாய்ப்புள்ளது",
    needsInfoLabel: "கூடுதல் விவரங்கள் தேவை",
    ineligibleLabel: "தற்போது பொருந்தவில்லை",
    disclaimerText: "இறுதித் தகுதி, விண்ணப்ப ஒப்புதல் மற்றும் நிதி வழங்கல் ஆகியவை சம்பந்தப்பட்ட அரசுத் துறையினரால் அசல் ஆவணங்களை ஆய்வு செய்த பிறகே முடிவு செய்யப்படும்.",
    
    welcomeTitle: "முகவை 360 (Mugavai 360) — குடிமக்கள் சேவை போர்டல்",
    welcomeSubtitle: "தமிழ்நாட்டின் முன்னோடி இருமொழி AI உதவியாளர் — அரசு நலத்திட்டங்கள், இ-சேவை, விவசாயம், மீன்வளம் மற்றும் அவசர உதவிகளை எளிய தமிழில் அறிந்து கொள்ளுங்கள்.",
    chooseLanguage: "உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுக்கவும் / Choose Interface Language",
    featuredSchemes: "முக்கிய அரசு நலத்திட்டங்கள்",
    emergencyAlertTitle: "மாவட்ட பேரிடர் மேலாண்மை அறிவிப்பு",
    quickServices: "விரைவு இ-சேவை சான்றிதழ்கள்",
    
    aiChatPlaceholder: "உங்கள் கேள்வியை தமிழில் அல்லது ஆங்கிலத்தில் தட்டச்சு செய்யவும் அல்லது குரல் மூலம் கேளுங்கள்...",
    aiSuggestedPrompt1: "மகளிர் உரிமைத் திட்டத்திற்கு தகுதி என்ன?",
    aiSuggestedPrompt2: "மீன்பிடி தடைக்கால ₹8,000 நிவாரணம் பெறுவது எப்படி?",
    aiSuggestedPrompt3: "ராமநாதபுரம் முண்டு மிளகாய் சொட்டுநீர் பாசன மானியம் விபரம்",
    aiListening: "கேட்கிறது... பேசுங்கள்...",
    aiProcessing: "சரிபார்க்கப்பட்ட அரசு தரவுகளை ஆய்வு செய்கிறது...",
    aiSpeaking: "பதிலை வாசிக்கிறது...",
    aiVerifiedSource: "அதிகாரப்பூர்வ சரிபார்க்கப்பட்ட மூலம்",
    aiResponseMode: "பதில் மொழி முறை",
    aiModeMatch: "கேட்ட மொழியிலேயே பதில்",
    aiModeTamil: "எப்போதும் தமிழ்",
    aiModeEnglish: "எப்போதும் ஆங்கிலம்",
    aiModeInterface: "இடைமுக மொழிப்படி",
    aiVoiceLangPrompt: "குரல் உள்ளீடு மொழி (இடைமுக மொழியிலிருந்து தனிப்பட்டது)",
    
    catAll: "அனைத்து துறைகள்",
    catAgri: "வேளாண்மை & உழவர்",
    catFish: "மீன்வளம் & கடலோரம்",
    catWomen: "மகளிர் & குழந்தைகள்",
    catEdu: "கல்வி & உதவித்தொகை",
    catEmp: "வேலைவாய்ப்பு & பயிற்சி",
    catPension: "முதியோர் & ஓய்வூதியம்",
    catDisability: "மாற்றுத்திறனாளிகள்",
    catHousing: "கனவு இல்லம் & வீடுகள்",
    catHealth: "மருத்துவம் (CMCHIS)",
    catBusiness: "சிறு வணிகம் & தொழில்",
    catEsevai: "இ-சேவை & ரேஷன் கார்டு",
    
    agriTitle: "ராமநாதபுரம் உழவர் நலன் & வேளாண்மை வழிகாட்டி",
    agriSubtitle: "முண்டு மிளகாய் புவிசார் குறியீடு சிறப்பு மானியங்கள், PM-KISAN, பயிர் காப்பீடு (PMFBY), மற்றும் 100% சொட்டுநீர் பாசன உதவிகள்.",
    fishTitle: "ராமநாதபுரம் கடலோர மீனவர் நலன் & பாதுகாப்பு",
    fishSubtitle: "ராமேஸ்வரம், பாம்பன், மண்டபம், கீழக்கரை, தொண்டி மீனவர்களுக்கான தடைக்கால நிவாரணம் ₹8,000, என்ஜின் மானியம், மற்றும் அவசர கடல் உதவி 1093.",
    munduChilliTitle: "ராமநாதபுரம் முண்டு மிளகாய் சிறப்பு மேம்பாட்டு திட்டம் (GI Tag)",
    fishingBanReliefTitle: "மீன்பிடி தடைக்கால நிவாரண உதவி ₹8,000",
    
    grievanceTitle: "பொதுமக்கள் குறைதீர்ப்பு வழிகாட்டி & மனுக்கள்",
    grievanceSubtitle: "முதல்வரின் முகவரி (CM Helpline 1100) & மாவட்ட ஆட்சியர் திங்கட்கிழமை மக்கள் குறைதீர்க்கும் நாள்.",
    disasterTitle: "மாவட்ட பேரிடர் மேலாண்மை & அவசர எண்கள்",
    disasterSubtitle: "ராமநாதபுரம் மாவட்ட அவசர கட்டுப்பாட்டு மையம் (1077) மற்றும் வானிலை பாதுகாப்பு ஆலோசனைகள்.",
    deocNumber: "1077 (மாவட்ட அவசர கட்டுப்பாட்டு மையம்)",
    cmHelplineNumber: "1100 (முதல்வரின் முகவரி கட்டணமில்லா உதவி எண்)"
  },
  en: {
    appName: "Mugavai 360",
    appTagline: "Ramanathapuram Citizen Welfare & AI Assistant (Mugavai 360)",
    districtName: "Ramanathapuram District",
    navHome: "Home",
    navAssistant: "AI Assistant",
    navSchemes: "Schemes",
    navServices: "Services & Offices",
    navAgriculture: "Agriculture",
    navFisheries: "Fisheries",
    navGrievance: "Grievance (1100)",
    navDisaster: "Disaster & Emergency (1077)",
    navSaved: "Saved Items",
    navProfile: "Profile",
    navAdmin: "Admin",
    navLogin: "Login",
    navLogout: "Logout",
    
    searchPlaceholder: "Search schemes, certificates, subsidies, crops, relief...",
    filterAll: "All",
    btnExplore: "Explore Schemes",
    btnCheckEligibility: "Check Eligibility",
    btnSaveScheme: "Save Scheme",
    btnSaved: "Saved",
    btnApplyOnline: "Apply on Official Portal",
    btnViewDetails: "Full Details",
    btnBack: "Back",
    btnSubmit: "Submit",
    btnCancel: "Cancel",
    btnSend: "Send",
    btnVoiceInput: "Speak (Voice)",
    btnClear: "Clear",
    btnRetry: "Retry",
    
    eligibleLabel: "Potentially Eligible",
    needsInfoLabel: "More Information Needed",
    ineligibleLabel: "Does Not Currently Match",
    disclaimerText: "Final eligibility, sanction, and fund disbursements are determined solely by the responsible Government Department after statutory verification of original records.",
    
    welcomeTitle: "Mugavai 360 — Ramanathapuram Citizen Portal",
    welcomeSubtitle: "Tamil-first bilingual AI assistant for residents of Ramanathapuram district — discover government welfare schemes, e-Sevai, agriculture, fisheries, and emergency advisories.",
    chooseLanguage: "Choose Interface Language / மொழியைத் தேர்ந்தெடுக்கவும்",
    featuredSchemes: "Featured Welfare Schemes",
    emergencyAlertTitle: "District Disaster Management Advisory",
    quickServices: "Quick e-Sevai Certificates",
    
    aiChatPlaceholder: "Ask a question in Tamil, English, or Tanglish, or use voice input...",
    aiSuggestedPrompt1: "What are the eligibility criteria for Kalaignar Magalir Urimai Thittam?",
    aiSuggestedPrompt2: "How can marine fishermen get the ₹8,000 fishing ban relief?",
    aiSuggestedPrompt3: "Subsidies available for Ramnad Mundu Chilli and micro-irrigation",
    aiListening: "Listening... speak now...",
    aiProcessing: "Retrieving verified government knowledge...",
    aiSpeaking: "Reading out answer...",
    aiVerifiedSource: "Official Verified Source",
    aiResponseMode: "Response Language Mode",
    aiModeMatch: "Reply in Language of Question",
    aiModeTamil: "Always Tamil",
    aiModeEnglish: "Always English",
    aiModeInterface: "Use Interface Language",
    aiVoiceLangPrompt: "Voice Input Language (Independent of UI Language)",
    
    catAll: "All Categories",
    catAgri: "Agriculture & Farmers",
    catFish: "Fisheries & Marine",
    catWomen: "Women & Children",
    catEdu: "Education & Scholarships",
    catEmp: "Employment & Skilling",
    catPension: "Senior Citizens & Pensions",
    catDisability: "Differently Abled",
    catHousing: "Dream Housing (Rural)",
    catHealth: "Health Care (CMCHIS)",
    catBusiness: "Micro & Small Business",
    catEsevai: "e-Sevai & Ration Card",
    
    agriTitle: "Ramanathapuram Farmer Welfare & Agriculture Guide",
    agriSubtitle: "GI-tagged Ramnad Mundu Chilli processing clusters, PM-KISAN, crop insurance (PMFBY), and 100% micro-irrigation subsidies.",
    fishTitle: "Ramanathapuram Marine Fisheries & Coastal Welfare",
    fishSubtitle: "Support for Rameswaram, Pamban, Mandapam, Kilakarai, Thondi fishers: ₹8,000 ban relief, boat motor replacement, and 1093 marine helpline.",
    munduChilliTitle: "Ramanathapuram Mundu Chilli GI Crop Cluster & Processing Scheme",
    fishingBanReliefTitle: "Marine Fishermen Fishing Ban Relief ₹8,000",
    
    grievanceTitle: "Public Grievance Redressal Guidance & Petitions",
    grievanceSubtitle: "Mudhalvarin Mugavari (CM Helpline 1100) & District Collector's Weekly Monday Grievance Redressal Day.",
    disasterTitle: "District Disaster Management & 24x7 Helplines",
    disasterSubtitle: "Ramanathapuram District Emergency Operation Centre (1077) and coastal weather advisories.",
    deocNumber: "1077 (District Emergency Operation Centre)",
    cmHelplineNumber: "1100 (CM Helpline Toll-free)"
  }
};
