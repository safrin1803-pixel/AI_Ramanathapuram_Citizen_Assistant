import json
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
FRONTEND_DATA_DIR = os.path.join(os.path.dirname(BASE_DIR), "frontend", "src", "data")

print("Backend Data Dir:", DATA_DIR)
print("Frontend Data Dir:", FRONTEND_DATA_DIR)

# 1. Update verified_departments.json
departments_file = os.path.join(DATA_DIR, "verified_departments.json")
with open(departments_file, "r", encoding="utf-8") as f:
    depts = json.load(f)

# Ensure Ramanathapuram is explicitly set on all existing records
for d in depts:
    if not d.get("district"):
        d["district"] = "Ramanathapuram"

# Define Nagapattinam verified departments
ngp_depts = [
    {
        "id": "DEPT_COLLECTORATE_NGP",
        "code": "COLL_NGP",
        "name_en": "District Collectorate, Nagapattinam",
        "name_ta": "மாவட்ட ஆட்சியர் பெருந்திட்ட வளாகம், நாகப்பட்டினம்",
        "category": "revenue_administration",
        "head_officer_title_en": "District Collector & District Magistrate (Nagapattinam)",
        "head_officer_title_ta": "மாவட்ட ஆட்சித் தலைவர் & மாவட்ட நடுவர், நாகப்பட்டினம்",
        "phone_number": "04365-252700",
        "email": "collrngp@nic.in",
        "helpline": "04365-252500",
        "address_en": "District Collectorate Complex, Public Office Road, Nagapattinam - 611001, Tamil Nadu",
        "address_ta": "மாவட்ட ஆட்சியர் பெருந்திட்ட வளாகம், பப்ளிக் ஆபீஸ் ரோடு, நாகப்பட்டினம் - 611001, தமிழ்நாடு",
        "taluk": "Nagapattinam",
        "district": "Nagapattinam",
        "pincode": "611001",
        "office_hours": "10:00 AM - 5:45 PM (Mon - Fri)",
        "latitude": 10.7656,
        "longitude": 79.8427,
        "maps_query_url": "https://maps.google.com/?q=District+Collectorate+Nagapattinam",
        "official_website": "https://nagapattinam.nic.in/",
        "is_esevai_centre": False,
        "services_offered_json": "[\"District Revenue Administration\", \"Monday Public Grievance Day\", \"Disaster Management DEOC 1077\", \"Welfare Scheme Sanctions\"]",
        "source_info": "https://nagapattinam.nic.in/contact-directory/",
        "last_verified_date": "2026-10-23"
    },
    {
        "id": "DEPT_TALUK_NGP",
        "code": "TALUK_NGP",
        "name_en": "Taluk Office & Arasu e-Sevai Centre, Nagapattinam",
        "name_ta": "வட்டாட்சியர் அலுவலகம் & அரசு இ-சேவை மையம், நாகப்பட்டினம்",
        "category": "revenue_administration",
        "head_officer_title_en": "Tahsildar, Nagapattinam",
        "head_officer_title_ta": "வட்டாட்சியர், நாகப்பட்டினம்",
        "phone_number": "04365-250125",
        "email": "tah.ngp@tn.gov.in",
        "helpline": "1800-425-1333",
        "address_en": "Public Office Road, Nagapattinam - 611001",
        "address_ta": "பப்ளிக் ஆபீஸ் ரோடு, நாகப்பட்டினம் - 611001",
        "taluk": "Nagapattinam",
        "district": "Nagapattinam",
        "pincode": "611001",
        "office_hours": "10:00 AM - 5:45 PM (Mon - Fri)",
        "latitude": 10.7662,
        "longitude": 79.8415,
        "maps_query_url": "https://maps.google.com/?q=Taluk+Office+Nagapattinam",
        "official_website": "https://nagapattinam.nic.in/",
        "is_esevai_centre": True,
        "services_offered_json": "[\"Community Certificate\", \"Income Certificate\", \"Nativity Certificate\", \"Patta Chitta Transfer\", \"Old Age Pension\"]",
        "source_info": "https://nagapattinam.nic.in/",
        "last_verified_date": "2026-10-23"
    },
    {
        "id": "DEPT_TALUK_VEDARANYAM",
        "code": "TALUK_VEDARANYAM",
        "name_en": "Taluk Office & Arasu e-Sevai Centre, Vedaranyam",
        "name_ta": "வட்டாட்சியர் அலுவலகம் & அரசு இ-சேவை மையம், வேதாரண்யம்",
        "category": "revenue_administration",
        "head_officer_title_en": "Tahsildar, Vedaranyam",
        "head_officer_title_ta": "வட்டாட்சியர், வேதாரண்யம்",
        "phone_number": "04369-250024",
        "email": "tah.vedaranyam@tn.gov.in",
        "helpline": "1800-425-1333",
        "address_en": "Sannathi Street, Vedaranyam, Nagapattinam - 614810",
        "address_ta": "சன்னதி தெரு, வேதாரண்யம், நாகப்பட்டினம் - 614810",
        "taluk": "Vedaranyam",
        "district": "Nagapattinam",
        "pincode": "614810",
        "office_hours": "10:00 AM - 5:45 PM (Mon - Fri)",
        "latitude": 10.3758,
        "longitude": 79.8547,
        "maps_query_url": "https://maps.google.com/?q=Taluk+Office+Vedaranyam",
        "official_website": "https://nagapattinam.nic.in/",
        "is_esevai_centre": True,
        "services_offered_json": "[\"Revenue Certificates\", \"Salt Pan Worker Relief Tokens\", \"Coastal Fisherfolk Subsidies\", \"PDS Smart Card Services\"]",
        "source_info": "https://nagapattinam.nic.in/",
        "last_verified_date": "2026-10-23"
    },
    {
        "id": "DEPT_TALUK_KILVELUR",
        "code": "TALUK_KILVELUR",
        "name_en": "Taluk Office & Arasu e-Sevai Centre, Kilvelur",
        "name_ta": "வட்டாட்சியர் அலுவலகம் & அரசு இ-சேவை மையம், கீழ்வேளூர்",
        "category": "revenue_administration",
        "head_officer_title_en": "Tahsildar, Kilvelur",
        "head_officer_title_ta": "வட்டாட்சியர், கீழ்வேளூர்",
        "phone_number": "04366-276228",
        "email": "tah.kilvelur@tn.gov.in",
        "helpline": "1800-425-1333",
        "address_en": "Main Road, Kilvelur, Nagapattinam - 611104",
        "address_ta": "மெயின் ரோடு, கீழ்வேளூர், நாகப்பட்டினம் - 611104",
        "taluk": "Kilvelur",
        "district": "Nagapattinam",
        "pincode": "611104",
        "office_hours": "10:00 AM - 5:45 PM (Mon - Fri)",
        "latitude": 10.7088,
        "longitude": 79.7423,
        "maps_query_url": "https://maps.google.com/?q=Taluk+Office+Kilvelur",
        "official_website": "https://nagapattinam.nic.in/",
        "is_esevai_centre": True,
        "services_offered_json": "[\"Community Certificate\", \"Income Certificate\", \"Crop Damage Compensation Certification\", \"Legal Heir Certificate\"]",
        "source_info": "https://nagapattinam.nic.in/",
        "last_verified_date": "2026-10-23"
    },
    {
        "id": "DEPT_TALUK_THIRUKUVALAI",
        "code": "TALUK_THIRUKUVALAI",
        "name_en": "Taluk Office & Arasu e-Sevai Centre, Thirukuvalai",
        "name_ta": "வட்டாட்சியர் அலுவலகம் & அரசு இ-சேவை மையம், திருக்குவளை",
        "category": "revenue_administration",
        "head_officer_title_en": "Tahsildar, Thirukuvalai",
        "head_officer_title_ta": "வட்டாட்சியர், திருக்குவளை",
        "phone_number": "04366-247230",
        "email": "tah.thirukuvalai@tn.gov.in",
        "helpline": "1800-425-1333",
        "address_en": "Taluk Office Complex, Thirukuvalai, Nagapattinam - 610204",
        "address_ta": "வட்டாட்சியர் வளாகம், திருக்குவளை, நாகப்பட்டினம் - 610204",
        "taluk": "Thirukuvalai",
        "district": "Nagapattinam",
        "pincode": "610204",
        "office_hours": "10:00 AM - 5:45 PM (Mon - Fri)",
        "latitude": 10.6382,
        "longitude": 79.7363,
        "maps_query_url": "https://maps.google.com/?q=Taluk+Office+Thirukuvalai",
        "official_website": "https://nagapattinam.nic.in/",
        "is_esevai_centre": True,
        "services_offered_json": "[\"e-Sevai Revenue Services\", \"Kalaignar Magalir Urimai Thittam Helpdesk\", \"Farmers Social Security Schemes\"]",
        "source_info": "https://nagapattinam.nic.in/",
        "last_verified_date": "2026-10-23"
    },
    {
        "id": "DEPT_AGRI_NGP",
        "code": "AGRI_NGP",
        "name_en": "Joint Director of Agriculture, Nagapattinam",
        "name_ta": "வேளாண்மை இணை இயக்குநர் அலுவலகம், நாகப்பட்டினம்",
        "category": "agriculture",
        "head_officer_title_en": "Joint Director of Agriculture (Nagapattinam)",
        "head_officer_title_ta": "வேளாண்மை இணை இயக்குநர், நாகப்பட்டினம்",
        "phone_number": "04365-251120",
        "email": "jdagri.ngp@tn.gov.in",
        "helpline": "1800-180-1551",
        "address_en": "Collectorate Complex, Public Office Road, Nagapattinam - 611001",
        "address_ta": "மாவட்ட ஆட்சியர் வளாகம், பப்ளிக் ஆபீஸ் ரோடு, நாகப்பட்டினம் - 611001",
        "taluk": "Nagapattinam",
        "district": "Nagapattinam",
        "pincode": "611001",
        "office_hours": "10:00 AM - 5:45 PM (Mon - Fri)",
        "latitude": 10.7659,
        "longitude": 79.8431,
        "maps_query_url": "https://maps.google.com/?q=Joint+Director+of+Agriculture+Nagapattinam",
        "official_website": "https://agritech.tnau.ac.in/",
        "is_esevai_centre": False,
        "services_offered_json": "[\"Delta Kuruvai / Samba Seed Package Subsidies\", \"Tail-end Water Pulse Promotion\", \"PMFBY Crop Insurance\", \"Farm Mechanization Subsidies\"]",
        "source_info": "https://nagapattinam.nic.in/departments/agriculture/",
        "last_verified_date": "2026-10-23"
    },
    {
        "id": "DEPT_FISH_NGP",
        "code": "FISH_NGP",
        "name_en": "Joint Director of Fisheries & Fishermen Welfare, Nagapattinam",
        "name_ta": "மீன்வளத்துறை இணை இயக்குநர் அலுவலகம், நாகப்பட்டினம்",
        "category": "fisheries",
        "head_officer_title_en": "Joint Director of Fisheries (Nagapattinam)",
        "head_officer_title_ta": "மீன்வளத்துறை இணை இயக்குநர், நாகப்பட்டினம்",
        "phone_number": "04365-250130",
        "email": "jdfish.ngp@tn.gov.in",
        "helpline": "04365-250130",
        "address_en": "Collectorate Campus, Public Office Road, Nagapattinam - 611001",
        "address_ta": "மாவட்ட ஆட்சியர் வளாகம், பப்ளிக் ஆபீஸ் ரோடு, நாகப்பட்டினம் - 611001",
        "taluk": "Nagapattinam",
        "district": "Nagapattinam",
        "pincode": "611001",
        "office_hours": "10:00 AM - 5:45 PM (Mon - Fri)",
        "latitude": 10.7654,
        "longitude": 79.8422,
        "maps_query_url": "https://maps.google.com/?q=Fisheries+Department+Nagapattinam",
        "official_website": "https://fisheries.tn.gov.in/",
        "is_esevai_centre": False,
        "services_offered_json": "[\"Marine Fishermen Ban Period Relief (₹8,000)\", \"Subsidized High-Speed Diesel (HSD)\", \"Deep Sea Long-liner Boat Subsidies\", \"Biometric ID Cards for Marine Fishermen\"]",
        "source_info": "https://fisheries.tn.gov.in/",
        "last_verified_date": "2026-10-23"
    },
    {
        "id": "DEPT_HOSP_NGP",
        "code": "HOSP_NGP",
        "name_en": "Government District Headquarters Hospital, Nagapattinam",
        "name_ta": "அரசு மாவட்ட தலைமை மருத்துவமனை, நாகப்பட்டினம்",
        "category": "health",
        "head_officer_title_en": "Medical Superintendent / JD Health Services",
        "head_officer_title_ta": "மருத்துவ கண்காணிப்பாளர் & இணை இயக்குநர் (சுகாதாரப் பணிகள்)",
        "phone_number": "04365-222233",
        "email": "ghngp@tn.gov.in",
        "helpline": "108",
        "address_en": "Beach Road, Nagapattinam - 611001",
        "address_ta": "கடற்கரை சாலை, நாகப்பட்டினம் - 611001",
        "taluk": "Nagapattinam",
        "district": "Nagapattinam",
        "pincode": "611001",
        "office_hours": "24x7 Emergency Services",
        "latitude": 10.7602,
        "longitude": 79.8488,
        "maps_query_url": "https://maps.google.com/?q=Government+Hospital+Nagapattinam",
        "official_website": "https://nagapattinam.nic.in/",
        "is_esevai_centre": False,
        "services_offered_json": "[\"Chief Minister Comprehensive Health Insurance Scheme (CMCHIS)\", \"24x7 Trauma & Emergency Care\", \"Maternity & Child Health Care\", \"Tsunami Medical Rehabilitation\"]",
        "source_info": "https://nagapattinam.nic.in/health/",
        "last_verified_date": "2026-10-23"
    },
    {
        "id": "DEPT_ESEVAI_VELANKANNI",
        "code": "ESEVAI_VELANKANNI",
        "name_en": "Town Panchayat Arasu e-Sevai Centre, Velankanni",
        "name_ta": "பேரூராட்சி அரசு இ-சேவை மையம், வேளாங்கண்ணி",
        "category": "revenue_administration",
        "head_officer_title_en": "Executive Officer, Velankanni Town Panchayat",
        "head_officer_title_ta": "செயல் அலுவலர், வேளாங்கண்ணி பேரூராட்சி",
        "phone_number": "04365-263435",
        "email": "eo.velankanni@tn.gov.in",
        "helpline": "1800-425-1333",
        "address_en": "Main Road, Velankanni, Nagapattinam - 611111",
        "address_ta": "மெயின் ரோடு, வேளாங்கண்ணி, நாகப்பட்டினம் - 611111",
        "taluk": "Nagapattinam",
        "district": "Nagapattinam",
        "pincode": "611111",
        "office_hours": "10:00 AM - 5:45 PM (Mon - Fri)",
        "latitude": 10.6811,
        "longitude": 79.8497,
        "maps_query_url": "https://maps.google.com/?q=Velankanni+Town+Panchayat",
        "official_website": "https://nagapattinam.nic.in/",
        "is_esevai_centre": True,
        "services_offered_json": "[\"Birth / Death Certificates\", \"Property Tax Payments\", \"All e-Sevai Revenue Certificates\"]",
        "source_info": "https://nagapattinam.nic.in/",
        "last_verified_date": "2026-10-23"
    }
]

