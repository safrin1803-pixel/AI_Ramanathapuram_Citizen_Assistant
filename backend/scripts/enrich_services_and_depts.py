import json
import sqlite3
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DB_PATH = BASE_DIR / "citizen_assistant.db"

services_data = [
    {
        "id": "SRV_COMMUNITY_CERT",
        "service_code": "REV-101",
        "title_en": "Community Certificate (SC / ST / BC / MBC)",
        "title_ta": "சாதிச் சான்றிதழ் (SC / ST / BC / MBC)",
        "category": "certificate",
        "department_id": "DEPT_TALUK_RMD",
        "description_en": "Official statutory certificate verifying the community / caste of the citizen for educational admissions, scholarships, and government employment reservations.",
        "description_ta": "கல்வி சேர்க்கை, கல்வி உதவித்தொகை மற்றும் அரசுப் பணிகளில் இடஒதுக்கீடு பெற குடிமகனின் சாதியை உறுதிப்படுத்தும் அதிகாரப்பூர்வ சான்றிதழ்.",
        "purpose_en": "Essential for school and college admissions, availing Central and Tamil Nadu government scholarships (Post-Matric, Pudhumai Penn, Tamil Pudhalvan), competitive exams fee waivers, and recruitment under constitutional reservation categories (SC, ST, BC, MBC, DNC).",
        "purpose_ta": "பள்ளி மற்றும் கல்லூரி சேர்க்கை, அரசு கல்வி உதவித்தொகைகள் (போஸ்ட்-மெட்ரிக், புதுமைப் பெண், தமிழ்ப் புதல்வன்), தேர்வுக் கட்டணச் சலுகைகள் மற்றும் அரசுப் பணி இடஒதுக்கீட்டுக்கு அவசியமான சான்றிதழ்.",
        "is_online_available": True,
        "online_portal_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "online_steps_json": json.dumps([
            {"step_number": 1, "title_en": "CAN Registration / Login", "title_ta": "CAN பதிவு / உள்நுழைவு", "desc_en": "Open https://www.tnesevai.tn.gov.in/citizen/ and log in with your Citizen Access Number (CAN). If you don't have one, register using your Aadhaar number and mobile OTP.", "desc_ta": "tnesevai.tn.gov.in/citizen/ தளத்திற்குச் சென்று உங்கள் CAN எண் மூலம் உள்நுழையவும். CAN எண் இல்லையெனில் ஆதார் மற்றும் மொபைல் OTP மூலம் புதிதாக பதிவு செய்யலாம்."},
            {"step_number": 2, "title_en": "Select Service REV-101", "title_ta": "REV-101 சேவையை தேர்வு செய்தல்", "desc_en": "Under 'Revenue Department' services, select 'REV-101 Community Certificate' and click 'Apply'.", "desc_ta": "வருவாய்த்துறை சேவைகள் பிரிவில் 'REV-101 Community Certificate' என்பதைத் தேர்ந்தெடுக்கவும்."},
            {"step_number": 3, "title_en": "Verify Applicant Profile", "title_ta": "விண்ணப்பதாரர் விபரம் சரிபார்த்தல்", "desc_en": "Enter your 13-digit CAN, verify the OTP sent to your registered mobile number, and your pre-filled details will load.", "desc_ta": "13 இலக்க CAN எண்ணை உள்ளிட்டு OTP மூலம் உறுதிசெய்து உங்கள் அடிப்படை தகவல்களை சரிபார்க்கவும்."},
            {"step_number": 4, "title_en": "Fill Community Details", "title_ta": "சாதி விவரங்களை நிரப்புதல்", "desc_en": "Select Religion, Community (SC/ST/BC/MBC/DNC), Sub-caste, father/mother name, and Ramanathapuram taluk/village address.", "desc_ta": "மதம், சாதிப்பிரிவு (SC/ST/BC/MBC), உட்பிரிவு, பெற்றோர் பெயர் மற்றும் தாலுகா, கிராம முகவரியை உள்ளிடவும்."},
            {"step_number": 5, "title_en": "Upload Mandatory Documents", "title_ta": "முக்கிய ஆவணங்களை பதிவேற்றுதல்", "desc_en": "Upload applicant photo (JPEG < 50KB), Address proof (PDF/JPEG < 200KB), Father/Mother community cert (PDF < 200KB), and School TC/Self-declaration.", "desc_ta": "புகைப்படம் (50KB-க்குள்), முகவரிச் சான்று, பெற்றோர் சாதிச் சான்றிதழ் மற்றும் பள்ளி மாற்றுச் சான்றிதழை பதிவேற்றவும்."},
            {"step_number": 6, "title_en": "Pay Verified Fee", "title_ta": "அரசு கட்டணம் செலுத்துதல்", "desc_en": "Pay the statutory government fee of ₹60.00 online using UPI, Net Banking, or Debit Card.", "desc_ta": "அரசு நிர்ணயித்த ₹60 கட்டணத்தை UPI, நெட் பேங்கிங் அல்லது கார்டு மூலம் செலுத்தவும்."},
            {"step_number": 7, "title_en": "Track Application", "title_ta": "விண்ணப்பத்தைக் கண்காணித்தல்", "desc_en": "Save the generated Application Reference Number (TN-...) to track progress through VAO -> RI -> Deputy Tahsildar.", "desc_ta": "விண்ணப்ப குறிப்பு எண்ணை (TN-...) குறித்துக்கொண்டு VAO, RI மற்றும் துணை வட்டாட்சியர் ஒப்புதல் நிலையை கண்காணிக்கவும்."},
            {"step_number": 8, "title_en": "Download Certificate", "title_ta": "சான்றிதழ் பதிவிறக்கம்", "desc_en": "Once digitally approved within 15 working days, download the certificate with official QR code directly from the portal.", "desc_ta": "15 வேலை நாட்களுக்குள் டிஜிட்டல் கையொப்பமிட்ட QR குறியீட்டுடன் கூடிய சான்றிதழை பதிவிறக்கம் செய்துகொள்ளலாம்."}
        ], ensure_ascii=False),
        "mandatory_documents_json": json.dumps([
            {"name_en": "Applicant Photo", "name_ta": "விண்ணப்பதாரர் பாஸ்போர்ட் புகைப்படம்", "why_needed_en": "Printed on official digital certificate", "why_needed_ta": "சான்றிதழில் அச்சிடப்படும் பாஸ்போர்ட் அளவு புகைப்படம்", "formats": "JPEG, PNG", "max_size": "50 KB", "is_mandatory": True},
            {"name_en": "Address Proof (Smart Ration Card / Aadhaar)", "name_ta": "முகவரிச் சான்று (ரேஷன் கார்டு / ஆதார்)", "why_needed_en": "Proves residence in Ramanathapuram district", "why_needed_ta": "ராமநாதபுரம் மாவட்டத்தில் வசிப்பதை உறுதிப்படுத்த", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Self-Declaration Form", "name_ta": "சுய அறிவிப்புப் படிவம்", "why_needed_en": "Statutory self-attestation downloaded from portal", "why_needed_ta": "இ-சேவை தளத்திலிருந்து பதிவிறக்கம் செய்து கையொப்பமிட்ட பிரகடனம்", "formats": "PDF", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "School Transfer Certificate (TC) or 10th Marksheet", "name_ta": "பள்ளி மாற்றுச் சான்றிதழ் (TC) / 10ஆம் வகுப்பு மதிப்பெண் சான்றிதழ்", "why_needed_en": "Corroborates community recorded in educational institutions", "why_needed_ta": "கல்வி ஆவணங்களில் குறிப்பிடப்பட்டுள்ள சாதியை உறுதிப்படுத்த", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": True}
        ], ensure_ascii=False),
        "conditional_documents_json": json.dumps([
            {"name_en": "Father / Mother / Sibling Community Certificate", "name_ta": "தந்தை / தாய் / உடன்பிறந்தோரின் சாதிச் சான்றிதழ்", "condition_en": "Mandatory if family members possess an existing certificate. If neither parent has a certificate, direct field enquiry by Village Administrative Officer (VAO) and two village witness statements are conducted.", "condition_ta": "குடும்பத்தினரிடம் சான்றிதழ் இருந்தால் சமர்ப்பிக்க வேண்டும். இல்லையெனில் கிராம நிர்வாக அலுவலர் நேரடி கள விசாரணை செய்து இரு சாட்சிகள் மூலம் உறுதிசெய்வார்.", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": False},
            {"name_en": "Inter-caste Marriage Certificate", "name_ta": "கலப்புத் திருமணச் சான்றிதழ்", "condition_en": "Required only if parents had an inter-caste marriage, to confirm community elected by parents for the child.", "condition_ta": "பெற்றோர் கலப்புத் திருமணம் செய்திருந்தால் மட்டும் சமர்ப்பிக்க வேண்டும்.", "formats": "PDF", "max_size": "200 KB", "is_mandatory": False}
        ], ensure_ascii=False),
        "required_documents_json": json.dumps(["Applicant Photo (JPEG < 50KB)", "Smart Ration Card / Aadhaar (PDF < 200KB)", "School Transfer Certificate (TC)", "Father / Mother Community Certificate (if available)", "Signed Self-Declaration"], ensure_ascii=False),
        "official_fee_inr": 60.0,
        "processing_time_days": 15,
        "physical_application_en": "Visit any nearest Arasu e-Sevai Centre or the Taluk Office e-Sevai counter (Ramanathapuram, Rameswaram, Paramakudi, Mudukulathur, Kamuthi, Kadaladi, Thiruvadanai, Kilakarai, RS Mangalam). Bring original documents for instant operator scanning, pay ₹60 cash or UPI, and get your printed acknowledgement slip with tracking number.",
        "physical_application_ta": "ராமநாதபுரம் மாவட்டத்திலுள்ள 9 தாலுகா அலுவலகங்கள் அல்லது அரசு இ-சேவை மையங்களுக்கு அசல் ஆவணங்களுடன் நேரில் சென்று ₹60 கட்டணம் செலுத்தி, விண்ணப்ப ரசீதைப் பெற்றுக்கொள்ளலாம்.",
        "offline_office_type": "Nearest Arasu e-Sevai Centre or Taluk Office",
        "validity_period": "Permanent / வாழ்நாள் முழுவதும் செல்லுபடியாகும்",
        "helpline_numbers": "1800-425-1333 (e-Sevai Toll-Free) / 1100 (CM Helpline) / 04567-230056 (Collectorate)",
        "source_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "last_verified_date": "2026-10-22",
        "data_confidence": "verified",
        "troubleshooting_next_step_en": "Step 1: Check your documents against the checklist. Step 2: Open https://www.tnesevai.tn.gov.in/citizen/ to apply with CAN or visit your nearest Taluk e-Sevai counter.",
        "troubleshooting_next_step_ta": "படி 1: ஆவண சரிபார்ப்புப் பட்டியலில் உள்ளவற்றை சரிபார்க்கவும். படி 2: tnesevai.tn.gov.in/citizen/ தளத்தில் CAN மூலம் விண்ணப்பிக்கவும் அல்லது அருகில் உள்ள தாலுகா இ-சேவை மையத்தை அணுகவும்."
    },
    {
        "id": "SRV_INCOME_CERT",
        "service_code": "REV-102",
        "title_en": "Income Certificate",
        "title_ta": "வருமானச் சான்றிதழ்",
        "category": "certificate",
        "department_id": "DEPT_TALUK_RMD",
        "description_en": "Statutory certificate declaring the annual income of the family from all sources, essential for government welfare schemes, scholarships, and fee concessions.",
        "description_ta": "அரசு நலத்திட்டங்கள், கல்வி உதவித்தொகை மற்றும் கல்விக் கட்டணச் சலுகைகளைப் பெற குடும்பத்தின் அனைத்து வழிகளிலிருந்தும் வரும் ஆண்டு வருமானத்தை உறுதிப்படுத்தும் சான்றிதழ்.",
        "purpose_en": "Required to prove income ceiling for schemes like Kalaignar Magalir Urimai Thittam (< ₹2.5 Lakhs), First Graduate Concession, BC/MBC/SC/ST scholarships, bank education loans, and housing schemes.",
        "purpose_ta": "கலைஞர் மகளிர் உரிமைத் திட்டம் (ஆண்டு வருமானம் ₹2.5 லட்சத்திற்குள்), கல்வி உதவித்தொகைகள், கல்விக் கடன் மற்றும் அரசு வீட்டு வசதி திட்டங்களுக்கு குடும்ப ஆண்டு வருமானத்தை நிரூபிக்க தேவைப்படும் சான்றிதழ்.",
        "is_online_available": True,
        "online_portal_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "online_steps_json": json.dumps([
            {"step_number": 1, "title_en": "CAN Login", "title_ta": "CAN மூலம் உள்நுழைவு", "desc_en": "Login to https://www.tnesevai.tn.gov.in/citizen/ using your CAN number.", "desc_ta": "tnesevai.tn.gov.in/citizen/ தளத்தில் CAN எண் உள்ளிட்டு உள்நுழையவும்."},
            {"step_number": 2, "title_en": "Select REV-102", "title_ta": "REV-102 தேர்வு", "desc_en": "Click on Revenue Department -> REV-102 Income Certificate.", "desc_ta": "வருவாய்த்துறை சேவைகள் -> REV-102 வருமானச் சான்றிதழை தேர்வு செய்யவும்."},
            {"step_number": 3, "title_en": "Enter Income Details", "title_ta": "வருமான விபரம் உள்ளீடு", "desc_en": "Declare annual income from salary, agriculture, business, and other sources for each family member.", "desc_ta": "குடும்ப உறுப்பினர்களின் ஊதியம், விவசாயம், தொழில் மூலமான ஆண்டு வருமானத்தை தனித்தனியாக உள்ளிடவும்."},
            {"step_number": 4, "title_en": "Upload Documents", "title_ta": "ஆவணங்கள் பதிவேற்றம்", "desc_en": "Upload Photo, Ration card, Aadhaar, and Salary Slip / Income Affidavit / Land Adangal.", "desc_ta": "புகைப்படம், ரேஷன் கார்டு, ஆதார் மற்றும் ஊதியச் சான்று அல்லது நில வருவாய் ஆவணங்களை பதிவேற்றவும்."},
            {"step_number": 5, "title_en": "Pay ₹60 Fee", "title_ta": "₹60 கட்டணம் செலுத்துதல்", "desc_en": "Pay statutory ₹60 fee online and save the TN acknowledgement number.", "desc_ta": "₹60 கட்டணத்தை ஆன்லைனில் செலுத்தி விண்ணப்ப ரசீதைப் பெறவும்."},
            {"step_number": 6, "title_en": "Digital Approval", "title_ta": "டிஜிட்டல் ஒப்புதல்", "desc_en": "VAO and RI verify income; certificate approved by Tahsildar in 15 working days.", "desc_ta": "VAO மற்றும் RI கள ஆய்வுக்குப் பின் 15 வேலை நாட்களுக்குள் சான்றிதழ் வழங்கப்படும்."}
        ], ensure_ascii=False),
        "mandatory_documents_json": json.dumps([
            {"name_en": "Applicant Photo", "name_ta": "விண்ணப்பதாரர் புகைப்படம்", "why_needed_en": "Passport photo for certificate", "why_needed_ta": "சான்றிதழில் அச்சிடப்படும் புகைப்படம்", "formats": "JPEG, PNG", "max_size": "50 KB", "is_mandatory": True},
            {"name_en": "Aadhaar Card", "name_ta": "ஆதார் அட்டை", "why_needed_en": "Primary identity verification", "why_needed_ta": "அடையாள சரிபார்ப்பு", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Smart Ration Card", "name_ta": "ஸ்மார்ட் குடும்ப அட்டை", "why_needed_en": "Verifies family members list and household address", "why_needed_ta": "குடும்ப உறுப்பினர்கள் மற்றும் வசிப்பிட விபரம்", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Self-Declaration / Income Affidavit", "name_ta": "சுய அறிவிப்பு / வருமான உறுதிமொழிப் படிவம்", "why_needed_en": "Statutory declaration of annual income", "why_needed_ta": "வருமானம் குறித்த சுய உறுதிமொழி", "formats": "PDF", "max_size": "200 KB", "is_mandatory": True}
        ], ensure_ascii=False),
        "conditional_documents_json": json.dumps([
            {"name_en": "Salary Certificate / Form 16 / Pay Slip", "name_ta": "ஊதியச் சான்றிதழ் / சம்பள ரசீது", "condition_en": "Mandatory for salaried employees in government or private sectors.", "condition_ta": "அரசு அல்லது தனியார் துறையில் மாத ஊதியம் பெறுபவர்களுக்கு கட்டாயம்.", "formats": "PDF", "max_size": "200 KB", "is_mandatory": False},
            {"name_en": "Land Records (Patta / Chitta / Adangal)", "name_ta": "நில ஆவணங்கள் (பட்டா / அடங்கல்)", "condition_en": "Required for farmers deriving income from agriculture.", "condition_ta": "விவசாய வருமானம் கொண்ட விவசாயிகளுக்கு தேவைப்படும்.", "formats": "PDF", "max_size": "200 KB", "is_mandatory": False}
        ], ensure_ascii=False),
        "required_documents_json": json.dumps(["Applicant Photo", "Aadhaar Card", "Smart Ration Card", "Salary Slip or Income Affidavit", "Self-Declaration"], ensure_ascii=False),
        "official_fee_inr": 60.0,
        "processing_time_days": 15,
        "physical_application_en": "Visit any of the 9 Ramanathapuram Taluk Offices or Arasu e-Sevai Centres with original documents. Pay ₹60 and obtain printed receipt.",
        "physical_application_ta": "ராமநாதபுரம் மாவட்டத்தின் 9 தாலுகா அலுவலக இ-சேவை மையங்களில் அசல் ஆவணங்களுடன் விண்ணப்பித்து ரசீது பெறலாம்.",
        "offline_office_type": "Nearest e-Sevai Centre or Taluk Office",
        "validity_period": "1 Year / 1 வருடம் மட்டும் செல்லுபடியாகும்",
        "helpline_numbers": "1800-425-1333 / 1100 / 04567-230056",
        "source_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "last_verified_date": "2026-10-22",
        "data_confidence": "verified",
        "troubleshooting_next_step_en": "Gather your family Aadhaar cards and income proof, then submit on tnesevai.tn.gov.in or visit your Taluk e-Sevai centre.",
        "troubleshooting_next_step_ta": "குடும்ப உறுப்பினர்களின் ஆதார் மற்றும் வருமான ஆதாரங்களை சேகரித்து இ-சேவை தளத்தில் விண்ணப்பிக்கவும்."
    },
    {
        "id": "SRV_NATIVITY_CERT",
        "service_code": "REV-103",
        "title_en": "Nativity / Residence Certificate",
        "title_ta": "இருப்பிடச் சான்றிதழ் / குடியிருப்புச் சான்றிதழ்",
        "category": "certificate",
        "department_id": "DEPT_TALUK_RMD",
        "description_en": "Official certificate confirming continuous residence or birth nativity in Ramanathapuram district, Tamil Nadu.",
        "description_ta": "தமிழ்நாடு மற்றும் ராமநாதபுரம் மாவட்டத்தில் தொடர்ச்சியாக வசித்து வருவதை அல்லது பிறந்த இடத்தை உறுதிப்படுத்தும் அதிகாரப்பூர்வ சான்றிதழ்.",
        "purpose_en": "Required for state quota admissions in Engineering (TNEA) and Medical (NEET), Tamil Nadu public service commissions (TNPSC), police recruitment, and district welfare priorities.",
        "purpose_ta": "பொறியியல் (TNEA) மற்றும் மருத்துவ (NEET) சேர்க்கைகளில் தமிழக அரசு ஒதுக்கீடு பெறவும், TNPSC தேர்வுகள் மற்றும் மாவட்ட முன்னுரிமைகளுக்கு அவசியமான சான்றிதழ்.",
        "is_online_available": True,
        "online_portal_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "online_steps_json": json.dumps([
            {"step_number": 1, "title_en": "Login to e-Sevai", "title_ta": "இ-சேவை உள்நுழைவு", "desc_en": "Login with CAN at https://www.tnesevai.tn.gov.in/citizen/.", "desc_ta": "tnesevai.tn.gov.in/citizen/ தளத்தில் உள்நுழையவும்."},
            {"step_number": 2, "title_en": "Select REV-103", "title_ta": "REV-103 தேர்வு", "desc_en": "Select REV-103 Nativity Certificate under Revenue Department.", "desc_ta": "வருவாய்த்துறை சேவைகளில் REV-103 இருப்பிடச் சான்றிதழை தேர்வு செய்யவும்."},
            {"step_number": 3, "title_en": "Fill Residence History", "title_ta": "வசிப்பிட விபரம் உள்ளீடு", "desc_en": "Provide years of continuous residence at Ramanathapuram district address.", "desc_ta": "ராமநாதபுரம் முகவரியில் தொடர்ச்சியாக வசிக்கும் ஆண்டுகளை உள்ளிடவும்."},
            {"step_number": 4, "title_en": "Upload Proofs", "title_ta": "ஆதாரங்கள் பதிவேற்றம்", "desc_en": "Upload Photo, Ration card, Birth Certificate or continuous study certificate (5 years).", "desc_ta": "புகைப்படம், ரேஷன் அட்டை, பிறப்புச் சான்றிதழ் அல்லது 5 ஆண்டுகள் படிப்பு சான்றிதழை பதிவேற்றவும்."},
            {"step_number": 5, "title_en": "Pay ₹60", "title_ta": "₹60 செலுத்துதல்", "desc_en": "Pay statutory fee of ₹60 via online payment gateway.", "desc_ta": "₹60 கட்டணத்தை ஆன்லைனில் செலுத்தவும்."},
            {"step_number": 6, "title_en": "Download Certificate", "title_ta": "சான்றிதழ் பதிவிறக்கம்", "desc_en": "Delivered within 7 working days with digital signature.", "desc_ta": "7 வேலை நாட்களுக்குள் டிஜிட்டல் சான்றிதழை பதிவிறக்கலாம்."}
        ], ensure_ascii=False),
        "mandatory_documents_json": json.dumps([
            {"name_en": "Applicant Photo", "name_ta": "விண்ணப்பதாரர் புகைப்படம்", "why_needed_en": "Passport photograph for certificate", "why_needed_ta": "சான்றிதழில் அச்சிடப்படும் புகைப்படம்", "formats": "JPEG, PNG", "max_size": "50 KB", "is_mandatory": True},
            {"name_en": "Aadhaar Card", "name_ta": "ஆதார் அட்டை", "why_needed_en": "Identity and address proof", "why_needed_ta": "அடையாள மற்றும் முகவரி ஆதாரம்", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Smart Ration Card / Gas Bill / Voter ID", "name_ta": "ரேஷன் கார்டு / வாக்காளர் அட்டை", "why_needed_en": "Proof of long-term residence in Ramanathapuram", "why_needed_ta": "ராமநாதபுரத்தில் வசித்து வருவதற்கான ஆதாரம்", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Birth Certificate or 5 Consecutive Years Study Certificate", "name_ta": "பிறப்புச் சான்றிதழ் அல்லது 5 ஆண்டு பள்ளி படிப்புச் சான்றிதழ்", "why_needed_en": "Statutory proof of birth nativity or continuous schooling in TN", "why_needed_ta": "தமிழகத்தில் பிறந்ததற்கான அல்லது தொடர் படிப்புக்கான ஆதாரம்", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": True}
        ], ensure_ascii=False),
        "conditional_documents_json": json.dumps([
            {"name_en": "Parents Nativity / Study Certificate", "name_ta": "பெற்றோரின் இருப்பிடச் சான்றிதழ் / பள்ளி சான்றிதழ்", "condition_en": "Required if applicant was born outside Tamil Nadu but parents are native residents.", "condition_ta": "விண்ணப்பதாரர் வெளி மாநிலத்தில் பிறந்து பெற்றோர் தமிழகத்தை பூர்வீகமாகக் கொண்டிருந்தால் தேவைப்படும்.", "formats": "PDF", "max_size": "200 KB", "is_mandatory": False}
        ], ensure_ascii=False),
        "required_documents_json": json.dumps(["Applicant Photo", "Aadhaar Card", "Smart Ration Card", "Birth Certificate or 5 Years School Study Certificate", "Self-Declaration"], ensure_ascii=False),
        "official_fee_inr": 60.0,
        "processing_time_days": 7,
        "physical_application_en": "Apply in person at any Ramanathapuram Taluk Office or Arasu e-Sevai Centre.",
        "physical_application_ta": "அருகிலுள்ள அரசு இ-சேவை மையம் அல்லது தாலுகா அலுவலகத்தில் அசல் சான்றிதழ்களுடன் விண்ணப்பிக்கலாம்.",
        "offline_office_type": "Nearest e-Sevai Centre or Taluk Office",
        "validity_period": "Permanent / நிரந்தரமானது",
        "helpline_numbers": "1800-425-1333 / 1100 / 04567-230056",
        "source_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "last_verified_date": "2026-10-22",
        "data_confidence": "verified",
        "troubleshooting_next_step_en": "Prepare birth certificate and school study certificates before beginning application.",
        "troubleshooting_next_step_ta": "பிறப்புச் சான்றிதழ் மற்றும் படிப்புச் சான்றிதழ்களை தயார் செய்து விண்ணப்பிக்கவும்."
    },
    {
        "id": "SRV_FIRST_GRADUATE",
        "service_code": "REV-104",
        "title_en": "First Graduate Certificate",
        "title_ta": "முதல் பட்டதாரி சான்றிதழ்",
        "category": "education",
        "department_id": "DEPT_TALUK_RMD",
        "description_en": "Enables tuition fee exemption for students entering professional degree courses (Engineering, Medicine, Agriculture) when no other member in the family is a graduate.",
        "description_ta": "குடும்பத்தில் எவரும் பட்டதாரி இல்லாத நிலையில், உயர்கல்வி மற்றும் தொழிற்கல்வி பயிலும் மாணவர்களுக்கு கல்விக் கட்டண விலக்கு பெற வழங்கப்படும் சான்றிதழ்.",
        "purpose_en": "Provides 100% tuition fee waiver in government quota seats for professional degree courses (B.E., B.Tech, MBBS, BDS, B.Sc Agri) saving ₹25,000 to ₹50,000 per year.",
        "purpose_ta": "பொறியியல், மருத்துவம், விவசாயம் போன்ற தொழிற்கல்வி படிப்புகளில் அரசு ஒதுக்கீட்டு இடங்களில் பயிலும் முதல் தலைமுறை பட்டதாரி மாணவர்களுக்கு கல்விக் கட்டண விலக்கு பெற உதவும்.",
        "is_online_available": True,
        "online_portal_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "online_steps_json": json.dumps([
            {"step_number": 1, "title_en": "Login to e-Sevai", "title_ta": "இ-சேவை உள்நுழைவு", "desc_en": "Login with CAN at https://www.tnesevai.tn.gov.in/citizen/.", "desc_ta": "tnesevai.tn.gov.in/citizen/ தளத்தில் உள்நுழையவும்."},
            {"step_number": 2, "title_en": "Select REV-104", "title_ta": "REV-104 தேர்வு", "desc_en": "Select REV-104 First Graduate Certificate.", "desc_ta": "REV-104 முதல் பட்டதாரி சான்றிதழை தேர்வு செய்யவும்."},
            {"step_number": 3, "title_en": "Family Tree Details", "title_ta": "குடும்ப விவரங்கள்", "desc_en": "Fill educational qualifications of father, mother, brothers, and sisters.", "desc_ta": "தந்தை, தாய், சகோதர சகோதரிகளின் கல்வித் தகுதியை உள்ளிடவும்."},
            {"step_number": 4, "title_en": "Upload Documents", "title_ta": "ஆவணங்கள் பதிவேற்றம்", "desc_en": "Upload 10th/12th marksheets, family members TCs, Joint Declaration.", "desc_ta": "மதிப்பெண் சான்றிதழ், குடும்பத்தினரின் TC மற்றும் கூட்டறிக்கையை பதிவேற்றவும்."},
            {"step_number": 5, "title_en": "Pay ₹60 & Submit", "title_ta": "₹60 கட்டணம் & சமர்ப்பித்தல்", "desc_en": "Pay ₹60 fee online. Verification takes 15 days.", "desc_ta": "₹60 கட்டணம் செலுத்தி விண்ணப்பத்தை சமர்ப்பிக்கவும்."}
        ], ensure_ascii=False),
        "mandatory_documents_json": json.dumps([
            {"name_en": "Applicant Photo", "name_ta": "விண்ணப்பதாரர் புகைப்படம்", "why_needed_en": "Certificate photo", "why_needed_ta": "சான்றிதழ் புகைப்படம்", "formats": "JPEG", "max_size": "50 KB", "is_mandatory": True},
            {"name_en": "Applicant 10th & 12th Marksheets", "name_ta": "10 மற்றும் 12ஆம் வகுப்பு மதிப்பெண் சான்றிதழ்", "why_needed_en": "Proof of higher secondary completion", "why_needed_ta": "மேல்நிலைக் கல்வி முடித்ததற்கான ஆதாரம்", "formats": "PDF", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Joint Declaration Form", "name_ta": "பெற்றோர் மற்றும் மாணவர் கூட்டறிக்கை", "why_needed_en": "Sworn statement that no family member has graduated", "why_needed_ta": "குடும்பத்தில் எவரும் பட்டதாரி இல்லை என்ற உறுதிமொழி", "formats": "PDF", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Smart Ration Card", "name_ta": "குடும்ப அட்டை", "why_needed_en": "Verifies family members list", "why_needed_ta": "குடும்ப உறுப்பினர்களின் விபரம்", "formats": "PDF", "max_size": "200 KB", "is_mandatory": True}
        ], ensure_ascii=False),
        "conditional_documents_json": json.dumps([
            {"name_en": "Transfer Certificates of Father, Mother & Siblings", "name_ta": "பெற்றோர் மற்றும் உடன் பிறந்தோரின் மாற்றுச் சான்றிதழ் (TC)", "condition_en": "Required to prove that father, mother, and siblings did not graduate. If non-literate, non-formal education declaration is accepted.", "condition_ta": "பெற்றோர் மற்றும் உடன் பிறந்தோர் பட்டப்படிப்பு முடிக்கவில்லை என்பதை நிரூபிக்க தேவைப்படும்.", "formats": "PDF", "max_size": "200 KB", "is_mandatory": False}
        ], ensure_ascii=False),
        "required_documents_json": json.dumps(["Applicant Photo", "10th & 12th Marksheets", "Father & Mother TCs or Non-Graduate Declarations", "Siblings TCs", "Smart Ration Card", "Joint Declaration"], ensure_ascii=False),
        "official_fee_inr": 60.0,
        "processing_time_days": 15,
        "physical_application_en": "Visit any nearest Ramanathapuram Arasu e-Sevai counter or Taluk Office with original certificates.",
        "physical_application_ta": "அருகிலுள்ள இ-சேவை மையம் அல்லது தாலுகா அலுவலகத்தில் அசல் சான்றிதழ்களுடன் சமர்ப்பிக்கலாம்.",
        "offline_office_type": "Taluk Office or e-Sevai Centre",
        "validity_period": "Permanent for Course Duration / படிப்பு காலம் முழுவதும்",
        "helpline_numbers": "1800-425-1333 / 1100 / 04567-230056",
        "source_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "last_verified_date": "2026-10-22",
        "data_confidence": "verified",
        "troubleshooting_next_step_en": "Ensure you have the Transfer Certificates (TC) of all family members before applying.",
        "troubleshooting_next_step_ta": "குடும்ப உறுப்பினர்களின் பள்ளி மாற்றுச் சான்றிதழ்களை (TC) சேகரித்து விண்ணப்பிக்கவும்."
    },
    {
        "id": "SRV_LEGAL_HEIR",
        "service_code": "REV-105",
        "title_en": "Legal Heir Certificate",
        "title_ta": "வாரிசுச் சான்றிதழ்",
        "category": "revenue",
        "department_id": "DEPT_TALUK_RMD",
        "description_en": "Establishes legal successors following the demise of a family member, required for asset transfer, PF, pensions, and insurance claims.",
        "description_ta": "குடும்ப உறுப்பினர் ஒருவர் இறந்தபின் அவரது சொத்துக்கள், வைப்புத்தொகை மற்றும் ஓய்வூதிய மாற்றங்களுக்காக சட்டப்பூர்வ வாரிசுகளை உறுதிப்படுத்தும் சான்றிதழ்.",
        "purpose_en": "Necessary for settlement of bank accounts, Provident Fund (PF), family pension claims, transfer of land patta, and government compassionate appointments.",
        "purpose_ta": "இறந்தவரின் வங்கி கணக்கு தீர்வு, வருங்கால வைப்பு நிதி (PF), குடும்ப ஓய்வூதியம், நிலப் பட்டா பெயர் மாற்றம் மற்றும் வாரிசு வேலை பெற தேவைப்படும்.",
        "is_online_available": True,
        "online_portal_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "online_steps_json": json.dumps([
            {"step_number": 1, "title_en": "Login to e-Sevai", "title_ta": "இ-சேவை உள்நுழைவு", "desc_en": "Login with CAN at https://www.tnesevai.tn.gov.in/citizen/.", "desc_ta": "tnesevai.tn.gov.in/citizen/ தளத்தில் உள்நுழையவும்."},
            {"step_number": 2, "title_en": "Select REV-105", "title_ta": "REV-105 தேர்வு", "desc_en": "Select REV-105 Legal Heir Certificate.", "desc_ta": "REV-105 வாரிசுச் சான்றிதழை தேர்வு செய்யவும்."},
            {"step_number": 3, "title_en": "Deceased Person Details", "title_ta": "இறந்தவர் விபரம்", "desc_en": "Enter deceased name, date of death, place, and death registration number.", "desc_ta": "இறந்தவரின் பெயர், இறந்த தேதி, இடம் மற்றும் இறப்பு சான்றிதழ் எண்ணை உள்ளிடவும்."},
            {"step_number": 4, "title_en": "Legal Heirs List", "title_ta": "வாரிசுகள் பட்டியல்", "desc_en": "Enter names, relationship, age, and marital status of all legal heirs.", "desc_ta": "அனைத்து சட்டப்பூர்வ வாரிசுகளின் பெயர், உறவுமுறை, வயது ஆகியவற்றை உள்ளிடவும்."},
            {"step_number": 5, "title_en": "Upload Proofs", "title_ta": "ஆவணங்கள் பதிவேற்றம்", "desc_en": "Upload Death Certificate, Legal Heirs Aadhaar, Ration Card, and Affidavit.", "desc_ta": "இறப்பு சான்றிதழ், வாரிசுகளின் ஆதார், ரேஷன் அட்டை மற்றும் உறுதிமொழிப் படிவத்தை பதிவேற்றவும்."},
            {"step_number": 6, "title_en": "Pay ₹60", "title_ta": "₹60 செலுத்துதல்", "desc_en": "Pay fee of ₹60. Issued in 15 working days following VAO enquiry.", "desc_ta": "₹60 கட்டணம் செலுத்தவும். VAO நேரடி விசாரணைக்குப் பின் 15 நாட்களில் வழங்கப்படும்."}
        ], ensure_ascii=False),
        "mandatory_documents_json": json.dumps([
            {"name_en": "Death Certificate of Deceased Person", "name_ta": "இறந்தவரின் அதிகாரப்பூர்வ இறப்புச் சான்றிதழ்", "why_needed_en": "Statutory proof of death from Municipality/Panchayat", "why_needed_ta": "இறப்பை உறுதிப்படுத்தும் அரசு சான்றிதழ்", "formats": "PDF", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Aadhaar Cards of all Legal Heirs", "name_ta": "அனைத்து வாரிசுகளின் ஆதார் அட்டைகள்", "why_needed_en": "Identity and relationship verification", "why_needed_ta": "வாரிசுகளின் அடையாள சரிபார்ப்பு", "formats": "PDF", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Ration Card of Deceased Person", "name_ta": "இறந்தவரின் குடும்ப அட்டை (ரேஷன் கார்டு)", "why_needed_en": "Establishes family composition", "why_needed_ta": "குடும்ப உறுப்பினர்களின் பதிவு ஆதாரம்", "formats": "PDF", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Legal Heir Notarized Affidavit", "name_ta": "வாரிசு உறுதிமொழி நோட்டரி பத்திரம்", "why_needed_en": "Sworn legal declaration of all surviving heirs", "why_needed_ta": "உயிருடன் உள்ள வாரிசுகள் குறித்த சட்டப்பூர்வ உறுதிமொழி", "formats": "PDF", "max_size": "200 KB", "is_mandatory": True}
        ], ensure_ascii=False),
        "conditional_documents_json": json.dumps([
            {"name_en": "Marriage Certificate of Deceased", "name_ta": "இறந்தவரின் திருமணச் சான்றிதழ்", "condition_en": "Required to confirm surviving spouse rights.", "condition_ta": "கணவன்/மனைவி வாரிசுரிமையை உறுதிப்படுத்த தேவைப்படும்.", "formats": "PDF", "max_size": "200 KB", "is_mandatory": False}
        ], ensure_ascii=False),
        "required_documents_json": json.dumps(["Deceased Death Certificate", "Aadhaar Cards of all Heirs", "Deceased Ration Card", "Legal Heir Affidavit", "Applicant Photo"], ensure_ascii=False),
        "official_fee_inr": 60.0,
        "processing_time_days": 15,
        "physical_application_en": "Visit any nearest Ramanathapuram Taluk Office or e-Sevai counter with death certificate and legal heir documents.",
        "physical_application_ta": "தாலுகா அலுவலகம் அல்லது இ-சேவை மையத்தில் அசல் ஆவணங்களுடன் விண்ணப்பிக்கலாம்.",
        "offline_office_type": "Taluk Office or e-Sevai Centre",
        "validity_period": "Permanent / நிரந்தரமானது",
        "helpline_numbers": "1800-425-1333 / 1100 / 04567-230056",
        "source_url": "https://www.tnesevai.tn.gov.in/citizen/",
        "last_verified_date": "2026-10-22",
        "data_confidence": "verified",
        "troubleshooting_next_step_en": "Obtain municipal Death Certificate and prepare Aadhaar cards of all legal heirs before applying.",
        "troubleshooting_next_step_ta": "அரசு இறப்பு சான்றிதழ் மற்றும் அனைத்து வாரிசுகளின் ஆதாரை தயார் செய்து விண்ணப்பிக்கவும்."
    },
    {
        "id": "SRV_PDS_RATION",
        "service_code": "CS-201",
        "title_en": "Smart Ration Card / Family Card Services",
        "title_ta": "மின்னணு குடும்ப அட்டை (ரேஷன் கார்டு) சேவைகள்",
        "category": "social_security",
        "department_id": "DEPT_COLLECTORATE_RMD",
        "description_en": "Apply for new Smart Ration Card, add/remove family members, change address, or change card type online.",
        "description_ta": "புதிய மின்னணு குடும்ப அட்டை விண்ணப்பம், குடும்ப உறுப்பினர் சேர்த்தல்/நீக்குதல், முகவரி மாற்றம் மற்றும் அட்டை வகை மாற்றம்.",
        "purpose_en": "Mandatory document for subsidized PDS food grains (rice, sugar, wheat, dhal), Pongal gift hampers, Kalaignar Magalir Urimai Thittam eligibility, and proof of household residence.",
        "purpose_ta": "ரேஷன் கடைகளில் விலையில்லா அரிசி, மளிகைப் பொருட்கள் பெறவும், மகளிர் உரிமைத் திட்டம் மற்றும் அனைத்து அரசு நலத்திட்டங்களுக்கும் முதன்மை ஆதாரமாக விளங்கும் குடும்ப அட்டை.",
        "is_online_available": True,
        "online_portal_url": "https://www.tnpds.gov.in/",
        "online_steps_json": json.dumps([
            {"step_number": 1, "title_en": "Visit TNPDS Portal", "title_ta": "TNPDS தளம் செல்லுதல்", "desc_en": "Open https://www.tnpds.gov.in/ and select 'Apply New Smart Card'.", "desc_ta": "tnpds.gov.in தளத்திற்குச் சென்று 'புதிய மின்னணு அட்டை விண்ணப்பிக்க' என்பதைத் தேர்ந்தெடுக்கவும்."},
            {"step_number": 2, "title_en": "Fill Head of Family Details", "title_ta": "குடும்பத் தலைவர் விபரம்", "desc_en": "Enter details of Head of Family (preferably woman head), mobile number, and address.", "desc_ta": "குடும்பத் தலைவர் பெயர் (பெண் குடும்பத் தலைவர் முன்னுரிமை), கைபேசி எண், முகவரியை உள்ளிடவும்."},
            {"step_number": 3, "title_en": "Add Family Members", "title_ta": "உறுப்பினர்களை சேர்த்தல்", "desc_en": "Add spouse and children with Aadhaar numbers and date of birth.", "desc_ta": "குடும்ப உறுப்பினர்களின் ஆதார் எண் மற்றும் பிறந்த தேதியை உள்ளிட்டு சேர்க்கவும்."},
            {"step_number": 4, "title_en": "Upload Proofs", "title_ta": "ஆதாரங்கள் பதிவேற்றம்", "desc_en": "Upload Address proof (Electricity bill / Rental agreement) and Head of Family photo.", "desc_ta": "மின் கட்டண ரசீது அல்லது வாடகை ஒப்பந்தம் மற்றும் குடும்பத் தலைவர் புகைப்படத்தை பதிவேற்றவும்."},
            {"step_number": 5, "title_en": "Submit Application", "title_ta": "விண்ணப்பம் சமர்ப்பித்தல்", "desc_en": "Submit free of cost. TSO (Taluk Supply Officer) inspects and issues card within 30 days.", "desc_ta": "இலவசமாக சமர்ப்பிக்கலாம். தாலுகா வழங்கல் அலுவலர் (TSO) கள ஆய்வுக்குப் பின் 30 நாட்களில் அட்டை வழங்கப்படும்."}
        ], ensure_ascii=False),
        "mandatory_documents_json": json.dumps([
            {"name_en": "Aadhaar Cards of All Family Members", "name_ta": "அனைத்து குடும்ப உறுப்பினர்களின் ஆதார் அட்டைகள்", "why_needed_en": "Mandatory Aadhaar seeding to avoid duplicate entries", "why_needed_ta": "போலி பதிவுகளைத் தவிர்க்க அனைத்து உறுப்பினர்களுக்கும் ஆதார் கட்டாயம்", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Address Proof (Electricity Bill / Rental Agreement)", "name_ta": "முகவரி ஆதாரம் (மின் கட்டண ரசீது / வாடகை ஒப்பந்தம்)", "why_needed_en": "Verifies independent residence in Ramanathapuram", "why_needed_ta": "தனிக்குடித்தனம் மற்றும் இருப்பிட ஆதாரம்", "formats": "PDF, JPEG", "max_size": "200 KB", "is_mandatory": True},
            {"name_en": "Head of Family Photograph", "name_ta": "குடும்பத் தலைவர் பாஸ்போர்ட் புகைப்படம்", "why_needed_en": "Printed on Smart Card", "why_needed_ta": "ஸ்மார்ட் கார்டில் அச்சிடப்படும் புகைப்படம்", "formats": "JPEG", "max_size": "50 KB", "is_mandatory": True}
        ], ensure_ascii=False),
        "conditional_documents_json": json.dumps([
            {"name_en": "Name Deletion Certificate / Surrender Certificate", "name_ta": "பெயர் நீக்கல் சான்றிதழ் / சரண்டர் சான்று", "condition_en": "Mandatory if applicant or spouse was previously included in parents' ration card.", "condition_ta": "விண்ணப்பதாரர் ஏற்கனவே பெற்றோர் குடும்ப அட்டையில் இருந்திருந்தால் பெயர் நீக்கல் சான்றிதழ் சமர்ப்பிக்க வேண்டும்.", "formats": "PDF", "max_size": "200 KB", "is_mandatory": False}
        ], ensure_ascii=False),
        "required_documents_json": json.dumps(["Aadhaar Cards of all members", "Address Proof", "Head of Family Photo", "Name Deletion Certificate (if moving from parent card)"], ensure_ascii=False),
        "official_fee_inr": 0.0,
        "processing_time_days": 30,
        "physical_application_en": "Apply online at tnpds.gov.in or visit your respective Ramanathapuram Taluk Supply Office (TSO) or Arasu e-Sevai centre.",
        "physical_application_ta": "tnpds.gov.in தளத்திலோ அல்லது தாலுகா வழங்கல் அலுவலகம் (TSO) / இ-சேவை மையத்திலோ விண்ணப்பிக்கலாம்.",
        "offline_office_type": "Taluk Supply Office (TSO) / e-Sevai",
        "validity_period": "Active while updated / புதுப்பிக்கும் வரை செயல்பாட்டில் இருக்கும்",
        "helpline_numbers": "1967 (Toll-Free) / 1800-425-5901 / 1100",
        "source_url": "https://www.tnpds.gov.in/",
        "last_verified_date": "2026-10-22",
        "data_confidence": "verified",
        "troubleshooting_next_step_en": "Ensure name is deleted from previous card, then register new card at tnpds.gov.in.",
        "troubleshooting_next_step_ta": "பழைய குடும்ப அட்டையிலிருந்து பெயர் நீக்கம் செய்யப்பட்டதை உறுதிசெய்து tnpds.gov.in தளத்தில் விண்ணப்பிக்கவும்."
    },
    {
        "id": "SRV_PATTA_CHITTA",
        "service_code": "REV-301",
        "title_en": "View & Download Patta / Chitta Land Records",
        "title_ta": "பட்டா / சிட்டா நில உரிமை நகல் பார்வையிடல்",
        "category": "revenue",
        "department_id": "DEPT_TALUK_RMD",
        "description_en": "Verify and download digital land ownership records (Patta / Chitta / FMB) across all 9 taluks in Ramanathapuram district.",
        "description_ta": "ராமநாதபுரம் மாவட்டத்தின் 9 தாலுகாக்களிலுள்ள விவசாய அல்லது வீட்டு மனை பட்டா, சிட்டா மற்றும் நில வரைபடத்தை ஆன்லைனில் சரிபார்த்து பதிவிறக்கம் செய்தல்.",
        "purpose_en": "Essential to prove land ownership for PM-KISAN, crop insurance, bank loans, crop damage relief, sale/purchase of land, and agricultural subsidies.",
        "purpose_ta": "PM-கிசான் உதவித்தொகை, பயிர் காப்பீட்டு இழப்பீடு, வங்கி கடன் மற்றும் விவசாய மானியங்களைப் பெற நில உரிமையை நிரூபிக்க பயன்படும் அதிகாரப்பூர்வ ஆவணம்.",
        "is_online_available": True,
        "online_portal_url": "https://eservices.tn.gov.in/eservicesnew/land/chitta.html",
        "online_steps_json": json.dumps([
            {"step_number": 1, "title_en": "Open e-Services Land Portal", "title_ta": "நில அளவை இணையதளம் செல்லுதல்", "desc_en": "Visit https://eservices.tn.gov.in/eservicesnew/land/chitta.html.", "desc_ta": "eservices.tn.gov.in தளத்திற்குச் செல்லவும்."},
            {"step_number": 2, "title_en": "Select District & Area", "title_ta": "மாவட்டம் & பகுதி தேர்வு", "desc_en": "Select District: Ramanathapuram, then select Rural (ஊரகம்) or Urban (நகர்ப்புறம்).", "desc_ta": "மாவட்டம்: ராமநாதபுரம், பின் ஊரகம் அல்லது நகர்ப்புறத்தை தேர்வு செய்யவும்."},
            {"step_number": 3, "title_en": "Select Taluk and Village", "title_ta": "தாலுகா மற்றும் கிராமம் தேர்வு", "desc_en": "Select your Taluk and Revenue Village.", "desc_ta": "உங்கள் தாலுகா மற்றும் வருவாய் கிராமத்தை தேர்வு செய்யவும்."},
            {"step_number": 4, "title_en": "Enter Survey Number or Patta", "title_ta": "சர்வே எண் அல்லது பட்டா எண்", "desc_en": "Enter Survey Number and Sub-division Number, or Patta Number.", "desc_ta": "சர்வே எண் மற்றும் உட்பிரிவு எண் அல்லது பட்டா எண்ணை உள்ளிடவும்."},
            {"step_number": 5, "title_en": "Instant Download", "title_ta": "உடனடி பதிவிறக்கம்", "desc_en": "Enter captcha and view/download the digitally signed Patta / Chitta copy with QR code instantly for free.", "desc_ta": "கேப்ட்சா குறியீட்டை உள்ளிட்டு டிஜிட்டல் கையொப்பமிட்ட பட்டா நகலை இலவசமாக உடனடியாக பதிவிறக்கலாம்."}
        ], ensure_ascii=False),
        "mandatory_documents_json": json.dumps([
            {"name_en": "Ramanathapuram Taluk & Village Name", "name_ta": "தாலுகா மற்றும் வருவாய் கிராமத்தின் பெயர்", "why_needed_en": "Locates land registry ledger", "why_needed_ta": "நில பதிவேட்டை அடையாளம் காண", "formats": "Text", "max_size": "N/A", "is_mandatory": True},
            {"name_en": "Survey Number & Sub-Division or Patta Number", "name_ta": "சர்வே எண் / உட்பிரிவு எண் அல்லது பட்டா எண்", "why_needed_en": "Unique land parcel identifier", "why_needed_ta": "நிலத்திற்கான தனித்துவ எண்", "formats": "Text", "max_size": "N/A", "is_mandatory": True}
        ], ensure_ascii=False),
        "conditional_documents_json": json.dumps([], ensure_ascii=False),
        "required_documents_json": json.dumps(["District: Ramanathapuram", "Taluk Name", "Revenue Village Name", "Survey Number / Sub-division Number or Patta Number"], ensure_ascii=False),
        "official_fee_inr": 0.0,
        "processing_time_days": 1,
        "physical_application_en": "View instantly online or visit your local Village Administrative Officer (VAO) or Taluk Office for physical extract.",
        "physical_application_ta": "இணையத்தில் இலவசமாக பதிவிறக்கலாம் அல்லது கிராம நிர்வாக அலுவலர் (VAO) / தாலுகா அலுவலகத்தை அணுகலாம்.",
        "offline_office_type": "Taluk Office / Village Administrative Officer (VAO)",
        "validity_period": "Real-time verification / நிகழ்நேர சரிபார்ப்பு",
        "helpline_numbers": "1800-425-1333 / 1100 / 04567-230056",
        "source_url": "https://eservices.tn.gov.in/eservicesnew/land/chitta.html",
        "last_verified_date": "2026-10-22",
        "data_confidence": "verified",
        "troubleshooting_next_step_en": "Keep your Survey Number ready and open eservices.tn.gov.in to view your land records instantly.",
        "troubleshooting_next_step_ta": "உங்கள் சர்வே எண்ணுடன் eservices.tn.gov.in தளத்தில் உடனடியாக பட்டா நகலை பெறலாம்."
    },
    {
        "id": "SRV_FISHERMAN_BIO_ID",
        "service_code": "FISH-401",
        "title_en": "Marine Fishermen Biometric Identity Card",
        "title_ta": "கடல் மீனவர் பயோமெட்ரிக் அடையாள அட்டை",
        "category": "fisheries",
        "department_id": "DEPT_FISH_RMD",
        "description_en": "Mandatory national marine security identity card issued to active coastal fishermen in Ramanathapuram district for welfare schemes, sea permits, and ban-period relief.",
        "description_ta": "ராமநாதபுரம் மாவட்ட கடலோர மீனவர்களுக்கு வழங்கப்படும் பயோமெட்ரிக் அடையாள அட்டை. மீன்பிடி தடைக்கால நிவாரணம், படகு டீசல் மானியம் மற்றும் கடல் பயண அனுமதிகளுக்கு அவசியமானது.",
        "purpose_en": "Mandatory credential to receive ₹8,000 annual Fishing Ban Period Relief, ₹3,000 Special Relief during lean season, subsidized marine diesel, and Indian Coast Guard sea identity clearance.",
        "purpose_ta": "ஆண்டுதோறும் வழங்கப்படும் ₹8,000 மீன்பிடி தடைக்கால நிவாரணம், ₹3,000 மழைக்கால நிவாரணம், மானிய டீசல் மற்றும் கடலோரக் காவல் படை பாதுகாப்பு சரிபார்ப்புக்கு கட்டாய அடையாள அட்டை.",
        "is_online_available": False,
        "online_portal_url": "https://www.fisheries.tn.gov.in/",
        "online_steps_json": json.dumps([
            {"step_number": 1, "title_en": "Collect Application Form", "title_ta": "விண்ணப்பப் படிவம் பெறுதல்", "desc_en": "Collect physical application form from Assistant Director of Fisheries Office (Ramanathapuram / Rameswaram / Mandapam).", "desc_ta": "ராமநாதபுரம், ராமேஸ்வரம் அல்லது மண்டபம் மீன்வளத்துறை உதவி இயக்குநர் அலுவலகத்தில் விண்ணப்பப் படிவத்தைப் பெறவும்."},
            {"step_number": 2, "title_en": "Fishermen Cooperative Attestation", "title_ta": "மீனவர் கூட்டுறவு சங்க சான்றொப்பம்", "desc_en": "Get application attested by President/Secretary of registered Fishermen Cooperative Society in your coastal village.", "desc_ta": "உங்கள் கிராமத்து பதிவுபெற்ற மீனவர் கூட்டுறவு சங்க தலைவர்/செயலாளரிடம் சான்றொப்பம் பெறவும்."},
            {"step_number": 3, "title_en": "Biometric Enrollment", "title_ta": "பயோமெட்ரிக் பதிவு", "desc_en": "Visit Fisheries Department enrollment counter for fingerprint and iris scanning and digital photo capture.", "desc_ta": "மீன்வளத்துறை அலுவலகத்தில் கைரேகை, கருவிழி ஸ்கேன் மற்றும் புகைப்பட பதிவு செய்துகொள்ளவும்."},
            {"step_number": 4, "title_en": "Card Issuance", "title_ta": "அட்டை வழங்கல்", "desc_en": "Smart biometric card issued free of cost within 30 days.", "desc_ta": "30 நாட்களுக்குள் கட்டணமின்றி ஸ்மார்ட் பயோமெட்ரிக் அடையாள அட்டை வழங்கப்படும்."}
        ], ensure_ascii=False),
        "mandatory_documents_json": json.dumps([
            {"name_en": "Aadhaar Card", "name_ta": "ஆதார் அட்டை", "why_needed_en": "Identity and citizenship proof", "why_needed_ta": "அடையாள மற்றும் குடியுரிமை ஆதாரம்", "formats": "Original + Copy", "max_size": "N/A", "is_mandatory": True},
            {"name_en": "Fishermen Welfare Board / Cooperative Passbook", "name_ta": "மீனவர் நல வாரியம் / கூட்டுறவு சங்க உறுப்பினர் அட்டை", "why_needed_en": "Proof of active marine fishing occupation", "why_needed_ta": "கடல் மீன்பிடி தொழிலாளி என்பதற்கான ஆதாரம்", "formats": "Original + Copy", "max_size": "N/A", "is_mandatory": True},
            {"name_en": "Proof of Residence in Coastal Fishing Village", "name_ta": "கடலோர கிராம வசிப்பிட ஆதாரம் (ரேஷன் அட்டை)", "why_needed_en": "Verifies residence in Ramanathapuram coastal belt", "why_needed_ta": "ராமநாதபுரம் கடலோர கிராமத்தில் வசிப்பதற்கான ஆதாரம்", "formats": "Original + Copy", "max_size": "N/A", "is_mandatory": True},
            {"name_en": "Passport Photos (3 Copies)", "name_ta": "பாஸ்போர்ட் அளவு புகைப்படங்கள் (3 பிரதிகள்)", "why_needed_en": "Physical register and card record", "why_needed_ta": "அட்டை மற்றும் பதிவேட்டுக்கு", "formats": "Hard copy", "max_size": "N/A", "is_mandatory": True}
        ], ensure_ascii=False),
        "conditional_documents_json": json.dumps([
            {"name_en": "Boat Registration Certificate (BRC)", "name_ta": "படகு பதிவுச் சான்றிதழ்", "condition_en": "Required if applying as boat owner/driver.", "condition_ta": "படகு உரிமையாளர்/ஓட்டுநராக விண்ணப்பித்தால் படகு பதிவுச் சான்றிதழ் சமர்ப்பிக்க வேண்டும்.", "formats": "Copy", "max_size": "N/A", "is_mandatory": False}
        ], ensure_ascii=False),
        "required_documents_json": json.dumps(["Aadhaar Card", "Fishermen Cooperative Membership Copy", "Ration Card (Coastal Village)", "Passport Photos (3)", "Boat Registration Certificate (if boat owner)"], ensure_ascii=False),
        "official_fee_inr": 0.0,
        "processing_time_days": 30,
        "physical_application_en": "Submit directly at Fisheries Department offices: 1. Collectorate Complex Ramanathapuram (Phone: 04567-231402) | 2. Fishing Jetty Road Rameswaram (Phone: 04573-221231) | 3. Marine Fisheries Road Mandapam (Phone: 04573-241066).",
        "physical_application_ta": "நேரில் சமர்ப்பிக்க வேண்டிய மீன்வளத்துறை அலுவலகங்கள்: 1. மாவட்ட ஆட்சியர் வளாகம் ராமநாதபுரம் (04567-231402) | 2. மீன்பிடி துறைமுக சாலை ராமேஸ்வரம் (04573-221231) | 3. மண்டபம் மீன்வளத்துறை அலுவலகம் (04573-241066).",
        "offline_office_type": "Office of Assistant Director of Fisheries (Ramanathapuram / Rameswaram / Mandapam)",
        "validity_period": "5 Years / 5 ஆண்டுகள் செல்லுபடியாகும்",
        "helpline_numbers": "9384824220 (RMD) / 9384824271 (RMM) / 1093 (Marine Police Helpline)",
        "source_url": "https://www.fisheries.tn.gov.in/",
        "last_verified_date": "2026-10-22",
        "data_confidence": "verified",
        "troubleshooting_next_step_en": "Contact your coastal village Fishermen Cooperative Secretary to get form attestation, then visit your nearest Fisheries AD office.",
        "troubleshooting_next_step_ta": "உங்கள் கிராம மீனவர் கூட்டுறவு சங்கத்தில் சான்றொப்பம் பெற்று அருகில் உள்ள மீன்வளத்துறை உதவி இயக்குநர் அலுவலகத்தை அணுகவும்."
    }
]

