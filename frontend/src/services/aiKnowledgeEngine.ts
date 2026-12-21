import { ChatMessage, ChatSource, Scheme, GovernmentServiceItem } from '../types';
import verifiedSchemesData from '../data/verified_schemes.json';
import verifiedServicesData from '../data/verified_services.json';
import verifiedDepartmentsData from '../data/verified_departments.json';

interface QueryPayload {
  message: string;
  session_id?: string;
  language_mode?: string;
  interface_language?: string;
  voice_input_lang?: string;
  district?: string;
}

export function generateSmartChatReply(payload: QueryPayload): ChatMessage {
  const rawMsg = payload.message || '';
  const msg = rawMsg.toLowerCase().trim();
  const district = (payload.district || localStorage.getItem('rmd_selected_district') || 'ramanathapuram').toLowerCase();
  const isNagapattinam = district === 'nagapattinam';

  // Language detection
  const hasTamilScript = /[\u0B80-\u0BFF]/.test(rawMsg);
  const tanglishWords = [
    'thittam', 'evvalavu', 'eppadi', 'thevai', 'panam', 'maniyam', 'magalir',
    'vivasaayi', 'meenavar', 'kudumbam', 'aavanam', 'solla', 'venum', 'theriyanum',
    'yaarukku', 'enna', 'ethana', 'muthalvar', 'arasu', 'urimai'
  ];
  const hasTanglish = tanglishWords.some(w => msg.includes(w));

  let isTa = false;
  if (payload.language_mode === 'ta') {
    isTa = true;
  } else if (payload.language_mode === 'en') {
    isTa = false;
  } else if (payload.language_mode === 'interface') {
    isTa = payload.interface_language === 'ta';
  } else {
    // match_input mode
    isTa = hasTamilScript || hasTanglish || payload.interface_language === 'ta';
  }

  const schemes = verifiedSchemesData as unknown as Scheme[];
  const services = verifiedServicesData as unknown as GovernmentServiceItem[];

  let content = '';
  let sources: ChatSource[] = [];
  let suggestedQuestions: string[] = [];

  // 1. Kalaignar Magalir Urimai Thittam (KMUT / 1000)
  if (
    msg.includes('magalir') || msg.includes('urimai') || msg.includes('kmut') ||
    msg.includes('மகளிர்') || msg.includes('உரிமை') || msg.includes('குடும்பத் தலைவி') ||
    (msg.includes('1000') && (msg.includes('woman') || msg.includes('பெண்') || msg.includes('thogai')))
  ) {
    if (isTa) {
      content = `### கலைஞர் மகளிர் உரிமைத் திட்டம் (KMUT) — முழு விபரம்

**1. திட்ட உதவி:**
• தகுதியான குடும்பத் தலைவிகளுக்கு மாதம் **₹1,000** வங்கிக் கணக்கில் நேரடியாக (DBT) செலுத்தப்படுகிறது.

**2. தகுதி வரம்புகள்:**
• குடும்ப அட்டைப்படி பெண் குடும்பத் தலைவியாக இருத்தல் வேண்டும் (வயது 21 பூர்த்தியடைந்திருக்க வேண்டும்).
• குடும்பத்தின் ஆண்டு வருமானம் **₹2.50 லட்சத்திற்குள்** இருக்க வேண்டும்.
• சொந்தமாக 5 ஏக்கர் புன்செய் அல்லது 2.5 ஏக்கர் நன்செய் நிலத்திற்கு மிகாமல் இருக்க வேண்டும்.
• ஆண்டு மின் நுகர்வு 3,600 யூனிட்டிற்குள் இருக்க வேண்டும்.

**3. தேவையான ஆவணங்கள்:**
• ஸ்மார்ட் குடும்ப அட்டை (Smart Ration Card)
• ஆதார் அட்டை (Aadhaar Card)
• ஆதார் இணைக்கப்பட்ட வங்கிக் கணக்கு புத்தகம் (Bank Passbook)
• மின் நுகர்வு அட்டை / பில்

**4. விண்ணப்பிக்கும் முறை & தீர்வு:**
• புதிய விண்ணப்பங்கள் அல்லது மேல்முறையீட்டிற்கு: அருகிலுள்ள அரசு இ-சேவை மையம் அல்லது தாலுகா வட்டாட்சியர் அலுவலகத்தை அணுகலாம்.
• அதிகாரப்பூர்வ இணையதளம்: [kmut.tn.gov.in](https://kmut.tn.gov.in/)`;
      suggestedQuestions = [
        "மகளிர் உரிமைத் தொகை மேல்முறையீடு செய்வது எப்படி?",
        "ரேஷன் கார்டில் குடும்பத் தலைவி பெயர் மாற்றுவது எப்படி?",
        "மாணவிகளுக்கான புதுமைப் பெண் திட்டம் விபரம்"
      ];
    } else {
      content = `### Kalaignar Magalir Urimai Thittam (KMUT) — Official Details

**1. Financial Assistance:**
• Direct basic income of **₹1,000 per month** transferred directly to the beneficiary's Aadhaar-seeded bank account via DBT.

**2. Key Eligibility Criteria:**
• Applicant must be female head of family recognized on the Smart Family Card (minimum age 21).
• Annual family income must not exceed **₹2,50,000**.
• Landholding must be under 2.5 acres of wetland or under 5 acres of dryland.
• Annual household electricity consumption must be below 3,600 units.

**3. Required Documents:**
• Smart Family Card (TNPDS)
• Aadhaar Card
• Aadhaar-linked Bank Passbook
• Recent Electricity Bill / Consumer Number

**4. Application & Appeals:**
• Applications and appeals can be processed through Arasu e-Sevai centres or the Tahsildar / RDO office.
• Official Portal: [kmut.tn.gov.in](https://kmut.tn.gov.in/)`;
      suggestedQuestions = [
        "How to appeal if KMUT application was rejected?",
        "How to change head of family in Smart Ration Card?",
        "Details on Pudhumai Penn scheme for college girls"
      ];
    }
    sources = [{
      title: "Tamil Nadu e-Governance Agency — KMUT Guidelines",
      source_url: "https://kmut.tn.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Social Welfare Department, TN"
    }];
  }

  // 2. PM-KISAN (விவசாயி 6000 / கிசான்)
  else if (
    msg.includes('pm kisan') || msg.includes('pmkisan') || msg.includes('kisan') ||
    msg.includes('கிசான்') || msg.includes('உழவர் நிதி') || msg.includes('விவசாய உதவி') ||
    (msg.includes('farmer') && msg.includes('6000')) || (msg.includes('விவசாயி') && msg.includes('2000'))
  ) {
    if (isTa) {
      content = `### பிரதான் மந்திரி கிசான் சம்மான் நிதி (PM-KISAN)

**1. திட்ட உதவி:**
• நிலம் வைத்துள்ள விவசாயிகளுக்கு ஆண்டுக்கு **₹6,000** நேரடி உதவி.
• தலா **₹2,000 வீதம் 3 தவணைகளாக** (ஏப்ரல்-ஜூலை, ஆகஸ்ட்-நவம்பர், டிசம்பர்-மார்ச்) வங்கிக் கணக்கில் வரவு வைக்கப்படுகிறது.

**2. தகுதிகள்:**
• சொந்தமாக சாகுபடி செய்யக்கூடிய பட்டா நிலம் உள்ள விவசாயிகள்.
• நில ஆவணங்கள் (பட்டா/சிட்டா) விவசாயியின் பெயரில் இருக்க வேண்டும்.

**3. கட்டாய நிபந்தனைகள்:**
• ஆதார் e-KYC சரிபார்ப்பு கட்டாயம்.
• வங்கிக் கணக்குடன் ஆதார் மற்றும் NPCI மேப்பிங் செய்யப்பட்டிருக்க வேண்டும்.

**4. விண்ணப்பிக்கும் முறை & உதவி:**
• இணையதளம்: [pmkisan.gov.in](https://pmkisan.gov.in/) அல்லது அருகிலுள்ள இ-சேவை மையம் / வேளாண்மை உதவி இயக்குநர் அலுவலகம்.
• ராமநாதபுரம் மாவட்ட வேளாண்மை இணை இயக்குநர் அலுவலகம்: ஆட்சியர் வளாகம், ராமநாதபுரம்.`;
      suggestedQuestions = [
        "ராமநாதபுரம் பயிர் காப்பீடு (PMFBY) விபரம் என்ன?",
        "முண்டு மிளகாய் சொட்டுநீர் பாசன மானியம் பெறுவது எப்படி?",
        "பட்டா சிட்டா ஆன்லைனில் பதிவிறக்கம் செய்வது எப்படி?"
      ];
    } else {
      content = `### Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)

**1. Financial Assistance:**
• **₹6,000 per year** direct income support to all landholding farmer families.
• Paid in **3 equal installments of ₹2,000** every 4 months via Direct Benefit Transfer.

**2. Eligibility Criteria:**
• Small, marginal, and landholding farmers with cultivable land registered in their name (Patta / Chitta).

**3. Mandatory Requirements:**
• Aadhaar e-KYC must be completed on the portal or via CSC biometric authentication.
• Bank account must be seeded with Aadhaar and mapped with NPCI.

**4. How to Apply:**
• Online at [pmkisan.gov.in](https://pmkisan.gov.in/) or through Arasu e-Sevai / Common Service Centres.
• Local Office: Joint Director of Agriculture, Collectorate Complex, Ramanathapuram.`;
      suggestedQuestions = [
        "PMFBY Crop Insurance details for Ramanathapuram",
        "How to apply for Mundu Chilli micro-irrigation subsidy?",
        "How to view Patta Chitta online?"
      ];
    }
    sources = [{
      title: "PM-KISAN Central Portal & Ministry of Agriculture",
      source_url: "https://pmkisan.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Agriculture & Farmers Welfare Department"
    }];
  }

  // 3. Crop Insurance (PMFBY பயிர் காப்பீடு)
  else if (
    msg.includes('crop insurance') || msg.includes('fasal bima') || msg.includes('pmfby') ||
    msg.includes('பயிர் காப்பீடு') || msg.includes('காப்பீட்டு') || msg.includes('பயிர் இழப்பீடு')
  ) {
    if (isTa) {
      content = `### ராமநாதபுரம் பிரதம மந்திரி பயிர் காப்பீட்டுத் திட்டம் (PMFBY)

**1. நோக்கம்:**
• வறட்சி, வெள்ளம், பூச்சித் தாக்குதல் போன்ற இயற்கை இடர்பாடுகளால் ஏற்படும் பயிர் இழப்பிற்கு இழப்பீடு வழங்குதல்.

**2. ராமநாதபுரம் மாவட்டத்தில் அறிவிக்கப்பட்ட பயிர்கள்:**
• சம்பா நெல் (Paddy II), ராமநாதபுரம் குண்டு மிளகாய் (Mundu Chilli), பருத்தி, மற்றும் பயறு வகைகள்.

**3. விவசாயி செலுத்த வேண்டிய பிரீமியம்:**
• காரிஃப் உணவுப் பயிர்கள்: 2%
• ரபி உணவுப் பயிர்கள்: 1.5%
• வணிக/தோட்டக்கலை பயிர்கள் (மிளகாய்): 5% (மீதமுள்ள 95% தொகையை மத்திய மற்றும் மாநில அரசுகள் செலுத்துகின்றன).

**4. பதிவு செய்ய தேவையான ஆவணங்கள்:**
• கிராம நிர்வாக அலுவலர் (VAO) வழங்கும் பயிர் சாகுபடி அடங்கல் சான்றிதழ்
• பட்டா / சிட்டா நகல்
• ஆதார் அட்டை & வங்கிக் கணக்கு புத்தகம்

**5. பதிவு செய்யும் இடம்:**
• தொடக்க வேளாண்மை கூட்டுறவு கடன் சங்கங்கள் (PACCS), தேசியமயமாக்கப்பட்ட வங்கிகள் அல்லது இ-சேவை மையங்கள்.`;
      suggestedQuestions = [
        "குண்டு மிளகாய் மானியம் விபரம் என்ன?",
        "விவசாயிகளுக்கு 100% சொட்டுநீர் பாசனம் எப்படி பெறுவது?",
        "வேளாண் குறைதீர்க்கும் நாள் எப்போது நடக்கும்?"
      ];
    } else {
      content = `### Pradhan Mantri Fasal Bima Yojana (PMFBY) — Ramanathapuram District

**1. Objective:**
• Financial compensation against comprehensive yield losses caused by non-preventable natural risks (drought, dry spell, pests, unseasonal rain).

**2. Notified Crops in Ramanathapuram:**
• Samba Paddy, Ramnad Mundu Chilli, Cotton, and Pulses.

**3. Subsidized Farmer Premium:**
• Rabi crops: 1.5% of sum insured
• Kharif crops: 2%
• Horticultural / Commercial crops (Chilli): 5% (Remaining 95% premium subsidized by Central and State Governments).

**4. Required Documents:**
• Sowing Certificate / Adangal issued by VAO
• Patta / Chitta document
• Aadhaar Card and Bank Passbook copy

**5. Enrolment Centres:**
• Primary Agricultural Cooperative Credit Societies (PACCS), Arasu e-Sevai, or local bank branches.`;
      suggestedQuestions = [
        "Ramnad Mundu Chilli processing & dryer subsidy",
        "How to apply for 100% drip irrigation subsidy?",
        "When is Farmers Grievance Day held in Collectorate?"
      ];
    }
    sources = [{
      title: "PMFBY Operational Guidelines & TN Agri Dept",
      source_url: "https://pmfby.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Agriculture Department, Ramanathapuram"
    }];
  }

  // 4. Fishermen Fishing Ban Relief (மீன்பிடி தடைக்கால நிவாரணம் ₹8000)
  else if (
    msg.includes('fishing ban') || msg.includes('ban relief') || msg.includes('தடைக்காலம்') ||
    msg.includes('மீன்பிடி தடை') || msg.includes('மீனவர் 8000') || (msg.includes('fisher') && msg.includes('8000'))
  ) {
    if (isTa) {
      content = `### கடல் மீன்பிடி தடைக்கால நிவாரண உதவித் திட்டம்

**1. நிதி உதவி:**
• ஆண்டுதோறும் கிழக்குக் கடற்கரை பகுதியில் 61 நாட்கள் மீன்பிடி தடைக்காலத்தில் (ஏப்ரல் 15 முதல் ஜூன் 14 வரை) கடல் மீனவர் குடும்பங்களுக்கு **₹8,000** வாழ்வாதார நிவாரணம்.

**2. தகுதிகள்:**
• ராமநாதபுரம் மாவட்ட கடல் பகுதியில் பாரம்பரிய அல்லது விசைப்படகுகளில் மீன்பிடித் தொழிலில் ஈடுபடும் கடல் மீனவராக இருத்தல் வேண்டும்.
• மீன்வளத்துறை வழங்கும் **மீனவர் பயோமெட்ரிக் அடையாள அட்டை** (Biometric ID Card) வைத்திருக்க வேண்டும்.
• தமிழ்நாடு மீனவர் நலவாரியத்தில் பதிவு செய்து உறுப்பினராக இருத்தல் வேண்டும்.

**3. பணம் பட்டுவாடா:**
• பயனாளியின் ஆதார் இணைக்கப்பட்ட வங்கிக் கணக்கிற்கு நேரடியாக (DBT) செலுத்தப்படுகிறது.

**4. தொடர்பு கொள்ள வேண்டிய அலுவலகங்கள்:**
• மண்டபம், ராமேஸ்வரம் மற்றும் ராமநாதபுரம் மீன்வளத்துறை உதவி இயக்குநர் அலுவலகங்கள்.`;
      suggestedQuestions = [
        "மீனவர் குறைந்த பருவ சேமிப்பு நிவாரணம் (₹6000) விபரம்",
        "நாட்டுப்படகு விசைப்பொறி (மோட்டார்) மானியம் பெறுவது எப்படி?",
        "மீனவர் பயோமெட்ரிக் அடையாள அட்டை பெறுவது எப்படி?"
      ];
    } else {
      content = `### Tamil Nadu Marine Fishermen Fishing Ban Relief Scheme

**1. Financial Relief:**
• **₹8,000** lump-sum livelihood relief allowance for each verified marine fisher family during the 61-day annual fishing ban period (April 15 to June 14 on East Coast).

**2. Eligibility Criteria:**
• Must be an active marine fisherman residing in Ramanathapuram coastal taluks (Rameswaram, Mandapam, Kilakarai, Kadaladi, Thiruvadanai).
• Must possess an official Marine Fishermen Biometric Identity Card.
• Must be an active member of the Tamil Nadu Fishermen Welfare Board.

**3. Disbursement:**
• Directly credited to the fisher's bank account via Direct Benefit Transfer (DBT).

**4. Nodal Offices:**
• Assistant Director of Fisheries: Rameswaram, Mandapam, and Regional Office Ramanathapuram.`;
      suggestedQuestions = [
        "Fishermen Lean Period Relief Scheme details",
        "Subsidy for Outboard Motors (OBM) for country boats",
        "How to apply for Fisherman Biometric ID Card?"
      ];
    }
    sources = [{
      title: "Tamil Nadu Department of Fisheries & Fishermen Welfare",
      source_url: "https://www.fisheries.tn.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Fisheries Department, Ramanathapuram"
    }];
  }

  // 5. Fishermen Lean Period Relief (மீன்பிடி குறைந்த பருவ சேமிப்பு நிவாரணம்)
  else if (
    msg.includes('lean period') || msg.includes('savings relief') || msg.includes('குறைந்த பருவம்') ||
    msg.includes('சேமிப்பு நிவாரணம்') || msg.includes('மீனவ சேமிப்பு')
  ) {
    if (isTa) {
      content = `### மீனவர் குறைந்த பருவ கால சேமிப்பு மற்றும் நிவாரணத் திட்டம்

**1. திட்ட அமைப்பு:**
• மீனவர் பங்கு: ₹1,500 (9 மாதங்களில் தலா ₹166.66 வீதம் செலுத்துதல்)
• தமிழ்நாடு அரசு பங்கு: ₹2,250
• மத்திய அரசு பங்கு: ₹2,250
• **மொத்த நிவாரணம்: ₹6,000**

**2. பயன்:**
• வடகிழக்குப் பருவமழை மற்றும் கடல் கொந்தளிப்பு காலமான 3 மாதங்களில் மீனவர் குடும்பத்திற்கு மாதம் **₹2,000 வீதம் மொத்தம் ₹6,000** வழங்கப்படுகிறது.

**3. தகுதி:**
• 18 முதல் 60 வயதுக்குட்பட்ட கடல் மீனவர் மற்றும் மீனவ மகளிர் சங்க உறுப்பினர்கள்.
• மீன்வளத்துறை பயோமெட்ரிக் அட்டை கட்டாயம்.`;
      suggestedQuestions = [
        "மீன்பிடி தடைக்கால நிவாரணம் ₹8000 பெறுவது எப்படி?",
        "மீனவர் படகு மோட்டார் 50% மானியம் விபரம்",
        "கடலோர பாதுகாப்பு கட்டுப்பாட்டு அறை எண் என்ன?"
      ];
    } else {
      content = `### Marine Fishermen Special Lean Period Relief Scheme

**1. Contribution Structure:**
• Fisher Beneficiary Share: ₹1,500 (₹166.66/month over 9 non-lean months)
• State Government Grant: ₹2,250
• Central Government Grant: ₹2,250
• **Total Relief Disbursed: ₹6,000**

**2. Benefit Disbursement:**
• Disbursed as **₹2,000 per month** during the 3 monsoon lean months when rough seas prohibit fishing.

**3. Eligibility:**
• Active marine fishers and fisherwomen cooperative society members aged 18 to 60 with valid Biometric Cards.`;
      suggestedQuestions = [
        "Fishing Ban Relief of ₹8,000 details",
        "Subsidized Outboard/Inboard Boat Motors",
        "Coastal Police helpline number"
      ];
    }
    sources = [{
      title: "Directorate of Fisheries, Government of Tamil Nadu",
      source_url: "https://www.fisheries.tn.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Fisheries Department"
    }];
  }

  // 6. Mundu Chilli (ராமநாதபுரம் குண்டு மிளகாய்)
  else if (
    msg.includes('mundu chilli') || msg.includes('குண்டு மிளகாய்') || msg.includes('மிளகாய்') ||
    msg.includes('chilli subsidy') || msg.includes('drying yard')
  ) {
    if (isTa) {
      content = `### ராமநாதபுரம் குண்டு மிளகாய் புவிசார் குறியீடு & மானிய உதவிகள்

**1. சிறப்பு:**
• ராமநாதபுரம் குண்டு மிளகாய் பிரத்யேக புவிசார் குறியீடு (GI Tag) பெற்றது. வறட்சியைத் தாங்கி விளையும் உயர் காரத்தன்மை கொண்டது.

**2. அரசு மானியங்கள்:**
• **சொட்டுநீர் பாசனம்:** சிறு, குறு விவசாயிகளுக்கு 100% மானியம்; இதர விவசாயிகளுக்கு 75% மானியம்.
• **சூரிய உலர்களம் (Solar Poly Dryers):** மிளகாய் தரத்தை உயர்த்த 50% அரசு மானியம்.
• **சிமெண்ட் களத்துமேடு (Drying Yards):** 50% மானியத்தில் மிளகாய் உலர்த்தும் தளம் அமைக்கும் உதவி.
• **பயிர் காப்பீடு:** PMFBY திட்டத்தின் கீழ் மிளகாய் பயிருக்கு ஏக்கருக்கு குறைந்த பிரீமியத்தில் காப்பீடு.

**3. அணுக வேண்டிய அலுவலகம்:**
• உங்கள் தாலுகா தோட்டக்கலை உதவி இயக்குநர் அலுவலகம் (Assistant Director of Horticulture).`;
      suggestedQuestions = [
        "சொட்டுநீர் பாசன மானியத்திற்கு எப்படி விண்ணப்பிப்பது?",
        "ராமநாதபுரம் பயிர் காப்பீடு விவரங்கள்",
        "விவசாயிகள் குறைதீர்க்கும் நாள் விபரம்"
      ];
    } else {
      content = `### Ramanathapuram Mundu Chilli (GI Tag) Special Assistance

**1. Significance:**
• Ramnad Mundu Chilli holds an official Geographical Indication (GI) tag, acclaimed globally for high capsaicin content and dry-land resilience.

**2. Available Government Subsidies:**
• **Micro Irrigation:** 100% subsidy on Drip/Sprinkler systems for Small & Marginal farmers; 75% for others.
• **Solar Poly Green Dryers:** 50% capital subsidy to eliminate aflatoxin and protect chili pods.
• **Cement Drying Yards:** Subsidized construction through Horticulture Mission.
• **Crop Insurance:** Notified commercial crop under PMFBY with 5% farmer premium.

**3. Where to Apply:**
• Taluk Assistant Director of Horticulture or Arasu e-Sevai.`;
      suggestedQuestions = [
        "How to apply for 100% micro-irrigation subsidy?",
        "PMFBY crop insurance enrolment dates",
        "Collectorate Farmers Grievance Day details"
      ];
    }
    sources = [{
      title: "Tamil Nadu Horticulture & Plantation Crops Department",
      source_url: "https://tnhorticulture.tn.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Horticulture Department, Ramanathapuram"
    }];
  }

  // 6A. Vedaranyam Marine Salt Pan Workers Relief Scheme (நாகப்பட்டினம் வேதாரண்யம் உப்பளத் தொழிலாளர்கள் நிவாரணம்)
  else if (
    msg.includes('salt') || msg.includes('உப்பள') || msg.includes('vedaranyam') || msg.includes('வேதாரண்யம்') ||
    msg.includes('salt pan') || msg.includes('உப்பு')
  ) {
    if (isTa) {
      content = `### நாகப்பட்டினம் வேதாரண்யம் உப்பளத் தொழிலாளர்கள் மழைக்கால நிவாரணம் (TN_NGP_SALT_001)

**1. திட்ட உதவி:**
• வடகிழக்குப் பருவமழை காலத்தில் (அக்டோபர் முதல் டிசம்பர் வரை) உப்பு உற்பத்தி நிறுத்தப்படுவதால், வாழ்வாதார உதவியாக பதிவு பெற்ற உப்பளத் தொழிலாளர் குடும்பங்களுக்கு **₹5,000** ஒருமுறை நிதி நிவாரணம் வழங்கப்படுகிறது.

**2. தகுதி வரம்புகள்:**
• நாகப்பட்டினம் மாவட்டம் வேதாரண்யம் மற்றும் அகஸ்தியன்பள்ளி வட்டாரத்தில் இயங்கும் கடல் உப்பு பாத்திகளில் குறைந்தது 6 மாதங்கள் தொடர்ச்சியாக பணிபுரிந்த உப்பளத் தொழிலாளியாக இருக்க வேண்டும்.
• தமிழ்நாடு அமைப்புசாரா தொழிலாளர் நல வாரியம் அல்லது உப்பளத் தொழிலாளர் நல வாரியத்தில் பதிவு செய்திருக்க வேண்டும்.
• குடும்பத்தின் ஆண்டு வருமானம் ₹1.50 லட்சத்திற்குள் இருக்க வேண்டும்.

**3. தேவையான ஆவணங்கள்:**
• உப்பள உரிமையாளர் / உற்பத்தியாளர் கூட்டுறவு சங்கத்தின் பணிச் சான்றிதழ்
• நல வாரிய உறுப்பினர் அடையாள அட்டை (Labor Welfare Board ID)
• ஆதார் அட்டை & ஆதார் இணைக்கப்பட்ட வங்கிக் கணக்கு புத்தகம்
• ரேஷன் கார்டு

**4. விண்ணப்பிக்கும் முறை & அணுக வேண்டிய அலுவலகம்:**
• உதவி ஆணையர் (தொழிலாளர் நலத்துறை), நாகப்பட்டினம் ஆட்சியர் வளாகம் அல்லது வேதாரண்யம் வட்டாட்சியர் அலுவலகம்.
• போர்டல்: [nagapattinam.nic.in](https://nagapattinam.nic.in/) / [labour.tn.gov.in](https://labour.tn.gov.in/)`;
      suggestedQuestions = [
        "உப்பளத் தொழிலாளர் நல வாரியத்தில் எப்படி பதிவு செய்வது?",
        "வேதாரண்யம் தாலுகா அலுவலக முகவரி என்ன?",
        "நாகப்பட்டினம் பேரிடர் அவசர உதவி எண் என்ன?"
      ];
    } else {
      content = `### Nagapattinam Vedaranyam Marine Salt Pan Workers Relief Scheme (TN_NGP_SALT_001)

**1. Financial Assistance:**
• One-time direct benefit cash relief of **₹5,000** credited directly to beneficiary bank accounts during the Northeast monsoon shutdown months (October to December).

**2. Eligibility Criteria:**
• Must be an active salt pan worker in the Vedaranyam and Agasthiyampalli marine salt clusters of Nagapattinam district for at least 6 months in the preceding manufacturing year.
• Must be registered under the Tamil Nadu Unorganized Workers Welfare Board / Salt Pan Workers Welfare Board.
• Annual family income must not exceed ₹1,50,000.

**3. Required Documents:**
• Employment verification certificate from Salt Manufacturer / Salt Cooperative Society
• Labour Welfare Board Member Card
• Aadhaar Card & Aadhaar-seeded Bank Account Passbook
• Smart Ration Card

**4. Where to Apply:**
• Assistant Commissioner of Labour, Nagapattinam Collectorate or Vedaranyam Taluk Tahsildar Office.
• Official Portal: [nagapattinam.nic.in](https://nagapattinam.nic.in/)`;
      suggestedQuestions = [
        "How to register in Tamil Nadu Unorganized Workers Welfare Board?",
        "What is the contact number of Vedaranyam Taluk Office?",
        "Nagapattinam District Emergency helpline number"
      ];
    }
    sources = [{
      title: "Department of Labour & Employment / Nagapattinam District Administration",
      source_url: "https://nagapattinam.nic.in/",
      last_verified_date: "2026-10-23",
      department: "Labour Welfare & District Administration, Nagapattinam"
    }];
  }

  // 6B. Cauvery Tail-End Delta Pulse & Green Gram Production Package (நாகப்பட்டினம் காவிரி கடைமடை பயறு திட்டம்)
  else if (
    msg.includes('delta') || msg.includes('கடைமடை') || msg.includes('pulse') || msg.includes('பயறு') ||
    msg.includes('black gram') || msg.includes('green gram') || msg.includes('உளுந்து') || msg.includes('பாசிப்பயறு')
  ) {
    if (isTa) {
      content = `### நாகப்பட்டினம் காவிரி கடைமடை பயறு உற்பத்தி சிறப்பு தொகுப்பு (TN_NGP_DELTA_002)

**1. திட்ட உதவி:**
• சம்பா நெல் அறுவடைக்கு பின் தரிசு நிலங்களில் (Rice Fallow) பயறு சாகுபடியை ஊக்குவிக்க 100% தாராளமாக மானிய விலையில் தரமான சான்று பெற்ற உளுந்து/பாசிப்பயறு விதைகள் (ஏக்கருக்கு 8 கிலோ).
• 50% மானியத்தில் டிஏபி (DAP) இலைவழி தெளிப்பு உரம், ரைசோபியம் நுண்ணுயிர் பாக்கெட் மற்றும் தெளிப்பான் வாடகை மானியம்.

**2. தகுதி வரம்புகள்:**
• நாகப்பட்டினம் மாவட்டத்தின் கடைமடை பாசன தாலுகாக்களான கீழ்வேளூர், திருக்குவளை, வேதாரண்யம், நாகப்பட்டினம் வட்டாரங்களில் சம்பா/தாளடி நெல் சாகுபடி செய்த விவசாயிகள்.
• பட்டா / சிட்டா அல்லது குத்தகை அடங்கல் ஆவணம் இருத்தல் வேண்டும்.

**3. தேவையான ஆவணங்கள்:**
• உழவர் அட்டை / உழவன் செயலி பதிவு எண்
• ஆதார் அட்டை & நிலப் பட்டா / அடங்கல் நகல்
• வங்கி கணக்கு புத்தகம்

**4. அணுக வேண்டிய அலுவலகம்:**
• தாலுகா வேளாண்மை உதவி இயக்குநர் அலுவலகம் அல்லது வட்டார வேளாண் விரிவாக்க மையம் (AEC).
• போர்டல்: [tnagrisnet.tn.gov.in](https://www.tnagrisnet.tn.gov.in/)`;
      suggestedQuestions = [
        "கீழ்வேளூர் வேளாண் விரிவாக்க மையம் எங்கே உள்ளது?",
        "உழவன் செயலியில் பயறு விதை முன்பதிவு செய்வது எப்படி?",
        "நாகப்பட்டினம் மாவட்ட ஆட்சியர் குறைதீர்ப்பு நாள் விபரம்"
      ];
    } else {
      content = `### Cauvery Tail-End Delta Pulse & Green Gram Production Package (TN_NGP_DELTA_002)

**1. Scheme Assistance:**
• 100% free certified quality seed kits (8 kg/acre black gram VBN-8/11 or green gram CO-8) for rice-fallow pulse cultivation.
• 50% subsidy on DAP foliar spray nutrition, Rhizobium bio-fertilizer packets, and micronutrient sprayers.

**2. Eligibility Criteria:**
• Farmers owning or cultivating Samba/Thaladi paddy in the tail-end delta taluks of Nagapattinam (Kilvelur, Thirukuvalai, Vedaranyam, and Nagapattinam).
• Valid Land Patta/Chitta or registered tenant cultivation record.

**3. Required Documents:**
• Uzhavan App Farmer ID / Aadhaar Card
• Land Patta / Chitta / Village Adangal extract
• Bank Passbook copy

**4. Where to Apply:**
• Block Agricultural Extension Centre (AEC) or Joint Director of Agriculture, Nagapattinam Collectorate.
• Portal: [tnagrisnet.tn.gov.in](https://www.tnagrisnet.tn.gov.in/)`;
      suggestedQuestions = [
        "Where is Kilvelur Agricultural Extension Centre located?",
        "How to book pulse seeds via Uzhavan App?",
        "Nagapattinam Collectorate Farmers Grievance Day schedule"
      ];
    }
    sources = [{
      title: "Tamil Nadu Agriculture & Farmers Welfare Department",
      source_url: "https://www.tnagrisnet.tn.gov.in/",
      last_verified_date: "2026-10-23",
      department: "Joint Director of Agriculture, Nagapattinam"
    }];
  }

  // 6C. Nagapattinam Deep-Sea Tuna Long-Liner Boat Conversion Scheme (நாகப்பட்டினம் ஆழ்கடல் மீன்பிடி படகு திட்டம்)
  else if (
    msg.includes('tuna') || msg.includes('longliner') || msg.includes('ஆழ்கடல்') || msg.includes('deep sea') ||
    (msg.includes('படகு') && msg.includes('30')) || msg.includes('trawl conversion')
  ) {
    if (isTa) {
      content = `### நாகப்பட்டினம் ஆழ்கடல் தூண்டில் முள் படகு மாற்று மானியத் திட்டம் (TN_NGP_FISH_003)

**1. திட்ட உதவி:**
• கடற்கரை இழுவை படகுகளை ஆழ்கடல் சூரை மீன்பிடிப்பு (Tuna Long-lining / Gill-netting) படகுகளாக மாற்றியமைக்க **50% அரசு மானியம் (அதிகபட்சம் ₹30,000,000 / ₹30 லட்சம்)**.
• ஜிபிஎஸ் (GPS), சோனார் (Fish Finder), விஎச்எப் (VHF) மற்றும் குளிர்பதன பெட்டிகளுக்கு கூடுதல் மானிய உதவி.

**2. தகுதி வரம்புகள்:**
• நாகப்பட்டினம் மீன்பிடி துறைமுகம் அல்லது கடலோர கிராமங்களில் பதிவு செய்யப்பட்ட விசைப்படகு உரிமையாளராக இருத்தல் வேண்டும்.
• மீன்வளத்துறை பதிவு மற்றும் தகுதிச் சான்று (Seaworthiness Certificate) கட்டாயம்.

**3. தேவையான ஆவணங்கள்:**
• படகு பதிவு சான்றிதழ் (Marine Vessel Registration - TN Fisheries)
• பயோமெட்ரிக் அடையாள அட்டை & ஆதார்
• படகு ஆய்வு அறிக்கை & விரிவான திட்ட மதிப்பீடு (DPR)

**4. அணுக வேண்டிய அலுவலகம்:**
• இணை இயக்குநர் / உதவி இயக்குநர் (மீன்வளம்), மீன்பிடி துறைமுக வளாகம், நாகப்பட்டினம். தொலைபேசி: 04365-250130.`;
      suggestedQuestions = [
        "நாகப்பட்டினம் மீன்வளத்துறை அலுவலக எண் என்ன?",
        "மீனவர் தடைக்கால நிவாரணம் ₹8000 நிலவரம்",
        "கடலோரக் காவல் படை 1093 உதவி"
      ];
    } else {
      content = `### Nagapattinam Deep-Sea Tuna Long-Liner Boat Conversion Scheme (TN_NGP_FISH_003)

**1. Scheme Assistance:**
• 50% capital subsidy (up to **₹30 Lakhs**) to convert coastal bottom-trawlers into eco-friendly deep-sea Tuna longliners and gill-netters under PMMSY / State Fisheries Plan.
• Subsidized modern navigational aids: Marine VHF, GPS, Sonar Fish Finders, and onboard cold chain insulation.

**2. Eligibility Criteria:**
• Registered mechanized fishing boat owner operating from Nagapattinam Fishing Harbour or coastal fishing landing centres.
• Valid TN Fisheries registration certificate and marine seaworthiness survey.

**3. Required Documents:**
• Fishing Boat Registration Certificate (TN Fisheries Dept)
• Biometric Fisher ID Card & Aadhaar Card
• Technical conversion estimate & marine surveyor inspection report

**4. Where to Apply:**
• Joint Director / Assistant Director of Fisheries, Fishing Harbour Complex, Nagapattinam (Phone: 04365-250130).`;
      suggestedQuestions = [
        "Nagapattinam Fisheries Department contact number",
        "Marine Fishermen Ban Period Relief ₹8,000 status",
        "Coastal Security Police 1093 distress assistance"
      ];
    }
    sources = [{
      title: "Department of Fisheries and Fishermen Welfare, Tamil Nadu",
      source_url: "https://www.fisheries.tn.gov.in/",
      last_verified_date: "2026-10-23",
      department: "Joint Director of Fisheries, Nagapattinam"
    }];
  }

  // 7. Pudhumai Penn (புதுமைப் பெண் - கல்லூரி மாணவிகளுக்கு ₹1,000)
  else if (
    msg.includes('pudhumai penn') || msg.includes('pudhumai pen') || msg.includes('புதுமைப் பெண்') ||
    msg.includes('புதுமைப்பெண்') || msg.includes('moovalur') || (msg.includes('girl') && msg.includes('1000'))
  ) {
    if (isTa) {
      content = `### மூவலூர் ராமாமிர்தம் அம்மையார் புதுமைப் பெண் திட்டம்

**1. திட்ட உதவி:**
• உயர்கல்வி பயிலும் மாணவிகளுக்கு மாதம் **₹1,000** படிப்பு முடியும் வரை அவர்களின் வங்கிக் கணக்கில் நேரடியாக வழங்கப்படுகிறது.

**2. தகுதிகள்:**
• மாணவிகள் 6 முதல் 12-ஆம் வகுப்பு வரை **தமிழ்நாடு அரசுப் பள்ளிகளில்** பயின்றிருக்க வேண்டும்.
• அங்கீகரிக்கப்பட்ட இளங்கலை பட்டப்படிப்பு (BA, BSc, BCom, BE, MBBS போன்றவை), டிப்ளமோ அல்லது ஐடிஐ-யில் சேர்ந்திருக்க வேண்டும்.
• குடும்ப வருமான வரம்பு எதுவும் இல்லை.

**3. விண்ணப்பிக்கும் முறை:**
• கல்லூரி முதல்வர் / நோடல் அலுவலர் மூலமாக [penkalvi.tn.gov.in](https://penkalvi.tn.gov.in/) போர்ட்டலில் பதிவு செய்யப்படும்.
• ஆவணங்கள்: பள்ளி மாற்றுச் சான்றிதழ் (TC), 10 & 12-ஆம் வகுப்பு மதிப்பெண் சான்றிதழ், கல்லூரி அடையாள அட்டை, ஆதார் அட்டை, வங்கிக் கணக்கு புத்தகம்.`;
      suggestedQuestions = [
        "மாணவர்களுக்கான தமிழ் புதல்வன் திட்டம் விபரம்",
        "முதல் பட்டதாரி கல்விக் கட்டண விலக்கு பெறுவது எப்படி?",
        "கல்லூரி போஸ்ட்-மெட்ரிக் கல்வி உதவித்தொகை"
      ];
    } else {
      content = `### Moovalur Ramamirtham Ammaiyar Pudhumai Penn Scheme

**1. Benefit:**
• **₹1,000 per month** deposited directly into the bank accounts of female students until the successful completion of their higher education degree/diploma.

**2. Eligibility Criteria:**
• Girl students who studied continuously from **Classes 6 to 12 in Tamil Nadu Government schools**.
• Enrolled in recognized Undergraduate degrees (BA, BSc, BCom, BE, MBBS, etc.), Polytech Diplomas, or ITI courses.
• No family income ceiling restriction.

**3. How to Apply:**
• Facilitated directly by college principals/nodal officers on the official portal: [penkalvi.tn.gov.in](https://penkalvi.tn.gov.in/).`;
      suggestedQuestions = [
        "Tamil Pudhalvan scheme for male college students",
        "First Graduate tuition fee concession details",
        "Post-Matric higher education scholarship"
      ];
    }
    sources = [{
      title: "Social Welfare and Women Empowerment Department, TN",
      source_url: "https://penkalvi.tn.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Social Welfare Department"
    }];
  }

  // 8. Tamil Pudhalvan (தமிழ் புதல்வன் - மாணவர்களுக்கு ₹1,000)
  else if (
    msg.includes('tamil pudhalvan') || msg.includes('puthalvan') || msg.includes('தமிழ் புதல்வன்') ||
    msg.includes('புதல்வன்') || (msg.includes('boy') && msg.includes('1000'))
  ) {
    if (isTa) {
      content = `### தமிழ் புதல்வன் திட்டம்

**1. திட்ட உதவி:**
• உயர்கல்வி பயிலும் மாணவர்களுக்கு மாதம் **₹1,000** வங்கிக் கணக்கில் நேரடியாக செலுத்தப்படுகிறது (புத்தகங்கள் மற்றும் கற்றல் உபகரணங்கள் வாங்க).

**2. தகுதிகள்:**
• மாணவர்கள் 6 முதல் 12-ஆம் வகுப்பு வரை **அரசுப் பள்ளிகளில்** (தமிழ் வழி அல்லது ஆங்கில வழி) பயின்றிருக்க வேண்டும்.
• அங்கீகரிக்கப்பட்ட கல்லூரி / தொழிற்படிப்பில் (Degree, Diploma, ITI) பயில வேண்டும்.

**3. விண்ணப்பிக்கும் முறை:**
• கல்லூரியில் உள்ள நோடல் அலுவலர் மூலமாக மாணவர் விவரங்கள் போர்ட்டலில் சரிபார்க்கப்பட்டு பதிவு செய்யப்படும்.`;
      suggestedQuestions = [
        "மாணவிகளுக்கான புதுமைப் பெண் திட்டம் விபரம்",
        "முதல் தலைமுறை பட்டதாரி சான்றிதழ் பயன்",
        "SC/ST மற்றும் BC/MBC போஸ்ட்-மெட்ரிக் ஸ்காலர்ஷிப்"
      ];
    } else {
      content = `### Tamil Pudhalvan Scheme

**1. Benefit:**
• **₹1,000 per month** credited directly into male students' bank accounts to assist with study materials, books, and educational expenses.

**2. Eligibility Criteria:**
• Male students who studied Classes 6 through 12 in Tamil Nadu Government schools.
• Currently pursuing an accredited undergraduate degree, polytechnic diploma, or ITI course.

**3. Application:**
• Processed through the college nodal officer.`;
      suggestedQuestions = [
        "Pudhumai Penn scheme for girl students",
        "First Graduate tuition fee waiver details",
        "Post-Matric scholarship eligibility"
      ];
    }
    sources = [{
      title: "Higher Education Department, Government of Tamil Nadu",
      source_url: "https://www.tnega.tn.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Higher Education Department"
    }];
  }

  // 9. Old Age Pension (முதியோர் ஓய்வூதியம் ₹1,200)
  else if (
    msg.includes('old age') || msg.includes('oap') || msg.includes('முதியோர்') ||
    msg.includes('ஓய்வூதியம்') || msg.includes('வயதான') || msg.includes('1200') ||
    msg.includes('senior citizen') || msg.includes('தாத்தா') || msg.includes('பாட்டி')
  ) {
    if (isTa) {
      content = `### முதியோர் ஓய்வூதியத் திட்டம் (IGNOAPS / TN OAP)

**1. நிதி உதவி:**
• தகுதியான முதியோர்களுக்கு மாதந்தோறும் **₹1,200** நேரடி ஓய்வூதியம்.

**2. தகுதிகள்:**
• விண்ணப்பதாரருக்கு **60 வயது அல்லது அதற்கு மேல்** இருக்க வேண்டும்.
• வறுமைக் கோட்டிற்கு கீழ் உள்ள ஆதரவற்ற முதியோராக இருத்தல் வேண்டும்.
• வேறு எந்த அரசு ஓய்வூதியமும் பெறாதவராக இருத்தல் வேண்டும்.

**3. தேவையான ஆவணங்கள்:**
• ஆதார் அட்டை (Aadhaar Card)
• வயது சான்று (School TC, வாக்காளர் அட்டை அல்லது மருத்துவ அதிகாரி சான்றிதழ்)
• ஸ்மார்ட் குடும்ப அட்டை
• ஆதார் இணைக்கப்பட்ட வங்கிக் கணக்கு புத்தகம்

**4. விண்ணப்பிக்கும் இடம்:**
• உங்கள் தாலுகா வட்டாட்சியர் அலுவலகம் (சமூக பாதுகாப்பு திட்ட துணை வட்டாட்சியர் - SSS) அல்லது அருகிலுள்ள அரசு இ-சேவை மையம்.`;
      suggestedQuestions = [
        "மாற்றுத்திறனாளிகள் பராமரிப்பு உதவித்தொகை (₹2000) விபரம்",
        "விதவை ஓய்வூதியம் பெறுவது எப்படி?",
        "தாலுகா வட்டாட்சியர் அலுவலக தொடர்பு விபரம்"
      ];
    } else {
      content = `### Indira Gandhi National Old Age Pension Scheme (IGNOAPS) / TN OAP

**1. Monthly Pension:**
• **₹1,200 per month** deposited directly into the beneficiary's bank account.

**2. Eligibility Criteria:**
• Age must be **60 years or above**.
• Living below poverty line (BPL) as a destitute senior citizen without sufficient family support.
• Not receiving any other government pension.

**3. Required Documents:**
• Aadhaar Card
• Age Proof (Voter ID, School certificate, or Government Medical Officer age assessment)
• Smart Family Card (TNPDS)
• Bank Passbook copy

**4. Application Route:**
• Apply at your local Taluk Tahsildar Office (Social Security Scheme wing) or Arasu e-Sevai centre.`;
      suggestedQuestions = [
        "Differently Abled Maintenance Allowance (₹2000)",
        "Destitute Widow Pension details",
        "Taluk Tahsildar offices in Ramanathapuram"
      ];
    }
    sources = [{
      title: "Revenue & Disaster Management Department (Social Security Schemes)",
      source_url: "https://ramanathapuram.nic.in/",
      last_verified_date: "2026-10-22",
      department: "Revenue Department, Ramanathapuram"
    }];
  }

  // 10. Differently Abled Allowance (மாற்றுத்திறனாளி உதவித்தொகை ₹2,000)
  else if (
    msg.includes('disabled') || msg.includes('disability') || msg.includes('handicap') ||
    msg.includes('மாற்றுத்திறனாளி') || msg.includes('ஊனம்') || msg.includes('2000 மாற்றுத்திறனாளி')
  ) {
    if (isTa) {
      content = `### மாற்றுத்திறனாளிகள் மாதாந்திர பராமரிப்பு உதவித்தொகை

**1. திட்ட உதவி:**
• கடுமையான மாற்றுத்திறனாளிகளுக்கு மாதந்தோறும் **₹2,000** பராமரிப்பு உதவித்தொகை.
• அரசுப் பேருந்துகளில் 100% கட்டணமில்லா பயண அட்டை (Bus Pass).
• தகுதியானவர்களுக்கு இணைப்புச் சக்கரம் பொருத்தப்பட்ட பெட்ரோல் ஸ்கூட்டர் / மூன்று சக்கர வண்டி.

**2. தகுதிகள்:**
• 40% அல்லது அதற்கு மேற்பட்ட குறைபாடு உடையவராக இருத்தல் வேண்டும் (பராமரிப்பு உதவித்தொகைக்கு 60%+ குறைபாடு முன்னுரிமை).
• மாவட்ட மாற்றுத்திறனாளிகள் நல அலுவலர் வழங்கிய தேசிய அடையாள அட்டை (UDID Card) பெற்றிருக்க வேண்டும்.

**3. தொடர்பு கொள்ள வேண்டிய இடம்:**
• மாவட்ட மாற்றுத்திறனாளிகள் நல அலுவலகம் (DDAWO), மாவட்ட ஆட்சியர் வளாகம், ராமநாதபுரம். தொலைபேசி: 04567-230062.`;
      suggestedQuestions = [
        "முதியோர் ஓய்வூதியம் (₹1200) தகுதி என்ன?",
        "முதல்வரின் மருத்துவ காப்பீட்டு அட்டை பெறுவது எப்படி?",
        "ராமநாதபுரம் ஆட்சியர் அலுவலக குறைதீர்க்கும் நாள்"
      ];
    } else {
      content = `### Maintenance Allowance for Differently Abled Persons

**1. Benefits:**
• **₹2,000 per month** maintenance allowance directly to bank account.
• 100% free bus travel pass on state transport buses.
• Retrofitted motorized scooters / tri-cycles for eligible mobility-impaired persons.

**2. Eligibility:**
• 40% or higher disability percentage (priority for 60%+ severe disability).
• Possession of official Unique Disability ID (UDID card).

**3. Local Authority:**
• District Differently Abled Welfare Officer (DDAWO), Collectorate Complex, Ramanathapuram.`;
      suggestedQuestions = [
        "Old Age Pension (₹1,200) eligibility",
        "Chief Minister Comprehensive Health Insurance Scheme",
        "Public Grievance Day at District Collectorate"
      ];
    }
    sources = [{
      title: "Welfare of Differently Abled Persons Department, TN",
      source_url: "https://www.scd.tn.gov.in/",
      last_verified_date: "2026-10-22",
      department: "DDAWO, Ramanathapuram"
    }];
  }

  // 11. Certificates: Community, Income, Nativity, Legal Heir, First Graduate
  else if (
    msg.includes('certificate') || msg.includes('சான்றிதழ்') || msg.includes('சான்று') ||
    msg.includes('community') || msg.includes('சாதி') || msg.includes('income') ||
    msg.includes('வருமானம்') || msg.includes('nativity') || msg.includes('இருப்பிடம்') ||
    msg.includes('legal heir') || msg.includes('வாரிசு') || msg.includes('first graduate') ||
    msg.includes('முதல் பட்டதாரி')
  ) {
    if (msg.includes('income') || msg.includes('வருமான')) {
      if (isTa) {
        content = `### வருமானச் சான்றிதழ் (Income Certificate) விண்ணப்பிக்கும் முறை

• **பயன்பாடு:** கல்வி உதவித்தொகை, மகளிர் உரிமைத் திட்டம், அரசு வேலைவாய்ப்பு மற்றும் கடன் மானியங்கள் பெற.
• **விண்ணப்பிக்கும் தளம்:** தமிழ்நாடு இ-சேவை போர்டல் [tnesevai.tn.gov.in](https://tnesevai.tn.gov.in/) அல்லது அருகிலுள்ள அரசு இ-சேவை மையம்.
• **தேவையான ஆவணங்கள்:** ஆதார் அட்டை, ஸ்மார்ட் குடும்ப அட்டை, சம்பளச் சான்று அல்லது சுய உறுதிமொழி பிரமாணப் பத்திரம், புகைப்படம்.
• **அரசு கட்டணம்:** ₹60.
• **வழங்கப்படும் காலம்:** 7 முதல் 15 வேலை நாட்கள்.
• **செல்லுபடியாகும் காலம்:** வழங்கப்பட்ட நாளிலிருந்து 1 வருடம்.`;
      } else {
        content = `### Income Certificate Application Guidelines

• **Purpose:** Mandatory for government scholarships, KMUT, welfare schemes, and subsidies.
• **Portal:** Apply via TN e-Sevai ([tnesevai.tn.gov.in](https://tnesevai.tn.gov.in/)) or any Arasu e-Sevai Centre.
• **Required Documents:** Aadhaar Card, Smart Family Card, Salary certificate or Self-declaration affidavit, Photo.
• **Official Fee:** ₹60.
• **Delivery Timeframe:** 7 to 15 working days.
• **Validity:** 1 year from the date of issuance.`;
      }
    } else if (msg.includes('legal heir') || msg.includes('வாரிசு')) {
      if (isTa) {
        content = `### வாரிசுச் சான்றிதழ் (Legal Heir Certificate) விண்ணப்பிக்கும் முறை

• **பயன்பாடு:** இறந்தவரின் சொத்து மாற்றம், வங்கி வைப்புத் தொகை, பணிக்கொடை (PF) மற்றும் குடும்ப ஓய்வூதியம் பெற.
• **விண்ணப்பிக்கும் முறை:** இ-சேவை போர்டல் [tnesevai.tn.gov.in](https://tnesevai.tn.gov.in/) அல்லது தாலுகா வட்டாட்சியர் அலுவலகம்.
• **தேவையான ஆவணங்கள்:** 
  1. இறந்தவரின் இறப்புச் சான்றிதழ் (Death Certificate)
  2. இறந்தவரின் ஆதார் & குடும்ப அட்டை
  3. அனைத்து சட்டப்பூர்வ வாரிசுகளின் ஆதார் & பிறப்புச் சான்றிதழ்
  4. திருமணப் பதிவுச் சான்றிதழ் (மனைவி/கணவருக்கு)
• **அரசு கட்டணம்:** ₹60.
• **வழங்கும் அதிகாரி:** கிராம நிர்வாக அலுவலர் (VAO) மற்றும் வருவாய் ஆய்வாளர் (RI) கள ஆய்வுக்குப் பின் தாலுகா வட்டாட்சியர் வழங்குவார்.`;
      } else {
        content = `### Legal Heir Certificate Guidelines

• **Purpose:** Required to transfer property, claim bank balances, provident funds, and pension benefits of a deceased person.
• **Where to Apply:** TN e-Sevai portal ([tnesevai.tn.gov.in](https://tnesevai.tn.gov.in/)) or Taluk Tahsildar Office.
• **Required Documents:**
  1. Death Certificate of deceased
  2. Aadhaar & Smart Card of deceased
  3. Aadhaar and Birth Proof of all legal heirs
  4. Marriage certificate / affidavit
• **Official Fee:** ₹60.
• **Issuing Authority:** Tahsildar of your Taluk after field verification by VAO and Revenue Inspector.`;
      }
    } else if (msg.includes('first graduate') || msg.includes('முதல் பட்டதாரி')) {
      if (isTa) {
        content = `### முதல் தலைமுறை பட்டதாரி சான்றிதழ் (First Graduate)

• **பயன்பாடு:** பொறியியல் (Engineering) மற்றும் மருத்துவக் கலந்தாய்வில் (Counselling) சேரும் மாணவர்களுக்கு முழுக் கல்விக் கட்டண விலக்கு (Tuition Fee Concession).
• **நிபந்தனை:** குடும்பத்தில் இதற்கு முன் பெற்றோர், உடன்பிறப்புகள் யாரும் பட்டப்படிப்பு முடித்திருக்கக் கூடாது.
• **விண்ணப்பிக்கும் தளம்:** தமிழ்நாடு இ-சேவை (tnesevai.tn.gov.in) அல்லது அரசு இ-சேவை மையம். கட்டணம்: ₹60.
• **ஆவணங்கள்:** மாணவரின் பள்ளி மாற்றுச் சான்றிதழ் (TC), 10 & 12 மதிப்பெண் சான்றிதழ், பெற்றோரின் பள்ளி மாற்றுச் சான்றிதழ் (படிக்காதவர் உறுதிமொழி), ஸ்மார்ட் கார்டு.`;
      } else {
        content = `### First Graduate Certificate (Tuition Fee Concession)

• **Benefit:** Full tuition fee waiver in Government quota seats for Professional Degree courses (Engineering, Medical, Agri).
• **Rule:** No member in the family (parents, siblings) should have graduated from university previously.
• **Portal:** Apply via TN e-Sevai ([tnesevai.tn.gov.in](https://tnesevai.tn.gov.in/)). Fee: ₹60.
• **Documents:** Student TC & Marksheets, Parents' TC / non-graduate affidavit, Smart Family Card.`;
      }
    } else {
      // Community Certificate
      if (isTa) {
        content = `### சாதிச் சான்றிதழ் (Community Certificate) விண்ணப்பிக்கும் முறை

• **பயன்பாடு:** பள்ளி/கல்லூரி சேர்க்கை, அரசு வேலைவாய்ப்பு மற்றும் இடஒதுக்கீடு சலுகைகள் பெற.
• **விண்ணப்பிக்கும் முறை:** தமிழ்நாடு இ-சேவை போர்டல் [tnesevai.tn.gov.in](https://tnesevai.tn.gov.in/) அல்லது அருகிலுள்ள அரசு இ-சேவை மையத்தில்.
• **தேவையான ஆவணங்கள்:**
  1. ஸ்மார்ட் குடும்ப அட்டை (Ration Card)
  2. விண்ணப்பதாரரின் ஆதார் அட்டை
  3. பெற்றோரின் சாதிச் சான்றிதழ் அல்லது பள்ளி மாற்றுச் சான்றிதழ் (TC)
  4. பாஸ்போர்ட் அளவு புகைப்படம்
• **அரசு கட்டணம்:** ₹60.
• **வழங்கப்படும் காலம்:** 15 வேலை நாட்கள்.
• **வழங்கும் அதிகாரி:** தாலுகா மண்டல துணை வட்டாட்சியர் (Zonal Deputy Tahsildar).`;
      } else {
        content = `### Community Certificate Application Guide

• **Purpose:** Mandatory for admissions, reservations, recruitment, and scholarships.
• **Portal:** Apply online via TN e-Sevai ([tnesevai.tn.gov.in](https://tnesevai.tn.gov.in/)) or any Arasu e-Sevai centre.
• **Required Documents:**
  1. Smart Family Card (TNPDS)
  2. Aadhaar Card
  3. Parent's Community Certificate or School TC
  4. Applicant Passport Photo
• **Official Fee:** ₹60.
• **Processing Time:** 15 working days.
• **Issuing Authority:** Zonal Deputy Tahsildar of your Taluk.`;
      }
    }
    suggestedQuestions = isTa
      ? ["வருமான சான்றிதழ் பெறுவது எப்படி?", "வாரிசு சான்றிதழ் வாங்க என்ன ஆவணங்கள் வேண்டும்?", "இ-சேவை மைய கட்டண விபரம்"]
      : ["How to apply for Income Certificate?", "Documents needed for Legal Heir Certificate", "e-Sevai fee structure"];
    sources = [{
      title: "Tamil Nadu e-Governance Agency (TNeGA) e-Sevai Portal",
      source_url: "https://www.tnesevai.tn.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Revenue & Disaster Management Department"
    }];
  }

  // 12. Smart Family Card / TNPDS Ration Card
  else if (
    msg.includes('ration') || msg.includes('smart card') || msg.includes('tnpds') ||
    msg.includes('ரேஷன்') || msg.includes('குடும்ப அட்டை') || msg.includes('ஸ்மார்ட் கார்டு')
  ) {
    if (isTa) {
      content = `### தமிழ்நாடு ஸ்மார்ட் குடும்ப அட்டை (TNPDS) சேவைகள்

**1. ஆன்லைன் சேவைகள்:**
• [tnpds.gov.in](https://www.tnpds.gov.in/) போர்ட்டல் மூலம் பின்வரும் சேவைகளை வீட்டிலிருந்தே செய்யலாம்:
  - புதிய ஸ்மார்ட் குடும்ப அட்டைக்கு விண்ணப்பித்தல்
  - குடும்ப உறுப்பினர் பெயர் சேர்த்தல் (குழந்தையின் பிறப்புச் சான்றிதழ் + ஆதார்)
  - குடும்ப உறுப்பினர் பெயர் நீக்குதல் (இறப்புச் சான்றிதழ் / திருமணச் சான்றிதழ்)
  - முகவரி மாற்றம் & நியாயவிலைக் கடை மாற்றம்

**2. கட்டணமில்லா உதவி எண்கள்:**
• பொது விநியோகத் திட்ட உதவி எண்: **1967** அல்லது **1800-425-5901**
• ராமநாதபுரம் மாவட்ட உணவுப்பொருள் வழங்கல் அலுவலர்: ஆட்சியர் வளாகம், ராமநாதபுரம்.`;
      suggestedQuestions = [
        "ரேஷன் கார்டில் குடும்பத் தலைவர் பெயர் மாற்றுவது எப்படி?",
        "மகளிர் உரிமைத் திட்டத்திற்கு ரேஷன் கார்டு கட்டாயமா?",
        "இ-சேவை மையத்தில் பெயர் சேர்க்க எவ்வளவு கட்டணம்?"
      ];
    } else {
      content = `### Tamil Nadu Smart Family Card (TNPDS) Citizen Services

**1. Available Online Services:**
• Accessible via [tnpds.gov.in](https://www.tnpds.gov.in/) or Arasu e-Sevai centres:
  - Apply for new Smart Family Card
  - Add family member (Birth Certificate + Aadhaar required)
  - Remove member (Marriage proof or Death Certificate)
  - Address change & Fair Price Shop modification

**2. Toll-Free Helplines:**
• PDS Consumer Helpline: **1967** or **1800-425-5901**
• Local Authority: District Supply Officer, Collectorate, Ramanathapuram.`;
      suggestedQuestions = [
        "How to change head of family in Smart Ration Card?",
        "Is Smart Card mandatory for Magalir Urimai Thittam?",
        "e-Sevai fee for Smart Card updates"
      ];
    }
    sources = [{
      title: "Tamil Nadu Civil Supplies and Consumer Protection Department",
      source_url: "https://www.tnpds.gov.in/",
      last_verified_date: "2026-10-22",
      department: "Civil Supplies Department"
    }];
  }

  // 13. Public Grievance Day & Collectorate (1100 / குறைதீர்க்கும் நாள்)
  else if (
    msg.includes('grievance') || msg.includes('collectorate') || msg.includes('monday') ||
    msg.includes('petition') || msg.includes('1100') || msg.includes('குறைதீர்க்கும் நாள்') ||
    msg.includes('ஆட்சியர் மனு') || msg.includes('முதல்வரின் முகவரி')
  ) {
    if (isTa) {
      if (isNagapattinam) {
        content = `### நாகப்பட்டினம் மக்கள் குறைதீர்ப்பு வழிகாட்டல்

**1. வாராந்திர மக்கள் குறைதீர்க்கும் நாள் முகாம்:**
• **நாள் & நேரம்:** ஒவ்வொரு திங்கட்கிழமையும் காலை 10:00 மணி முதல் மதியம் 1:30 மணி வரை.
• **இடம்:** மாவட்ட ஆட்சியர் கூட்டரங்கம், வெளிப்பாளையம், நாகப்பட்டினம்.
• மாவட்ட ஆட்சியர் நேரடியாக பொதுமக்களிடம் இருந்து மனுக்களைப் பெற்று துறை அதிகாரிகளுக்கு உத்தரவிடுகிறார்.

**2. சிறப்பு மாத குறைதீர்க்கும் கூட்டங்கள்:**
• **விவசாயிகள் குறைதீர்க்கும் நாள்:** மாதத்தின் 3-வது வியாழக்கிழமை / கடைசி வெள்ளி.
• **மீனவர்கள் குறைதீர்க்கும் நாள்:** மாதத்தின் 2-வது வெள்ளிக்கிழமை.

**3. ஆன்லைன் மனு & முதல்வரின் முகவரி:**
• [cmhelpline.tnega.org](https://cmhelpline.tnega.org/) அல்லது **1100** என்ற கட்டணமில்லா தொலைபேசி எண் மூலமாக 24 மணி நேரமும் மனு பதிவு செய்யலாம்.`;
        suggestedQuestions = [
          "நாகப்பட்டினம் மாவட்ட அவசர கட்டுப்பாட்டு அறை எண் என்ன?",
          "கீழ்வேளூர் வட்டாட்சியர் அலுவலக முகவரி என்ன?",
          "நாகப்பட்டினம் விவசாயிகள் குறைதீர்க்கும் நாள் நடக்கும் இடம்"
        ];
      } else {
        content = `### ராமநாதபுரம் மாவட்ட மக்கள் குறைதீர்க்கும் நாள் வழிகாட்டுதல்

**1. வாராந்திர மக்கள் குறைதீர்க்கும் நாள்:**
• **நாள் & நேரம்:** ஒவ்வொரு திங்கட்கிழமையும் காலை 10:00 மணி முதல் மதியம் 1:30 மணி வரை.
• **இடம்:** மாவட்ட ஆட்சியர் அலுவலக கூட்டரங்கம், ராமநாதபுரம்.
• மாவட்ட ஆட்சியர் நேரடியாக பொதுமக்களிடம் இருந்து கோரிக்கை மனுக்களைப் பெற்று உடனடியாக சம்பந்தப்பட்ட துறைக்கு உத்தரவிடுவார்.

**2. சிறப்பு குறைதீர்க்கும் கூட்டங்கள்:**
• **விவசாயிகள் குறைதீர்க்கும் நாள்:** மாதத்தின் கடைசி வெள்ளிக்கிழமை.
• **மீனவர்கள் குறைதீர்க்கும் நாள்:** மாதத்தின் 4-வது வெள்ளிக்கிழமை.

**3. ஆன்லைன் மனு & முதல்வரின் முகவரி:**
• [cmhelpline.tnega.org](https://cmhelpline.tnega.org/) மூலமாகவோ அல்லது **1100** என்ற கட்டணமில்லா தொலைபேசி எண் மூலமாகவோ 24 மணி நேரமும் மனு பதிவு செய்யலாம்.`;
        suggestedQuestions = [
          "ராமநாதபுரம் மாவட்ட அவசர கட்டுப்பாட்டு அறை எண் என்ன?",
          "தாலுகா வட்டாட்சியர் அலுவலக வேலை நேரம் என்ன?",
          "விவசாயிகள் குறைதீர்க்கும் நாள் நடக்கும் இடம்"
        ];
      }
    } else {
      if (isNagapattinam) {
        content = `### Nagapattinam Public Grievance Redressal Guidance

**1. Weekly Public Grievance Day:**
• **Schedule:** Every Monday from 10:00 AM to 1:30 PM.
• **Venue:** District Collectorate Conference Hall, Velipalayam, Nagapattinam.
• The District Collector directly receives petitions and directs relevant departments for timebound redressal.

**2. Specialized Monthly Grievance Meetings:**
• **Farmers Grievance Day:** 3rd Thursday / Last Friday of every month.
• **Fishermen Grievance Day:** 2nd Friday of every month.

**3. Mudhalvarin Mugavari & Online Filing:**
• File anytime at [cmhelpline.tnega.org](https://cmhelpline.tnega.org/) or call CM Helpline **1100** (Toll-Free 24x7).`;
        suggestedQuestions = [
          "Nagapattinam District Emergency Helpline number",
          "Kilvelur Tahsildar office address",
          "Venue for Farmers Grievance Day in Nagapattinam"
        ];
      } else {
        content = `### Ramanathapuram Public Grievance Redressal Guidance

**1. Weekly Public Grievance Day:**
• **Schedule:** Every Monday from 10:00 AM to 1:30 PM.
• **Venue:** District Collectorate Conference Hall, Ramanathapuram.
• The District Collector directly receives petitions and directs relevant departments for redressal.

**2. Specialized Monthly Grievance Meetings:**
• **Farmers Grievance Day:** Last Friday of every month.
• **Fishermen Grievance Day:** 4th Friday of every month.

**3. Mudhalvarin Mugavari & Online Filing:**
• File anytime at [cmhelpline.tnega.org](https://cmhelpline.tnega.org/) or call CM Helpline **1100** (Toll-Free 24x7).`;
        suggestedQuestions = [
          "Ramanathapuram District Emergency Helpline number",
          "Taluk Tahsildar office working hours",
          "Venue for Farmers Grievance Day"
        ];
      }
    }
    sources = [{
      title: isNagapattinam ? "Mudhalvarin Mugavari Portal & Nagapattinam District Administration" : "Mudhalvarin Mugavari Portal & Ramanathapuram District Administration",
      source_url: "https://cmhelpline.tnega.org/",
      last_verified_date: "2026-10-23",
      department: isNagapattinam ? "District Administration, Nagapattinam" : "District Administration, Ramanathapuram"
    }];
  }

  // 14. Disaster, Cyclones, Shelters & 1077 Helpline
  else if (
    msg.includes('disaster') || msg.includes('cyclone') || msg.includes('flood') ||
    msg.includes('rain') || msg.includes('shelter') || msg.includes('1077') ||
    msg.includes('புயல்') || msg.includes('வெள்ள') || msg.includes('மழை') ||
    msg.includes('பாதுகாப்பு மையம்') || msg.includes('கட்டுப்பாட்டு அறை')
  ) {
    if (isTa) {
      if (isNagapattinam) {
        content = `### நாகப்பட்டினம் பேரிடர் மற்றும் புயல் பாதுகாப்பு வழிகாட்டல்

**1. அவசர கால கட்டணமில்லா தொலைபேசி எண்கள் (24x7):**
• **மாவட்ட பேரிடர் கட்டுப்பாட்டு அறை (DEOC): 1077** (அல்லது 04365-251992 / 04365-252700)
• **மாநில அவசர கட்டுப்பாட்டு மையம்:** 1070
• **கடலோர காவல் படை (Marine Police):** 1093 (அல்லது 04365-247100)
• **தீயணைப்பு & மீட்புப் பணி:** 101
• **மருத்துவ அவசர ஊர்தி (Ambulance):** 108

**2. பல்நோக்கு புயல் பாதுகாப்பு மையங்கள் (MPCS):**
• நாகப்பட்டினம் மாவட்டத்தில் கோடியக்கரை (பாயிண்ட் காலிமர்), வேளாங்கண்ணி, கீச்சாங்குப்பம், நாகூர், புஷ்பவனம், செருதூர், வேதாரண்யம் நகர் உட்பட பல நவீன புயல் நிவாரண மையங்கள் தயார் நிலையில் உள்ளன.
• கீச்சாங்குப்பம் மையம்: Tsunami Rehabilitation Shelter, Keechankuppam (கொள்ளளவு: 1,500 நபர்கள்).

**3. செயலியில் உள்ள வசதி:**
• நேரலை புயல் எச்சரிக்கை மற்றும் பாதுகாப்பான நிவாரண மைய வழிகாட்டலைக் காண 'பேரிடர் பாதுகாப்பு' பக்கத்தைத் திறக்கவும்.`;
        suggestedQuestions = [
          "கீச்சாங்குப்பம் புயல் பாதுகாப்பு மையம் எங்கே உள்ளது?",
          "வேளாங்கண்ணி புயல் பாதுகாப்பு மையம் கொள்ளளவு என்ன?",
          "நாகப்பட்டினம் மாவட்ட கட்டுப்பாட்டு அறை தொலைபேசி எண்"
        ];
      } else {
        content = `### ராமநாதபுரம் பேரிடர் மற்றும் புயல் பாதுகாப்பு வழிகாட்டல்

**1. அவசர கால கட்டணமில்லா தொலைபேசி எண்கள் (24x7):**
• **மாவட்ட பேரிடர் கட்டுப்பாட்டு அறை (DEOC): 1077** (அல்லது 04567-230062)
• **மாநில அவசர கட்டுப்பாட்டு மையம்:** 1070
• **கடலோர காவல் படை (Marine Police):** 1093
• **தீயணைப்பு & மீட்புப் பணி:** 101
• **மருத்துவ அவசர ஊர்தி (Ambulance):** 108

**2. பல்நோக்கு புயல் பாதுகாப்பு மையங்கள் (MPCS):**
• ராமநாதபுரம் மாவட்டத்தில் 38 பல்நோக்கு புயல் பாதுகாப்பு மையங்கள் ராமேஸ்வரம், மண்டபம், கீழக்கரை, தொண்டி, ஏர்வாடி, பாம்பன் பகுதிகளில் முழு உணவு மற்றும் குடிநீர் வசதியுடன் தயார் நிலையில் உள்ளன.
• கீழக்கரை மையம்: புது பேருந்து நிலையம் ரோடு (MPCS Kilakarai).

**3. செயலியில் உள்ள வசதி:**
• நேரலை புயல் எச்சரிக்கை மற்றும் வரைபடப் பாதையைக் காண 'பேரிடர் பாதுகாப்பு (Disaster Help)' பக்கத்தைத் திறக்கவும்.`;
        suggestedQuestions = [
          "கீழக்கரை புயல் பாதுகாப்பு மையம் எங்கே உள்ளது?",
          "ராமேஸ்வரம் புயல் பாதுகாப்பு மையங்கள் பட்டியல்",
          "மீனவர்கள் கடலுக்குச் செல்ல எச்சரிக்கை உள்ளதா?"
        ];
      }
    } else {
      if (isNagapattinam) {
        content = `### Nagapattinam Disaster Safety & Cyclone Advisory

**1. 24x7 Emergency Toll-Free Helplines:**
• **District Emergency Operations Centre (DEOC): 1077** (or 04365-251992 / 04365-252700)
• **State Emergency Helpline:** 1070
• **Marine Police (Coastal Security):** 1093 (or 04365-247100)
• **Fire and Rescue:** 101
• **Medical Emergency Ambulance:** 108

**2. Multipurpose Cyclone Shelters (MPCS):**
• Equipped TNSDMA cyclone shelters operate along vulnerable coastal zones: Keechankuppam, Velankanni, Kodiakkarai (Point Calimere), Nagore, Pushpavanam, Seruthur, and Vedaranyam Town.
• Keechankuppam MPCS: Near Fishing Harbour road, capacity 1,500 persons.

**3. In-App Navigation:**
• Switch to the **Disaster Help** tab in this app to see live warnings and emergency route navigation to nearest Nagapattinam shelters.`;
        suggestedQuestions = [
          "Where is Keechankuppam Cyclone Shelter located?",
          "What is the capacity of Velankanni shelter?",
          "Nagapattinam Marine Police hotline"
        ];
      } else {
        content = `### Ramanathapuram Disaster Safety & Cyclone Advisory

**1. 24x7 Emergency Toll-Free Helplines:**
• **District Emergency Operations Centre (DEOC): 1077** (or 04567-230062)
• **State Emergency Helpline:** 1070
• **Marine Police:** 1093
• **Fire and Rescue:** 101
• **Medical Emergency Ambulance:** 108

**2. Multipurpose Cyclone Shelters (MPCS):**
• 38 equipped cyclone shelters operate along vulnerable coastal taluks including Rameswaram, Mandapam, Kilakarai, Thondi, Ervadi, and Pamban.
• Kilakarai Shelter: Near New Bus Stand Road (MPCS Kilakarai).

**3. In-App Navigation:**
• Switch to the **Disaster Help** tab in this app to see live warnings and emergency route navigation.`;
        suggestedQuestions = [
          "Where is the Kilakarai Cyclone Shelter located?",
          "List of shelters in Rameswaram",
          "Are there current high wave warnings for fishermen?"
        ];
      }
    }
    sources = [{
      title: isNagapattinam ? "District Disaster Management Authority (DDMA), Nagapattinam" : "District Disaster Management Authority (DDMA), Ramanathapuram",
      source_url: isNagapattinam ? "https://nagapattinam.nic.in/disaster-management/" : "https://ramanathapuram.nic.in/disaster-management/",
      last_verified_date: "2026-10-23",
      department: isNagapattinam ? "Revenue & Disaster Management, Nagapattinam" : "Revenue & Disaster Management, Ramanathapuram"
    }];
  }

  // 15. Dynamic Semantic Match against Verified Schemes
  else {
    const matchedScheme = schemes.find(s => {
      const q = msg;
      const sNameEn = (s.official_name_en || '').toLowerCase();
      const sNameTa = (s.name_ta || '').toLowerCase();
      const sCat = (s.category || '').toLowerCase();
      const sDescEn = (s.short_description_en || '').toLowerCase();
      const sDescTa = (s.short_description_ta || '').toLowerCase();

      return (
        q.includes(s.id.toLowerCase()) ||
        q.includes(s.slug.toLowerCase()) ||
        sNameEn.split(' ').some(w => w.length > 3 && q.includes(w)) ||
        sNameTa.split(' ').some(w => w.length > 3 && q.includes(w)) ||
        (sCat && q.includes(sCat))
      );
    });

    if (matchedScheme) {
      if (isTa) {
        content = `### ${matchedScheme.name_ta} (${matchedScheme.official_name_en})

**1. திட்ட நோக்கம்:**
${matchedScheme.short_description_ta || matchedScheme.detailed_description_ta || matchedScheme.short_description_en}

**2. நிதி / நலத்திட்ட உதவி:**
• ${matchedScheme.financial_benefit_desc_ta || (matchedScheme.financial_benefit_amount ? `ரூ. ${matchedScheme.financial_benefit_amount}` : 'மானியம் / நலத்திட்ட உதவி')}

**3. தகுதி வரம்புகள்:**
${(matchedScheme.eligibility_rules || []).slice(0, 3).map((r: any) => `• ${r.description_ta || r.description_en}`).join('\n') || '• ராமநாதபுரம் மாவட்ட தகுதிவாய்ந்த குடிமக்கள்'}

**4. விண்ணப்பிக்கும் முறை:**
• இணையதளம்: ${matchedScheme.official_application_url || 'அரசு இ-சேவை மையம் மூலமாக'}
• கட்டணம்: ${matchedScheme.application_fees || 'அரசு விதிகளுக்கு உட்பட்டது'}`;
        suggestedQuestions = [
          "இத்திட்டத்திற்கு என்னென்ன ஆவணங்கள் தேவை?",
          "என் சுயவிவரப்படி எனக்கு இத்திட்டம் பொருந்துமா?",
          "அருகிலுள்ள இ-சேவை மையம் எங்கே உள்ளது?"
        ];
      } else {
        content = `### ${matchedScheme.official_name_en}

**1. Objective:**
${matchedScheme.short_description_en || matchedScheme.detailed_description_en}

**2. Benefits:**
• ${matchedScheme.financial_benefit_desc_en || (matchedScheme.financial_benefit_amount ? `₹${matchedScheme.financial_benefit_amount}` : 'Government subsidy / assistance')}

**3. Eligibility Criteria:**
${(matchedScheme.eligibility_rules || []).slice(0, 3).map((r: any) => `• ${r.description_en || r.description_ta}`).join('\n') || '• Eligible Ramanathapuram district residents'}

**4. How to Apply:**
• Official Link: ${matchedScheme.official_application_url || 'Apply through Arasu e-Sevai centre'}
• Fee: ${matchedScheme.application_fees || 'As per government norms'}`;
        suggestedQuestions = [
          "What documents are needed for this scheme?",
          "Am I eligible based on my profile?",
          "Where is the nearest e-Sevai centre?"
        ];
      }
      sources = [{
        title: matchedScheme.source_name || matchedScheme.official_name_en,
        source_url: matchedScheme.source_url || matchedScheme.official_application_url,
        last_verified_date: matchedScheme.last_verified_date || '2026-10-22',
        department: matchedScheme.category
      }];
    } else {
      // General Greeting / Prompt guide
      if (isTa) {
        if (isNagapattinam) {
          content = `வணக்கம்! நான் **நாகை 360 (Nagai 360)** AI குடிமக்கள் வழிகாட்டி.

நாகப்பட்டினம் மாவட்ட மக்களுக்குரிய அனைத்து அரசு நலத்திட்டங்கள் மற்றும் சேவைகளை என்னிடம் துல்லியமாகக் கேட்கலாம்:

1. **மகளிர் & குடும்பம்:** கலைஞர் மகளிர் உரிமைத் திட்டம் (₹1,000), முத்துலட்சுமி ரெட்டி மகப்பேறு உதவி (₹18,000).
2. **வேளாண்மை & காவிரி கடைமடை:** PM-KISAN, காவிரி கடைமடை பயறு உற்பத்தி திட்டம் (உளுந்து/பாசிப்பயறு 100% விதை மானியம் & DAP தெளிப்பு).
3. **மீனவர் & உப்பள நலம்:** வேதாரண்யம் உப்பளத் தொழிலாளர் மழைக்கால நிவாரணம் (₹5,000), மீன்பிடி தடைக்கால நிவாரணம் (₹8,000), ஆழ்கடல் மீன்பிடி படகு மாற்று மானியம் (₹30 லட்சம்).
4. **கல்வி:** புதுமைப் பெண் திட்டம் (மாணவிகளுக்கு ₹1,000), தமிழ் புதல்வன் (மாணவர்களுக்கு ₹1,000), முதல் பட்டதாரி உதவி.
5. **சமூகப் பாதுகாப்பு:** முதியோர் ஓய்வூதியம் (₹1,200), மாற்றுத்திறனாளிகள் பராமரிப்பு உதவித்தொகை (₹2,000).
6. **இ-சேவை & அவசர உதவி:** சாதி/வருமான/வாரிசு சான்றிதழ்கள், முதல்வரின் முகவரி (1100), நாகப்பட்டினம் பேரிடர் கட்டுப்பாட்டு அறை (1077 / 04365-251992).

உங்களுக்குத் தேவையான திட்டத்தின் பெயரை அல்லது கேள்வியை தட்டச்சு செய்யவும் அல்லது குரல் மூலம் கேட்கவும்!`;
          suggestedQuestions = [
            "வேதாரண்யம் உப்பளத் தொழிலாளர் நிவாரணம் ₹5,000 பெறுவது எப்படி?",
            "காவிரி கடைமடை பயறு உற்பத்தி தொகுப்பு தகுதி என்ன?",
            "நாகப்பட்டினம் ஆழ்கடல் படகு மாற்று மானியம் விபரம்",
            "நாகப்பட்டினம் மாவட்ட அவசர கட்டுப்பாட்டு அறை எண் என்ன?"
          ];
        } else {
          content = `வணக்கம்! நான் **முகவை 360 (Mugavai 360)** AI குடிமக்கள் வழிகாட்டி.

ராமநாதபுரம் மாவட்ட மக்களுக்குரிய அனைத்து அரசு நலத்திட்டங்கள் மற்றும் சேவைகளை என்னிடம் துல்லியமாகக் கேட்கலாம்:

1. **மகளிர் & குடும்பம்:** கலைஞர் மகளிர் உரிமைத் திட்டம் (₹1,000), முத்துலட்சுமி ரெட்டி மகப்பேறு உதவி (₹18,000).
2. **விவசாயம்:** PM-KISAN (₹6,000), PMFBY பயிர் காப்பீடு, குண்டு மிளகாய் சொட்டுநீர் பாசன மானியம்.
3. **மீனவர் நலம்:** மீன்பிடி தடைக்கால நிவாரணம் (₹8,000), குறைந்த பருவ சேமிப்பு நிவாரணம் (₹6,000), விசைப்பொறி மானியம்.
4. **கல்வி:** புதுமைப் பெண் திட்டம் (மாணவிகளுக்கு ₹1,000), தமிழ் புதல்வன் (மாணவர்களுக்கு ₹1,000), முதல் பட்டதாரி சலுகை.
5. **சமூகப் பாதுகாப்பு:** முதியோர் ஓய்வூதியம் (₹1,200), மாற்றுத்திறனாளிகள் பராமரிப்பு உதவித்தொகை (₹2,000).
6. **இ-சேவை & அவசர உதவி:** சாதி/வருமான/வாரிசு சான்றிதழ்கள், முதல்வரின் முகவரி (1100), பேரிடர் உதவி (1077).

உங்களுக்குத் தேவையான திட்டத்தின் பெயரை அல்லது கேள்வியை தட்டச்சு செய்யவும் அல்லது குரல் மூலம் கேட்கவும்!`;
          suggestedQuestions = [
            "மகளிர் உரிமைத் தொகைக்கு விண்ணப்பிக்க என்ன தகுதி?",
            "மீனவர் தடைக்கால நிவாரணம் ₹8000 பெறுவது எப்படி?",
            "ராமநாதபுரம் குண்டு மிளகாய் மானியம் விபரம்",
            "சாதிச் சான்றிதழ் பெற என்ன ஆவணங்கள் வேண்டும்?"
          ];
        }
      } else {
        if (isNagapattinam) {
          content = `Vanakkam! I am the **Nagai 360** AI Citizen Assistant for Nagapattinam District.

You can ask me specific questions regarding any government welfare schemes, e-Sevai services, or helplines:

1. **Women & Family:** Kalaignar Magalir Urimai Thittam (₹1,000/mo), Dr. Muthulakshmi Maternity Benefit (₹18,000).
2. **Agriculture & Delta:** PM-KISAN (₹6,000/yr), Cauvery Tail-End Delta Pulse Package (100% free pulse seeds, 50% DAP spray subsidy).
3. **Fisheries & Salt Pan:** Vedaranyam Salt Pan Workers Monsoon Relief (₹5,000), Marine Fishing Ban Relief (₹8,000), Deep-Sea Tuna Long-Liner Subsidy (up to ₹30 Lakhs).
4. **Education:** Pudhumai Penn (₹1,000/mo for girls), Tamil Pudhalvan (₹1,000/mo for boys), First Graduate tuition waiver.
5. **Social Security:** Old Age Pension (₹1,200/mo), Differently Abled Maintenance Allowance (₹2,000/mo).
6. **e-Sevai & Helplines:** Community/Income/Legal Heir certificates, CM Grievance Helpline (1100), Nagapattinam DEOC (1077 / 04365-251992).

Type your question or speak using the microphone button!`;
          suggestedQuestions = [
            "How to apply for Vedaranyam Salt Pan Workers Relief ₹5,000?",
            "Cauvery Tail-end Delta Pulse Scheme seed subsidy details",
            "Nagapattinam Deep-Sea Tuna Long-liner conversion subsidy",
            "What is the emergency helpline for Nagapattinam disaster management?"
          ];
        } else {
          content = `Vanakkam! I am the **Mugavai 360** AI Citizen Assistant for Ramanathapuram District.

You can ask me specific questions regarding any government welfare schemes, e-Sevai services, or helplines:

1. **Women & Family:** Kalaignar Magalir Urimai Thittam (₹1,000/mo), Dr. Muthulakshmi Maternity Benefit (₹18,000).
2. **Agriculture:** PM-KISAN (₹6,000/yr), PMFBY Crop Insurance, Ramnad Mundu Chilli micro-irrigation subsidy.
3. **Fisheries:** Marine Fishing Ban Relief (₹8,000), Lean Period Savings Relief (₹6,000), Boat Motor subsidy.
4. **Education:** Pudhumai Penn (₹1,000/mo for girls), Tamil Pudhalvan (₹1,000/mo for boys), First Graduate tuition waiver.
5. **Social Security:** Old Age Pension (₹1,200/mo), Differently Abled Maintenance Allowance (₹2,000/mo).
6. **e-Sevai & Helplines:** Community/Income/Legal Heir certificates, CM Grievance Helpline (1100), Disaster DEOC (1077).

Type your question or speak using the microphone button!`;
          suggestedQuestions = [
            "Who is eligible for Kalaignar Magalir Urimai Thittam?",
            "How to get Marine Fishermen Ban Relief of ₹8,000?",
            "Mundu Chilli drip irrigation subsidy details",
            "What documents are needed for Community Certificate?"
          ];
        }
      }
    }
  }

  return {
    id: 'msg_' + Date.now(),
    role: 'assistant',
    content,
    sources,
    suggested_questions: suggestedQuestions,
    detected_language: isTa ? 'ta' : 'en',
    created_at: new Date().toISOString()
  };
}