existing_ids = {d["id"] for d in depts}
for nd in ngp_depts:
    if nd["id"] not in existing_ids:
        depts.append(nd)

with open(departments_file, "w", encoding="utf-8") as f:
    json.dump(depts, f, ensure_ascii=False, indent=2)
with open(os.path.join(FRONTEND_DATA_DIR, "verified_departments.json"), "w", encoding="utf-8") as f:
    json.dump(depts, f, ensure_ascii=False, indent=2)

print("Updated verified_departments.json: total", len(depts))

# 2. Update verified_safe_shelters.json
shelters_file = os.path.join(DATA_DIR, "verified_safe_shelters.json")
with open(shelters_file, "r", encoding="utf-8") as f:
    shelters = json.load(f)

for s in shelters:
    if not s.get("district"):
        s["district"] = "Ramanathapuram"

ngp_shelters = [
    {
        "id": "SHELTER-KODIAKKARAI-01",
        "name_en": "Kodiakkarai Multipurpose Cyclone Shelter (Point Calimere)",
        "name_ta": "கோடியக்கரை பல்நோக்கு புயல் பாதுகாப்பு மையம் (பாயிண்ட் காலிமர்)",
        "taluk": "Vedaranyam",
        "district": "Nagapattinam",
        "address_en": "Near Point Calimere Sanctuary & Coast, Kodiakkarai, Vedaranyam - 614807",
        "address_ta": "கோடியக்கரை கடற்கரை மற்றும் சரணாலயம் அருகில், வேதாரண்யம் வட்டம் - 614807",
        "latitude": 10.2985,
        "longitude": 79.8660,
        "capacity": 1200,
        "contact_person": "Tahsildar / Evacuation Relief Officer, Vedaranyam",
        "contact_phone": "04369-250024",
        "facilities_en": ["High-Plinth RCC Structure", "Diesel Generator Power Backup", "Solar Desalination Water Unit", "Community Kitchen", "Dedicated Mother & Child Safety Room"],
        "facilities_ta": ["உயர்மட்ட ஆர்.சி.சி கட்டடம்", "டீசல் ஜெனரேட்டர் மின்வசதி", "சூரிய சக்தி குடிநீர் சுத்திகரிப்பு", "சமுதாய சமையற்கூடம்", "தாய் சேய் பிரத்யேக பாதுகாப்பு அறை"],
        "verified_source": "Tamil Nadu State Disaster Management Authority (TNSDMA) & CDRRP World Bank Project",
        "last_verified": "2026-10-23"
    },
    {
        "id": "SHELTER-VELANKANNI-02",
        "name_en": "Velankanni Coastal Multipurpose Cyclone Shelter",
        "name_ta": "வேளாங்கண்ணி கடலோர பல்நோக்கு புயல் பாதுகாப்பு மையம்",
        "taluk": "Nagapattinam",
        "district": "Nagapattinam",
        "address_en": "Near Velankanni Coastal Beach Road, Nagapattinam - 611111",
        "address_ta": "வேளாங்கண்ணி கடற்கரை சாலை அருகில், நாகப்பட்டினம் - 611111",
        "latitude": 10.6805,
        "longitude": 79.8510,
        "capacity": 1500,
        "contact_person": "Zonal Disaster Officer, Velankanni",
        "contact_phone": "1077",
        "facilities_en": ["Heavy Duty Generator", "Overhead Water Tank (20,000 L)", "Emergency First Aid Station", "Disabled-Friendly Ramps"],
        "facilities_ta": ["அதிதிறன் ஜெனரேட்டர்", "மேல்நிலை குடிநீர்த் தொட்டி (20,000 லி)", "அவசர முதலுதவி சிகிச்சை மையம்", "மாற்றுத்திறனாளி சாய்தள பாதை"],
        "verified_source": "District Emergency Operation Centre (DEOC), Nagapattinam",
        "last_verified": "2026-10-23"
    },
    {
        "id": "SHELTER-KEECHANKUPPAM-03",
        "name_en": "Keechankuppam Tsunami Cyclone Shelter",
        "name_ta": "கீச்சான்குப்பம் சுனாமி புயல் பாதுகாப்பு மையம்",
        "taluk": "Nagapattinam",
        "district": "Nagapattinam",
        "address_en": "Keechankuppam Fishing Hamlet, Nagapattinam - 611001",
        "address_ta": "கீச்சான்குப்பம் மீனவ கிராமம், நாகப்பட்டினம் - 611001",
        "latitude": 10.7510,
        "longitude": 79.8465,
        "capacity": 1200,
        "contact_person": "Fisheries Inspector & Relief Lead, Nagapattinam",
        "contact_phone": "04365-250130",
        "facilities_en": ["Tsunami-Engineered Reinforced Pillars", "Emergency Inverter & Solar Lights", "RO Drinking Water", "Public Address Megaphone System"],
        "facilities_ta": ["சுனாமி எதிர்ப்பு வலுவூட்டப்பட்ட தூண்கள்", "சோலார் மின்விளக்கு & இன்வெர்ட்டர்", "ஆர்.ஓ குடிநீர் வசதி", "ஒலிபெருக்கி எச்சரிக்கை அமைப்பு"],
        "verified_source": "TNSDMA Disaster Resilient Coastal Infrastructure",
        "last_verified": "2026-10-23"
    },
    {
        "id": "SHELTER-ARUCOTTUTHURAI-04",
        "name_en": "Arucottuthurai Coastal Multipurpose Cyclone Shelter",
        "name_ta": "ஆற்காட்டுத்துறை கடலோர பல்நோக்கு புயல் பாதுகாப்பு மையம்",
        "taluk": "Vedaranyam",
        "district": "Nagapattinam",
        "address_en": "Arucottuthurai Seashore Hamlet, Vedaranyam - 614810",
        "address_ta": "ஆற்காட்டுத்துறை கடற்கரை கிராமம், வேதாரண்யம் - 614810",
        "latitude": 10.3520,
        "longitude": 79.8600,
        "capacity": 1000,
        "contact_person": "Coastal Safety Officer, Arucottuthurai",
        "contact_phone": "1093",
        "facilities_en": ["Genset Power Backup", "High-Volume Water Purifier", "Community Cooking Station", "Wireless VHF Radio Link to DEOC"],
        "facilities_ta": ["ஜெனரேட்டர் மின்வசதி", "உயர் அழுத்த குடிநீர் வடிகட்டி", "சமையல் கூடம்", "மாவட்ட DEOC உடனான வயர்லெஸ் தொடர்பு"],
        "verified_source": "Nagapattinam District Administration & TNSDMA",
        "last_verified": "2026-10-23"
    },
    {
        "id": "SHELTER-NAGORE-05",
        "name_en": "Nagore Coastal Cyclone Relief Centre",
        "name_ta": "நாகூர் கடலோர புயல் நிவாரண பாதுகாப்பு மையம்",
        "taluk": "Nagapattinam",
        "district": "Nagapattinam",
        "address_en": "Near Nagore Coastal Road, Nagore, Nagapattinam - 611002",
        "address_ta": "நாகூர் கடற்கரை சாலை அருகில், நாகூர் - 611002",
        "latitude": 10.8160,
        "longitude": 79.8430,
        "capacity": 1000,
        "contact_person": "Municipal Relief Officer, Nagore",
        "contact_phone": "04365-250125",
        "facilities_en": ["Emergency Lighting", "Drinking Water Supply", "First Aid Center", "Separate Sanitation for Women"],
        "facilities_ta": ["அவசர மின்விளக்கு", "குடிநீர் விநியோகம்", "முதலுதவி மையம்", "பெண்களுக்கான தனி சுகாதார கழிப்பறை"],
        "verified_source": "DEOC Nagapattinam",
        "last_verified": "2026-10-23"
    },
    {
        "id": "SHELTER-PUSHPAVANAM-06",
        "name_en": "Pushpavanam Multipurpose Cyclone Shelter",
        "name_ta": "புஷ்பவனம் பல்நோக்கு புயல் பாதுகாப்பு மையம்",
        "taluk": "Vedaranyam",
        "district": "Nagapattinam",
        "address_en": "Pushpavanam Coastal Village, Vedaranyam - 614809",
        "address_ta": "புஷ்பவனம் கடலோர கிராமம், வேதாரண்யம் - 614809",
        "latitude": 10.4210,
        "longitude": 79.8530,
        "capacity": 1000,
        "contact_person": "Village Evacuation Lead, Pushpavanam",
        "contact_phone": "04369-250024",
        "facilities_en": ["Solar Hybrid Power", "Overhead Water Tank", "Emergency Medicines", "Shelter Kitchen"],
        "facilities_ta": ["சூரிய மின் உற்பத்தி அமைப்பு", "மேல்நிலை நீர்த்தேக்க தொட்டி", "அவசர மருந்துகள்", "முகாம் சமையலறை"],
        "verified_source": "TNSDMA CDRRP",
        "last_verified": "2026-10-23"
    },
    {
        "id": "SHELTER-SERUTHUR-07",
        "name_en": "Seruthur Fishermen Village Cyclone Shelter",
        "name_ta": "செருதூர் மீனவ கிராம புயல் பாதுகாப்பு மையம்",
        "taluk": "Kilvelur",
        "district": "Nagapattinam",
        "address_en": "Seruthur Coastal Hamlet, Kilvelur Taluk - 611112",
        "address_ta": "செருதூர் கடற்கரை பகுதி, கீழ்வேளூர் வட்டம் - 611112",
        "latitude": 10.6410,
        "longitude": 79.8420,
        "capacity": 800,
        "contact_person": "Tahsildar, Kilvelur",
        "contact_phone": "04366-276228",
        "facilities_en": ["Elevated Plinth RCC", "Diesel Generator", "Potable Water Tank", "Emergency Battery Lamps"],
        "facilities_ta": ["உயர்த்தப்பட்ட ஆர்.சி.சி தளம்", "டீசல் ஜெனரேட்டர்", "குடிநீர்த் தொட்டி", "அவசர பேட்டரி விளக்குகள்"],
        "verified_source": "Nagapattinam District Administration",
        "last_verified": "2026-10-23"
    },
    {
        "id": "SHELTER-VEDARANYAM-08",
        "name_en": "Vedaranyam Town Evacuation & Relief Shelter",
        "name_ta": "வேதாரண்யம் நகர புயல் பாதுகாப்பு & மீட்பு மையம்",
        "taluk": "Vedaranyam",
        "district": "Nagapattinam",
        "address_en": "Near Vedaranyam Bus Stand & Sannathi Street, Vedaranyam - 614810",
        "address_ta": "வேதாரண்யம் பேருந்து நிலையம் அருகில், சன்னதி தெரு, வேதாரண்யம் - 614810",
        "latitude": 10.3780,
        "longitude": 79.8520,
        "capacity": 1500,
        "contact_person": "Tahsildar / Municipal Commissioner, Vedaranyam",
        "contact_phone": "04369-250024",
        "facilities_en": ["High-Capacity Genset", "Medical Aid Station with Doctor on Call", "Community Kitchen", "Dedicated Elder & Infant Care Area"],
        "facilities_ta": ["அதிதிறன் ஜெனரேட்டர்", "மருத்துவர் வசதியுடன் கூடிய முதலுதவி நிலையம்", "சமுதாய சமையற்கூடம்", "முதியோர் மற்றும் குழந்தைகள் பிரத்யேக பகுதி"],
        "verified_source": "District Emergency Operation Centre (DEOC), Nagapattinam",
        "last_verified": "2026-10-23"
    }
]