# Write enriched verified_services.json
with open(DATA_DIR / "verified_services.json", "w", encoding="utf-8") as f:
    json.dump(services_data, f, indent=2, ensure_ascii=False)
print("Successfully wrote enriched verified_services.json with", len(services_data), "services.")

# Now enrich verified_departments.json with services offered and esevai flags
with open(DATA_DIR / "verified_departments.json", "r", encoding="utf-8") as f:
    depts = json.load(f)

for d in depts:
    taluk_lower = (d.get("taluk") or "").lower()
    cat_lower = (d.get("category") or "").lower()
    code = d.get("code", "")
    
    # Set e-Sevai status: Taluk offices host verified Arasu e-Sevai centres
    if "taluk" in cat_lower or "taluk" in d.get("name_en", "").lower() or "taluk" in code.lower():
        d["is_esevai_centre"] = True
        d["services_offered_json"] = json.dumps([
            "Community Certificate (REV-101)",
            "Income Certificate (REV-102)",
            "Nativity / Residence Certificate (REV-103)",
            "First Graduate Certificate (REV-104)",
            "Legal Heir Certificate (REV-105)",
            "Patta / Chitta Transfer & Verification",
            "Smart Ration Card Corrections",
            "Aadhaar Enrollment & Updates",
            "Chief Minister Comprehensive Health Insurance Scheme (CMCHIS)"
        ], ensure_ascii=False)
    elif "agri" in cat_lower or "agri" in code.lower():
        d["is_esevai_centre"] = False
        d["services_offered_json"] = json.dumps([
            "Ramnad Mundu Chilli Micro-Irrigation 100% Subsidy",
            "PM-KISAN Scheme Enrollment & e-KYC",
            "Subsidized Seeds & Fertilizers Distribution",
            "Pradhan Mantri Fasal Bima Yojana (PMFBY) Crop Insurance",
            "Agricultural Machinery & Power Tiller Subsidy"
        ], ensure_ascii=False)
    elif "fish" in cat_lower or "fish" in code.lower():
        d["is_esevai_centre"] = False
        d["services_offered_json"] = json.dumps([
            "Marine Fishing Ban Relief (₹8,000/yr)",
            "Special Lean Season Relief (₹3,000/yr)",
            "Marine Fishermen Biometric Identity Card",
            "Subsidized High-Speed Diesel (HSD) & Kerosene",
            "Motorization of Traditional Crafts Subsidy",
            "Fishermen Accident Group Insurance"
        ], ensure_ascii=False)
    elif "collectorate" in code.lower():
        d["is_esevai_centre"] = True
        d["services_offered_json"] = json.dumps([
            "Monday Public Grievance Day Petitions",
            "District Collector Citizen Redressal",
            "Chief Minister Special Cell Grievance Follow-up",
            "District Disaster Management Control Room (1077)",
            "Kalaignar Magalir Urimai Thittam Appeals"
        ], ensure_ascii=False)
    else:
        d["is_esevai_centre"] = False
        d["services_offered_json"] = json.dumps([
            "Rural Livelihood Mission Schemes",
            "MGNREGS Job Card & Grievances",
            "Self-Help Group (SHG) Bank Linkage"
        ], ensure_ascii=False)
        
    d["source_info"] = "https://ramanathapuram.nic.in/contact-directory/"
    d["last_verified_date"] = "2026-10-22"

with open(DATA_DIR / "verified_departments.json", "w", encoding="utf-8") as f:
    json.dump(depts, f, indent=2, ensure_ascii=False)
print("Successfully enriched verified_departments.json with", len(depts), "offices.")

# Now update the SQLite database schemas & records
conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# 1. Alter government_services table to add any new columns if missing
srv_cols = [c[1] for c in cursor.execute("PRAGMA table_info(government_services)").fetchall()]
new_srv_cols = [
    ("purpose_en", "TEXT"),
    ("purpose_ta", "TEXT"),
    ("online_steps_json", "TEXT"),
    ("mandatory_documents_json", "TEXT"),
    ("conditional_documents_json", "TEXT"),
    ("physical_application_en", "TEXT"),
    ("physical_application_ta", "TEXT"),
    ("helpline_numbers", "VARCHAR(200)"),
    ("source_url", "VARCHAR(500)"),
    ("last_verified_date", "VARCHAR(50)"),
    ("data_confidence", "VARCHAR(50)"),
    ("troubleshooting_next_step_en", "TEXT"),
    ("troubleshooting_next_step_ta", "TEXT")
]
for col_name, col_type in new_srv_cols:
    if col_name not in srv_cols:
        cursor.execute(f"ALTER TABLE government_services ADD COLUMN {col_name} {col_type}")
        print(f"Added column {col_name} to government_services")