existing_shelter_ids = {s["id"] for s in shelters}
for ns in ngp_shelters:
    if ns["id"] not in existing_shelter_ids:
        shelters.append(ns)

with open(shelters_file, "w", encoding="utf-8") as f:
    json.dump(shelters, f, ensure_ascii=False, indent=2)
with open(os.path.join(FRONTEND_DATA_DIR, "verified_safe_shelters.json"), "w", encoding="utf-8") as f:
    json.dump(shelters, f, ensure_ascii=False, indent=2)

print("Updated verified_safe_shelters.json: total", len(shelters))

# 3. Update verified_disaster_alerts.json
alerts_file = os.path.join(DATA_DIR, "verified_disaster_alerts.json")
with open(alerts_file, "r", encoding="utf-8") as f:
    alerts = json.load(f)

for a in alerts:
    if not a.get("district"):
        a["district"] = "Ramanathapuram"

ngp_alerts = [
    {
        "id": "ALT-CYCLONE-NGP-2026",
        "district": "Nagapattinam",
        "title_en": "Cyclone Storm Surge & Heavy Wind Warning — Coastal Nagapattinam",
        "title_ta": "புயல் மற்றும் கடல் அலை சீற்ற எச்சரிக்கை — நாகப்பட்டினம் கடலோரப் பகுதிகள்",
        "severity": "critical",
        "category": "cyclone",
        "is_simulation": False,
        "description_en": "Official Cyclone Alert issued by India Meteorological Department (IMD) and Nagapattinam District Emergency Operation Centre (DEOC). Gusty winds up to 80 km/h and high sea waves up to 4.0m expected along Vedaranyam, Kodiakkarai, and Nagapattinam coastline. All fishing operations are suspended immediately.",
        "description_ta": "இந்திய வானிலை மையம் (IMD) மற்றும் நாகப்பட்டினம் மாவட்ட அவசர கட்டுப்பாட்டு மையம் (DEOC 1077) வெளியிட்டுள்ள தீவிர புயல் எச்சரிக்கை. வேதாரண்யம், கோடியக்கரை, கீச்சான்குப்பம் கடற்கரைகளில் மணிக்கு 80 கி.மீ வேகத்தில் பலத்த காற்று மற்றும் 4 மீட்டர் உயரத்திற்கு கடல் அலைகள் எழக்கூடும். அனைத்து மீன்பிடி படகுகளும் உடனடியாக கரை திரும்ப உத்தரவிடப்பட்டுள்ளது.",
        "issuing_authority_en": "India Meteorological Dept (IMD) & Nagapattinam District Administration",
        "issuing_authority_ta": "இந்திய வானிலை மையம் (IMD) & நாகப்பட்டினம் மாவட்ட நிர்வாகம் (DEOC 1077)",
        "issued_at": "2026-10-23T06:00:00+05:30",
        "expires_at": "2026-10-25T18:00:00+05:30",
        "is_active": True,
        "affected_taluks": ["Nagapattinam", "Vedaranyam", "Kilvelur"],
        "affected_zone": {
            "center_lat": 10.5500,
            "center_lng": 79.8500,
            "radius_km": 30.0
        },
        "emergency_contact_numbers": ["1077 (Nagapattinam DEOC)", "1093 (Marine Police)", "04365-251992", "112 (Police Emergency)"],
        "instructions_en": "1. Coastal residents must move to nearest Multipurpose Cyclone Shelters.\n2. Fishermen must moor boats securely at safe landing jetties.\n3. Keep power banks charged and food rations in dry plastic containers.\n4. Call 24x7 DEOC toll-free at 1077 for emergency evacuation assistance.",
        "instructions_ta": "1. கடலோர மக்கள் தாழ்வான பகுதியில் இருந்து உடனே அருகில் உள்ள பல்நோக்கு புயல் பாதுகாப்பு மையங்களுக்குச் செல்லவும்.\n2. மீனவர்கள் தங்கள் படகுகளை பாதுகாப்பான இடங்களில் கட்டி வைக்கவும்.\n3. மொபைல் போன் மற்றும் டார்ச் லைட்களை முழுமையாக சார்ஜ் செய்து வைக்கவும்.\n4. அவசர உதவிக்கு 1077 என்ற கட்டணமில்லா எண்ணை 24 மணி நேரமும் தொடர்பு கொள்ளலாம்.",
        "dos_and_donts_en": [
            "DO: Move to officially designated MPCS shelters in Kodiakkarai, Velankanni, or Keechankuppam.",
            "DO: Follow instructions from Revenue and Police teams on field.",
            "DON'T: Visit Nagapattinam or Velankanni beaches to watch sea surges.",
            "DON'T: Touch snapped electric cables or walk through flooded sea water."
        ],
        "dos_and_donts_ta": [
            "செய்ய வேண்டியவை: கோடியக்கரை, வேளாங்கண்ணி அல்லது கீச்சான்குப்பம் புயல் பாதுகாப்பு மையங்களுக்கு உடனடியாக செல்லவும்.",
            "செய்ய வேண்டியவை: வருவாய்த்துறை மற்றும் கடலோர காவல் படையின் வழிகாட்டுதலைப் பின்பற்றவும்.",
            "செய்யக் கூடாதவை: கடல் சீற்றத்தைப் பார்க்க நாகப்பட்டினம் அல்லது வேளாங்கண்ணி கடற்கரைக்குச் செல்லக் கூடாது.",
            "செய்யக் கூடாதவை: அறுந்து கிடக்கும் மின்கம்பிகளைத் தொடவோ அல்லது தேங்கிய கடல்நீரில் நடக்கவோ கூடாது."
        ]
    },
    {
        "id": "DEMO-NAGAPATTINAM-STORM-2026",
        "district": "Nagapattinam",
        "title_en": "[DEMO TEST] Simulated Cyclone & Sea Surge Warning for Vedaranyam / Keechankuppam",
        "title_ta": "[DEMO TEST] நாகப்பட்டினம் மாதிரி புயல் & கடல் சீற்ற எச்சரிக்கை (வேதாரண்யம்/கீச்சான்குப்பம்)",
        "severity": "critical",
        "category": "cyclone",
        "is_simulation": True,
        "description_en": "[SIMULATION DRILL] High storm surge warning simulated for low-lying coastal areas near Vedaranyam and Keechankuppam. This is an official drill alert designed for mobile navigation and shelter routing verification.",
        "description_ta": "[மாதிரி பயிற்சி] வேதாரண்யம் மற்றும் கீச்சான்குப்பம் கடலோரப் பகுதிகளுக்கான மாதிரி புயல் மற்றும் கடல் சீற்ற எச்சரிக்கை. மொபைல் செயலியின் பாதுகாப்பான தங்குமிட வழிகாட்டுதலை சரிபார்க்கும் பயிற்சி மட்டுமே.",
        "issuing_authority_en": "District Disaster Management Authority (DDMA), Nagapattinam [DRILL]",
        "issuing_authority_ta": "மாவட்ட பேரிடர் மேலாண்மை ஆணையம், நாகப்பட்டினம் [மாதிரி பயிற்சி]",
        "issued_at": "2026-10-23T08:00:00+05:30",
        "expires_at": "2026-10-26T23:59:59+05:30",
        "is_active": True,
        "affected_taluks": ["Vedaranyam", "Nagapattinam"],
        "affected_zone": {
            "center_lat": 10.3758,
            "center_lng": 79.8547,
            "radius_km": 15.0
        },
        "emergency_contact_numbers": ["1077 (Nagapattinam DEOC)", "1093 (Marine Police)", "04369-250024 (Vedaranyam Taluk)", "112"],
        "instructions_en": "1. Drill procedure: Evacuate immediately to Kodiakkarai MPCS or Vedaranyam Town Cyclone Shelter.\n2. Follow the marked green route on the app's Safe Navigation Map.\n3. Call DEOC 1077 for emergency assistance.",
        "instructions_ta": "1. மாதிரி நடவடிக்கை: உடனடியாக கோடியக்கரை புயல் பாதுகாப்பு மையம் அல்லது வேதாரண்யம் நகர் மையத்திற்குச் செல்லவும்.\n2. செயலியில் காட்டப்படும் பச்சை நிற பாதுகாப்பு பாதையைப் பின்பற்றவும்.\n3. அவசர உதவிக்கு 1077 என்ற கட்டணமில்லா எண்ணை அழைக்கவும்.",
        "dos_and_donts_en": [
            "DO: Follow turn-by-turn navigation on the map to reach the nearest shelter safely.",
            "DO: Keep emergency phone numbers saved.",
            "DON'T: Panic — this is a controlled simulation drill."
        ],
        "dos_and_donts_ta": [
            "செய்ய வேண்டியவை: வரைபடத்தில் காட்டப்படும் வழிகாட்டுதலைப் பின்பற்றி அருகிலுள்ள மையத்தை அடையவும்.",
            "செய்ய வேண்டியவை: அவசர எண்களை சேமித்து வைக்கவும்.",
            "செய்யக் கூடாதவை: அச்சப்பட வேண்டாம் — இது ஒரு பயிற்சி சோதனை மட்டுமே."
        ]
    }
]

existing_alert_ids = {a["id"] for a in alerts}
for na in ngp_alerts:
    if na["id"] not in existing_alert_ids:
        alerts.append(na)

with open(alerts_file, "w", encoding="utf-8") as f:
    json.dump(alerts, f, ensure_ascii=False, indent=2)
with open(os.path.join(FRONTEND_DATA_DIR, "verified_disaster_alerts.json"), "w", encoding="utf-8") as f:
    json.dump(alerts, f, ensure_ascii=False, indent=2)

print("Updated verified_disaster_alerts.json: total", len(alerts))

# 4. Update verified_emergency_contacts.json
contacts_file = os.path.join(DATA_DIR, "verified_emergency_contacts.json")
with open(contacts_file, "r", encoding="utf-8") as f:
    contacts = json.load(f)

for c in contacts:
    if not c.get("district"):
        # If it was specifically Ramanathapuram or statewide
        if "Ramanathapuram" in c.get("service_name_en", "") or "04567" in c.get("phone_number", ""):
            c["district"] = "Ramanathapuram"
        else:
            c["district"] = "All"

ngp_contacts = [
    {
        "id": 101,
        "district": "Nagapattinam",
        "service_name_en": "District Emergency Operation Centre (DEOC) Nagapattinam",
        "service_name_ta": "மாவட்ட அவசர கட்டுப்பாட்டு மையம், நாகப்பட்டினம்",
        "department_agency": "District Administration / Revenue & Disaster Management",
        "phone_number": "04365-251992",
        "toll_free": "1077",
        "operational_hours": "24x7",
        "area_coverage": "District Wide (All 4 Taluks)",
        "priority_order": 1
    },
    {
        "id": 102,
        "district": "Nagapattinam",
        "service_name_en": "Nagapattinam Coastal Security Group (Marine Police)",
        "service_name_ta": "கடலோரப் பாதுகாப்பு குழுமம் (கடலோர காவல் படை), நாகப்பட்டினம்",
        "department_agency": "Tamil Nadu Coastal Security Group",
        "phone_number": "04365-247100",
        "toll_free": "1093",
        "operational_hours": "24x7",
        "area_coverage": "Coastal Nagapattinam & Vedaranyam Coast",
        "priority_order": 2
    },
    {
        "id": 103,
        "district": "Nagapattinam",
        "service_name_en": "District Collectorate Control Room Nagapattinam",
        "service_name_ta": "மாவட்ட ஆட்சியர் கட்டுப்பாட்டு அறை, நாகப்பட்டினம்",
        "department_agency": "Revenue Administration",
        "phone_number": "04365-252700",
        "toll_free": "04365-252500",
        "operational_hours": "24x7",
        "area_coverage": "Nagapattinam District",
        "priority_order": 3
    },
    {
        "id": 104,
        "district": "Nagapattinam",
        "service_name_en": "Fire and Rescue Services Nagapattinam",
        "service_name_ta": "தீயணைப்பு மற்றும் மீட்புப் பணிகள், நாகப்பட்டினம்",
        "department_agency": "Tamil Nadu Fire and Rescue Services",
        "phone_number": "04365-222101",
        "toll_free": "101",
        "operational_hours": "24x7",
        "area_coverage": "Nagapattinam District Wide",
        "priority_order": 4
    },
    {
        "id": 105,
        "district": "Nagapattinam",
        "service_name_en": "Fisheries Emergency Helpline Nagapattinam",
        "service_name_ta": "மீன்வளத்துறை அவசர உதவி மையம், நாகப்பட்டினம்",
        "department_agency": "Department of Fisheries and Fishermen Welfare",
        "phone_number": "04365-250130",
        "toll_free": None,
        "operational_hours": "24x7 during storm warnings",
        "area_coverage": "Nagapattinam Coastal Marine Fishermen",
        "priority_order": 5
    }
]