# 2. Alter departments table to add new columns if missing
dept_cols = [c[1] for c in cursor.execute("PRAGMA table_info(departments)").fetchall()]
new_dept_cols = [
    ("services_offered_json", "TEXT"),
    ("source_info", "VARCHAR(500)"),
    ("last_verified_date", "VARCHAR(50)"),
    ("is_esevai_centre", "BOOLEAN")
]
for col_name, col_type in new_dept_cols:
    if col_name not in dept_cols:
        cursor.execute(f"ALTER TABLE departments ADD COLUMN {col_name} {col_type}")
        print(f"Added column {col_name} to departments")

conn.commit()

# 3. Upsert services into database
for s in services_data:
    cursor.execute("""
        INSERT INTO government_services (
            id, service_code, title_en, title_ta, category, department_id,
            description_en, description_ta, purpose_en, purpose_ta,
            online_steps_json, mandatory_documents_json, conditional_documents_json,
            required_documents_json, processing_time_days, official_fee_inr,
            is_online_available, online_portal_url, physical_application_en,
            physical_application_ta, offline_office_type, validity_period,
            helpline_numbers, source_url, last_verified_date, data_confidence,
            troubleshooting_next_step_en, troubleshooting_next_step_ta
        ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        ) ON CONFLICT(id) DO UPDATE SET
            service_code=excluded.service_code,
            title_en=excluded.title_en,
            title_ta=excluded.title_ta,
            category=excluded.category,
            department_id=excluded.department_id,
            description_en=excluded.description_en,
            description_ta=excluded.description_ta,
            purpose_en=excluded.purpose_en,
            purpose_ta=excluded.purpose_ta,
            online_steps_json=excluded.online_steps_json,
            mandatory_documents_json=excluded.mandatory_documents_json,
            conditional_documents_json=excluded.conditional_documents_json,
            required_documents_json=excluded.required_documents_json,
            processing_time_days=excluded.processing_time_days,
            official_fee_inr=excluded.official_fee_inr,
            is_online_available=excluded.is_online_available,
            online_portal_url=excluded.online_portal_url,
            physical_application_en=excluded.physical_application_en,
            physical_application_ta=excluded.physical_application_ta,
            offline_office_type=excluded.offline_office_type,
            validity_period=excluded.validity_period,
            helpline_numbers=excluded.helpline_numbers,
            source_url=excluded.source_url,
            last_verified_date=excluded.last_verified_date,
            data_confidence=excluded.data_confidence,
            troubleshooting_next_step_en=excluded.troubleshooting_next_step_en,
            troubleshooting_next_step_ta=excluded.troubleshooting_next_step_ta
    """, (
        s["id"], s["service_code"], s["title_en"], s["title_ta"], s["category"], s["department_id"],
        s["description_en"], s["description_ta"], s["purpose_en"], s["purpose_ta"],
        s["online_steps_json"], s["mandatory_documents_json"], s["conditional_documents_json"],
        s["required_documents_json"], s["processing_time_days"], s["official_fee_inr"],
        s["is_online_available"], s["online_portal_url"], s["physical_application_en"],
        s["physical_application_ta"], s["offline_office_type"], s["validity_period"],
        s["helpline_numbers"], s["source_url"], s["last_verified_date"], s["data_confidence"],
        s["troubleshooting_next_step_en"], s["troubleshooting_next_step_ta"]
    ))

# 4. Upsert departments into database
for d in depts:
    cursor.execute("""
        UPDATE departments SET
            services_offered_json = ?,
            source_info = ?,
            last_verified_date = ?,
            is_esevai_centre = ?
        WHERE id = ?
    """, (
        d.get("services_offered_json"),
        d.get("source_info"),
        d.get("last_verified_date"),
        1 if d.get("is_esevai_centre") else 0,
        d["id"]
    ))

conn.commit()
conn.close()
print("Database citizen_assistant.db updated and committed successfully.")