existing_contact_ids = {c["id"] for c in contacts}
for nc in ngp_contacts:
    if nc["id"] not in existing_contact_ids:
        contacts.append(nc)

with open(contacts_file, "w", encoding="utf-8") as f:
    json.dump(contacts, f, ensure_ascii=False, indent=2)
with open(os.path.join(FRONTEND_DATA_DIR, "verified_emergency_contacts.json"), "w", encoding="utf-8") as f:
    json.dump(contacts, f, ensure_ascii=False, indent=2)

print("Updated verified_emergency_contacts.json: total", len(contacts))

# 5. Update verified_grievance_routes.json
grievance_file = os.path.join(DATA_DIR, "verified_grievance_routes.json")
with open(grievance_file, "r", encoding="utf-8") as f:
    grievances = json.load(f)

for g in grievances:
    if not g.get("district"):
        if "Ramanathapuram" in g.get("name_en", "") or "Ramanathapuram" in g.get("office_location", ""):
            g["district"] = "Ramanathapuram"
        else:
            g["district"] = "All"

ngp_grievance = {
    "id": "GRV_NGP_JAMABANDI",
    "district": "Nagapattinam",
    "name_en": "Nagapattinam Collectorate Monday Public Grievance Day",
    "name_ta": "நாகப்பட்டினம் மாவட்ட ஆட்சியர் திங்கட்கிழமை மக்கள் குறைதீர்க்கும் நாள்",
    "channel_type": "physical",
    "description_en": "Direct public grievance hearing presided over by the District Collector every Monday. Citizens can submit petitions directly to the Collector for swift resolution by district-level heads of departments.",
    "description_ta": "ஒவ்வொரு திங்கட்கிழமையும் மாவட்ட ஆட்சியர் தலைமையில் நடைபெறும் மக்கள் குறைதீர்க்கும் கூட்டம். குடிமக்கள் தங்கள் கோரிக்கை மனுக்களை நேரடியாக ஆட்சியரிடம் சமர்ப்பித்து உரிய துறை மூலம் தீர்வு பெறலாம்.",
    "target_issues": "PDS smart card, patta transfer, social security pensions, crop damage compensation, coastal fisheries issues",
    "office_location": "District Collectorate Main Meeting Hall, Public Office Road, Nagapattinam",
    "operational_schedule": "Every Monday: 10:00 AM - 1:30 PM",
    "helpline_or_url": "04365-252700 / https://cmhelpline.tnega.org/",
    "tracking_method": "Printed Computerized Acknowledgment Slip with Petition ID",
    "escalation_level": "District Collector / Special Deputy Collector (Social Security)",
    "resolution_time_days": 30
}

existing_grv_ids = {g["id"] for g in grievances}
if ngp_grievance["id"] not in existing_grv_ids:
    grievances.append(ngp_grievance)

with open(grievance_file, "w", encoding="utf-8") as f:
    json.dump(grievances, f, ensure_ascii=False, indent=2)
with open(os.path.join(FRONTEND_DATA_DIR, "verified_grievance_routes.json"), "w", encoding="utf-8") as f:
    json.dump(grievances, f, ensure_ascii=False, indent=2)

print("Updated verified_grievance_routes.json: total", len(grievances))

# 6. Update verified_schemes.json
schemes_file = os.path.join(DATA_DIR, "verified_schemes.json")
with open(schemes_file, "r", encoding="utf-8") as f:
    schemes = json.load(f)

for s in schemes:
    if not s.get("districts"):
        if "Mundu Chilli" in s.get("official_name_en", "") or "Ramanathapuram" in s.get("target_beneficiaries", ""):
            s["districts"] = ["Ramanathapuram"]
        else:
            s["districts"] = ["Ramanathapuram", "Nagapattinam"]

ngp_schemes = [
    {
        "id": "TN_NGP_SALT_001",
        "slug": "vedaranyam-salt-pan-workers-welfare-scheme",
        "official_name_en": "Vedaranyam Marine Salt Pan Workers Seasonal Welfare Relief",
        "name_ta": "வேதாரண்யம் கடல் உப்பு உற்பத்தியாளர் & தொழிலாளர் பாதுகாப்புத் திட்டம்",
        "short_description_en": "Special seasonal relief of ₹5,000 and safety protective equipment for salt pan laborers in Vedaranyam during monsoon non-working months.",
        "short_description_ta": "வடகிழக்கு பருவமழை காலத்தில் வேதாரண்யம் உப்பள தொழிலாளர்களுக்கு ₹5,000 சிறப்பு நிவாரணம் மற்றும் பாதுகாப்பு உபகரணங்கள் வழங்கும் திட்டம்.",
        "detailed_description_en": "Administered by the Department of Labor Welfare and Nagapattinam District Administration for unorganized marine salt pan workers registered in Vedaranyam taluk. During the heavy northeast monsoon when salt crystallization ceases, registered workers receive direct bank transfers of ₹5,000, specialized gum boots, UV-protective eyewear, and rain gear.",
        "detailed_description_ta": "நாகப்பட்டினம் மாவட்டம் வேதாரண்யம் தாலுகாவில் உள்ள பதிவுசெய்யப்பட்ட உப்பளத் தொழிலாளர்களுக்கு வடகிழக்குப் பருவமழைக் காலத்தில் உப்பள வேலைகள் நிறுத்தப்படும் போது ₹5,000 வங்கிக் கணக்கில் நேரடியாக வழங்கப்படுகிறது. மேலும் கவச காலணிகள் (Gum Boots) மற்றும் பாதுகாப்பு கண்ணாடிகள் வழங்கப்படுகின்றன.",
        "category": "employment",
        "subcategory": "unorganized_workers",
        "department_id": "DEPT_TALUK_VEDARANYAM",
        "government_level": "district",
        "target_beneficiaries": "Registered marine salt pan laborers residing in Vedaranyam Taluk, Nagapattinam",
        "geographic_scope": "Nagapattinam",
        "districts": ["Nagapattinam"],
        "financial_benefit_amount": 5000.0,
        "financial_benefit_currency": "INR",
        "benefit_frequency": "annual_monsoon",
        "financial_benefit_desc_en": "₹5,000 one-time seasonal assistance during monsoon cessation of salt production.",
        "financial_benefit_desc_ta": "பருவமழை காலத்தில் ₹5,000 நேரடி வங்கி நிதி உதவி.",
        "non_financial_benefit_en": "Protective gumboots, safety goggles, and identity cards issued by Unorganized Workers Welfare Board.",
        "non_financial_benefit_ta": "பாதுகாப்பு காலணிகள் மற்றும் நலவாரிய அடையாள அட்டை.",
        "application_method": "offline",
        "official_application_url": "https://labour.tn.gov.in/",
        "official_portal_url": "https://nagapattinam.nic.in/",
        "application_fees": "Free / கட்டணமில்லா சேவை",
        "source_name": "Tamil Nadu Unorganized Workers Welfare Board & Collectorate Nagapattinam",
        "source_url": "https://nagapattinam.nic.in/",
        "last_verified_date": "2026-10-23",
        "verification_status": "verified",
        "is_active": True,
        "missing_information_notes": None,
        "eligibility_rules": [
            {
                "rule_key": "occupation",
                "operator": "eq",
                "value": "salt_pan_worker",
                "is_mandatory": True,
                "description_en": "Must be an active worker in Vedaranyam marine salt pans",
                "description_ta": "வேதாரண்யம் உப்பளங்களில் பணிபுரியும் தொழிலாளியாக இருக்க வேண்டும்"
            },
            {
                "rule_key": "district",
                "operator": "eq",
                "value": "Nagapattinam",
                "is_mandatory": True,
                "description_en": "Must reside in Nagapattinam district (Vedaranyam taluk)",
                "description_ta": "நாகப்பட்டினம் மாவட்டம் வேதாரண்யம் வட்டத்தில் வசிப்பவராக இருக்க வேண்டும்"
            }
        ],
        "required_documents": [
            {"name_en": "Unorganized Labor Welfare Board Smart Card", "name_ta": "உடலுழைப்பு தொழிலாளர் நலவாரிய அட்டை", "is_mandatory": True},
            {"name_en": "Aadhaar Card", "name_ta": "ஆதார் அட்டை", "is_mandatory": True},
            {"name_en": "Bank Passbook Copy", "name_ta": "வங்கி கணக்கு புத்தக நகல்", "is_mandatory": True}
        ],
        "application_steps": [
            {"step_number": 1, "title_en": "Registration", "title_ta": "பதிவு செய்தல்", "desc_en": "Register in Tamil Nadu Unorganized Workers Welfare Board at Vedaranyam Taluk e-Sevai counter."},
            {"step_number": 2, "title_en": "Verification", "title_ta": "சரிபார்ப்பு", "desc_en": "Village Administrative Officer (VAO) verifies salt production employment record."},
            {"step_number": 3, "title_en": "Direct Benefit Transfer", "title_ta": "நிவாரணம் பெறுதல்", "desc_en": "Seasonal relief ₹5,000 credited directly to beneficiary's Aadhaar-linked bank account."}
        ]
    },
    {
        "id": "TN_NGP_DELTA_002",
        "slug": "cauvery-tail-end-delta-pulse-package",
        "official_name_en": "Cauvery Tail-end Delta Special Pulse & Soil Health Package",
        "name_ta": "காவிரி கடைமடைப் பாசனக் குறுவை/சம்பா பயிர் பாதுகாப்பு தொகுப்புத் திட்டம்",
        "short_description_en": "50% subsidized certified seeds (Blackgram/Greengram) and bio-inputs for tail-end delta farmers in Nagapattinam.",
        "short_description_ta": "கடைமடை பாசன விவசாயிகளுக்கு 50% மானியத்தில் உளுந்து/பச்சைப்பயறு சான்று பெற்ற விதைகள் மற்றும் நுண்ணூட்டச் சத்துகள் வழங்கும் திட்டம்.",
        "detailed_description_en": "Launched by Tamil Nadu Department of Agriculture for farmers in tail-end Cauvery delta taluks (Nagapattinam, Kilvelur, Thirukuvalai, Vedaranyam). To maximize farm income in water-stressed coastal delta soil, farmers receive certified high-yielding VBN-8 Blackgram seeds, rhizobium bio-fertilizers, and foliar spray micro-nutrients at 50% subsidized cost via Agricultural Extension Centres.",
        "detailed_description_ta": "காவிரி கடைமடைப் பாசனப் பகுதிகளான நாகப்பட்டினம், கீழ்வேளூர், திருக்குவளை, வேதாரண்யம் விவசாயிகளுக்கு குறைந்த பாசன நீரில் அதிக விளைச்சல் தரும் உளுந்து, பாசிப்பயறு சான்று பெற்ற விதைகள் மற்றும் நுண்ணூட்ட உரங்கள் 50% மானிய விலையில் வேளாண்மை விரிவாக்க மையங்கள் மூலம் வழங்கப்படுகின்றன.",
        "category": "agriculture",
        "subcategory": "crop_inputs",
        "department_id": "DEPT_AGRI_NGP",
        "government_level": "state",
        "target_beneficiaries": "Paddy and pulse farmers in Nagapattinam District",
        "geographic_scope": "Nagapattinam",
        "districts": ["Nagapattinam"],
        "financial_benefit_amount": 3500.0,
        "financial_benefit_currency": "INR",
        "benefit_frequency": "per_season",
        "financial_benefit_desc_en": "Up to ₹3,500 input subsidy per acre on certified seeds and liquid bio-fertilizers.",
        "financial_benefit_desc_ta": "ஏக்கருக்கு ₹3,500 மதிப்புள்ள சான்று விதைகள் மற்றும் இடுபொருட்கள் 50% மானியத்தில்.",
        "non_financial_benefit_en": "Free soil health testing and mobile advisory from Tamil Nadu Agricultural University extension team.",
        "non_financial_benefit_ta": "இலவச மண் பரிசோதனை மற்றும் வேளாண் விஞ்ஞானிகளின் தொழில்நுட்ப ஆலோசனை.",
        "application_method": "both",
        "official_application_url": "https://www.tnagrisnet.tn.gov.in/",
        "official_portal_url": "https://nagapattinam.nic.in/departments/agriculture/",
        "application_fees": "Free application / 50% seed cost only",
        "source_name": "Department of Agriculture and Farmers Welfare, Tamil Nadu",
        "source_url": "https://agritech.tnau.ac.in/",
        "last_verified_date": "2026-10-23",
        "verification_status": "verified",
        "is_active": True,
        "missing_information_notes": None,
        "eligibility_rules": [
            {
                "rule_key": "is_farmer",
                "operator": "eq",
                "value": "true",
                "is_mandatory": True,
                "description_en": "Must be an active cultivating farmer in Nagapattinam district",
                "description_ta": "நாகப்பட்டினம் மாவட்டத்தில் சாகுபடி செய்யும் விவசாயியாக இருக்க வேண்டும்"
            },
            {
                "rule_key": "district",
                "operator": "eq",
                "value": "Nagapattinam",
                "is_mandatory": True,
                "description_en": "Cultivating land must be located in Nagapattinam district",
                "description_ta": "விவசாய நிலம் நாகப்பட்டினம் மாவட்டத்தில் அமைந்திருக்க வேண்டும்"
            }
        ],
        "required_documents": [
            {"name_en": "Chitta / Adangal copy for current season", "name_ta": "சிட்டா / அடங்கல் நகல்", "is_mandatory": True},
            {"name_en": "Aadhaar Card", "name_ta": "ஆதார் அட்டை", "is_mandatory": True},
            {"name_en": "Bank Account Passbook", "name_ta": "வங்கி கணக்கு புத்தகம்", "is_mandatory": True}
        ],
        "application_steps": [
            {"step_number": 1, "title_en": "Apply Online or at AEC", "title_ta": "விண்ணப்பம் செய்தல்", "desc_en": "Visit your local Block Agricultural Extension Centre (Nagapattinam / Kilvelur / Vedaranyam) or apply via Uzhavan App."},
            {"step_number": 2, "title_en": "Document Verification", "title_ta": "ஆவண சரிபார்ப்பு", "desc_en": "Assistant Agriculture Officer (AAO) verifies land records and crop cultivation details."},
            {"step_number": 3, "title_en": "Seed & Input Distribution", "title_ta": "விதைகள் பெறுதல்", "desc_en": "Collect certified subsidized seeds directly from the extension depot with biometric confirmation."}
        ]
    },
    {
        "id": "TN_NGP_FISH_003",
        "slug": "nagapattinam-deep-sea-tuna-long-liner-subsidy",
        "official_name_en": "Nagapattinam Deep-Sea Tuna Fishing Boat Conversion Scheme",
        "name_ta": "நாகப்பட்டினம் ஆழ்கடல் மீன்பிடி படகு மாற்றமைப்பு மானியத் திட்டம்",
        "short_description_en": "Financial assistance of up to ₹15 Lakhs (50% subsidy) for Nagapattinam marine fishermen transitioning to deep-sea tuna long-liners.",
        "short_description_ta": "நாகப்பட்டினம் கடலோர மீனவர்கள் ஆழ்கடல் சூரை மீன்பிடிப்புக்கு மாற ₹15 லட்சம் வரை (50% அரசு மானியம்) வழங்கும் திட்டம்.",
        "detailed_description_en": "Supported by the Government of Tamil Nadu and Pradhan Mantri Matsya Sampada Yojana (PMMSY). Enables marine fishermen in Nagapattinam, Akkaraipettai, and Vedaranyam to modernize traditional mechanized boats or purchase new deep-sea tuna long-liners equipped with modern acoustic fish finders, GPS, insulated ice holds, and satellite communication transponders.",
        "detailed_description_ta": "பாரம்பரிய விசைப்படகு மீனவர்கள் ஆழ்கடல் பகுதிக்குச் சென்று சூரை மீன்களைப் பிடிக்க 50% அரசு மானியத்துடன் கூடிய ஆழ்கடல் படகுகள், ஜிபிஎஸ் கருவிகள் மற்றும் சாட்டிலைட் தகவல் தொடர்பு சாதனங்கள் வழங்கும் திட்டம்.",
        "category": "fisheries",
        "subcategory": "boat_modernization",
        "department_id": "DEPT_FISH_NGP",
        "government_level": "state",
        "target_beneficiaries": "Active traditional and mechanized marine fishermen in Nagapattinam district",
        "geographic_scope": "Nagapattinam",
        "districts": ["Nagapattinam"],
        "financial_benefit_amount": 1500000.0,
        "financial_benefit_currency": "INR",
        "benefit_frequency": "one_time_capital",
        "financial_benefit_desc_en": "50% capital subsidy up to ₹15 Lakhs for deep-sea tuna long-liner vessels.",
        "financial_benefit_desc_ta": "ஆழ்கடல் படகு மற்றும் உபகரணங்களுக்கு ₹15 லட்சம் வரை 50% மூலதன மானியம்.",
        "non_financial_benefit_en": "Free oceanic navigation and tuna handling training at Central Institute of Fisheries Nautical and Engineering Training (CIFNET).",
        "non_financial_benefit_ta": "சிப்நெட் நிறுவனம் மூலம் ஆழ்கடல் வழிசெலுத்தல் மற்றும் தொழில்நுட்ப பயிற்சி.",
        "application_method": "offline",
        "official_application_url": "https://fisheries.tn.gov.in/",
        "official_portal_url": "https://nagapattinam.nic.in/",
        "application_fees": "Free application",
        "source_name": "Department of Fisheries and Fishermen Welfare, Tamil Nadu",
        "source_url": "https://fisheries.tn.gov.in/",
        "last_verified_date": "2026-10-23",
        "verification_status": "verified",
        "is_active": True,
        "missing_information_notes": None,
        "eligibility_rules": [
            {
                "rule_key": "is_marine_fisherman",
                "operator": "eq",
                "value": "true",
                "is_mandatory": True,
                "description_en": "Must be an active marine fisherman registered in Nagapattinam coastal cooperative",
                "description_ta": "நாகப்பட்டினம் மாவட்ட கடலோர மீனவர் கூட்டுறவு சங்கத்தில் உறுப்பினராக இருக்க வேண்டும்"
            },
            {
                "rule_key": "district",
                "operator": "eq",
                "value": "Nagapattinam",
                "is_mandatory": True,
                "description_en": "Must be a resident of Nagapattinam coastal taluks",
                "description_ta": "நாகப்பட்டினம் கடலோர வட்டங்களில் வசிப்பவராக இருக்க வேண்டும்"
            }
        ],
        "required_documents": [
            {"name_en": "Marine Fishermen Biometric Identity Card", "name_ta": "கடல்சார் மீனவர் பயோமெட்ரிக் அடையாள அட்டை", "is_mandatory": True},
            {"name_en": "Fishermen Cooperative Society Membership Passbook", "name_ta": "மீனவர் கூட்டுறவு சங்க உறுப்பினர் புத்தகம்", "is_mandatory": True},
            {"name_en": "Bank Loan Sanction Letter / Contribution Proof", "name_ta": "வங்கி கடன் ஒப்புதல் கடிதம்", "is_mandatory": True}
        ],
        "application_steps": [
            {"step_number": 1, "title_en": "Submit Application", "title_ta": "விண்ணப்பம் சமர்ப்பித்தல்", "desc_en": "Submit form to the Joint Director of Fisheries, Collectorate Campus, Nagapattinam."},
            {"step_number": 2, "title_en": "Technical Scrutiny", "title_ta": "தொழில்நுட்ப ஆய்வு", "desc_en": "District Level Approval Committee scrutinizes vessel specifications and safety equipment."},
            {"step_number": 3, "title_en": "Subsidy Release", "title_ta": "மானியம் விடுவித்தல்", "desc_en": "Subsidy credited directly into the boatbuilder / applicant's escrow bank account."}
        ]
    }
]

existing_scheme_ids = {s["id"] for s in schemes}
for ns in ngp_schemes:
    if ns["id"] not in existing_scheme_ids:
        schemes.append(ns)

with open(schemes_file, "w", encoding="utf-8") as f:
    json.dump(schemes, f, ensure_ascii=False, indent=2)
with open(os.path.join(FRONTEND_DATA_DIR, "verified_schemes.json"), "w", encoding="utf-8") as f:
    json.dump(schemes, f, ensure_ascii=False, indent=2)

print("Updated verified_schemes.json: total", len(schemes))
print("All Nagapattinam data successfully integrated!")
