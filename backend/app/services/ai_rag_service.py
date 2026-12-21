import os
import re
import json
import httpx
from typing import Optional, List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.config import settings
from app.services.llm_provider import generate_grounded_reply, get_llm_status
from app.models.scheme import Scheme
from app.models.service import GovernmentService
from app.models.department import Department
from app.models.grievance import GrievanceRoute
from app.models.disaster import DisasterAlert, EmergencyContact
from app.models.user import UserProfile
from app.schemas.chat import ChatMessageResponse, ChatSourceCitation
from app.services.eligibility_engine import evaluate_scheme_eligibility

def detect_language(text: str) -> str:
    """
    Detect whether the input query is primarily Tamil ('ta'), English ('en'),
    or Tanglish / Mixed ('mixed').
    """
    # Tamil Unicode block: U+0B80 to U+0BFF
    tamil_chars = len(re.findall(r'[\u0B80-\u0BFF]', text))
    total_letters = len(re.findall(r'[a-zA-Z\u0B80-\u0BFF]', text))
    
    if total_letters == 0:
        return "ta"
        
    tamil_ratio = tamil_chars / total_letters
    if tamil_ratio > 0.4:
        return "ta"
    elif tamil_ratio > 0.05:
        return "mixed"
    else:
        # Check for common Tamil romanized words (Tanglish / code-switching)
        tanglish_keywords = [
            "thittam", "udhavi", "kadan", "vivasayi", "meenavar", "magalir", "padipu",
            "maniyum", "varumanam", "vinnapam", "epadi", "eppadi", "thogai", "e-sevai",
            "collector", "ramnad", "tamil", "ku", "enna", "venum", "vendhum", "panrathu",
            "pannanum", "enga", "irukku", "saathi", "aavanangal", "thevai", "illai"
        ]
        lower_words = text.lower().replace("?", " ").replace("!", " ").replace(".", " ").split()
        if any(w in lower_words for w in tanglish_keywords):
            return "mixed"
        return "en"

def determine_target_language(detected_lang: str, language_mode: str, interface_lang: str) -> str:
    """
    Resolve final response language according to user preferences:
    1. 'match_input' -> Match query language (Tanglish responds in Tamil)
    2. 'ta' -> Always Tamil
    3. 'en' -> Always English
    4. 'interface' -> Use interface setting
    """
    if language_mode == "ta":
        return "ta"
    elif language_mode == "en":
        return "en"
    elif language_mode == "interface":
        return interface_lang if interface_lang in ("ta", "en") else "ta"
    else:  # match_input
        return "ta" if detected_lang in ("ta", "mixed") else "en"

def clean_text_for_speech(text: str) -> str:
    """Strip markdown formatting, links, URLs, and emojis so speech synthesis speaks natural Tamil/English."""
    if not text:
        return ""
    # Replace markdown links [label](url) with just label
    cleaned = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text)
    # Remove standalone URLs
    cleaned = re.sub(r'https?://\S+', '', cleaned)
    # Remove markdown headings, bold, italic, code ticks
    cleaned = re.sub(r'[#*`~_]', '', cleaned)
    # Remove bullet markers at line starts
    cleaned = re.sub(r'^\s*[-*•]\s*', '', cleaned, flags=re.MULTILINE)
    # Remove emojis
    cleaned = re.sub(r'[\U00010000-\U0010ffff]', '', cleaned)
    # Normalize spaces
    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
    return cleaned

def search_grounded_knowledge(db: Session, query: str, district: str = "Ramanathapuram") -> Dict[str, Any]:
    """
    Multi-entity retrieval engine searching:
    - Schemes (Title, Category, Description in EN & TA, filtered by district)
    - Services (Certificates, e-Sevai, Revenue)
    - Departments (District offices, contact numbers)
    - Grievance Channels (CM Helpline 1100, Collector grievance)
    - Disaster Alerts & Emergency Contacts (DEOC 1077, Marine Police)
    """
    q_clean = query.strip().lower()
    keywords = [k for k in re.split(r'[\s,?.!]+', q_clean) if len(k) > 2]
    
    # Expand query terms with domain synonyms for students, farmers, fishermen, certificates, offices
    expanded_keywords = set(keywords)
    student_triggers = ["student", "students", "scholarship", "scholarships", "school", "college", "graduate", "fee", "fees", "மாணவர்", "மாணவி", "கல்வி", "உதவித்தொகை", "படிப்பு", "கல்லூரி", "பள்ளி", "பட்டதாரி"]
    if any(st in q_clean for st in student_triggers):
        expanded_keywords.update(["education", "scholarship", "student", "students", "college", "school"])
        
    farmer_triggers = ["farmer", "farmers", "agriculture", "chilli", "crop", "paddy", "pmfby", "uzhavan", "drip", "subsidy", "விவசாயி", "உழவர்", "பயிர்", "மிளகாய்", "காப்பீடு", "மானியம்", "உளுந்து", "கடைமடை"]
    if any(ft in q_clean for ft in farmer_triggers):
        expanded_keywords.update(["agriculture", "farmer", "crop", "chilli", "subsidy", "pulse"])

    fisher_triggers = ["fisher", "fisherman", "fishermen", "marine", "boat", "diesel", "ban", "relief", "biometric", "மீனவர்", "மீன்பிடி", "தடைக்காலம்", "நிவாரணம்", "பயோமெட்ரிக்", "சூரை", "ஆழ்கடல்"]
    if any(ft in q_clean for ft in fisher_triggers):
        expanded_keywords.update(["fisheries", "fisherman", "marine", "relief", "biometric"])
        
    certificate_triggers = [
        "community", "caste", "சாதி", "சான்றிதழ்", "சமுதாய", "சாதிச்சான்றிதழ்", "sc", "st", "bc", "mbc", "dnc",
        "income", "வருமானம்", "வருமானச்சான்றிதழ்", "income certificate",
        "nativity", "residence", "residential", "இருப்பிடம்", "இருப்பிடச்சான்றிதழ்", "குடியிருப்பு",
        "first graduate", "முதல் பட்டதாரி", "பட்டதாரி",
        "legal heir", "வாரிசு", "வாரிசுச்சான்றிதழ்",
        "ration", "smart card", "குடும்ப அட்டை", "ரேஷன்",
        "patta", "chitta", "பட்டா", "சிட்டா",
        "esevai", "e-sevai", "இ-சேவை", "certificate", "apply"
    ]
    if any(ct in q_clean for ct in certificate_triggers):
        expanded_keywords.update(["certificate", "community", "income", "nativity", "graduate", "heir", "ration", "patta"])

    office_triggers = ["nearest", "nearby", "அருகிலுள்ள", "எங்க இருக்கு", "office", "centre", "மையம்", "அலுவலகம்", "taluk", "தாலுகா", "map", "வரைபடம்", "address", "முகவரி", "phone", "contact", "தொடர்பு"]
    is_office_query = any(ot in q_clean for ot in office_triggers)
    
    schemes: List[Scheme] = []
    services: List[GovernmentService] = []
    departments: List[Department] = []
    grievances: List[GrievanceRoute] = []
    alerts: List[DisasterAlert] = []
    contacts: List[EmergencyContact] = []
    
    # 1. Scheme search with district isolation
    all_schemes = db.query(Scheme).filter(Scheme.is_active == True).all()
    for s in all_schemes:
        # Check geographic scope
        scope = (s.geographic_scope or "").lower()
        if "nagapattinam" in district.lower():
            if "ramanathapuram" in scope:
                continue
        elif "ramanathapuram" in district.lower():
            if "nagapattinam" in scope:
                continue

        haystack = f"{s.official_name_en} {s.name_ta} {s.category} {s.subcategory or ''} {s.short_description_en} {s.short_description_ta} {s.target_beneficiaries or ''}".lower()
        if any(k in haystack for k in expanded_keywords) or q_clean in haystack:
            schemes.append(s)
            
    # 2. Government Services search (e.g. certificates, patta)
    all_services = db.query(GovernmentService).all()
    for srv in all_services:
        haystack = f"{srv.title_en} {srv.title_ta} {srv.category} {srv.description_en} {srv.description_ta} {srv.purpose_en or ''} {srv.purpose_ta or ''}".lower()
        if any(k in haystack for k in expanded_keywords) or any(k in haystack for k in keywords):
            services.append(srv)
            
    # 3. Department Search with district filtering
    dept_query = db.query(Department)
    if district and district.lower() != "all":
        dept_query = dept_query.filter(Department.district.ilike(f"%{district}%"))
    all_depts = dept_query.all()
    for dept in all_depts:
        haystack = f"{dept.name_en} {dept.name_ta} {dept.category or ''} {dept.taluk} {dept.head_officer_title_en or ''} {dept.address_en or ''} {dept.address_ta or ''}".lower()
        if is_office_query or any(k in haystack for k in keywords):
            departments.append(dept)
            
    # 4. Grievance Search with district filtering
    grievance_triggers = ["grievance", "complaint", "helpline", "collector", "petition", "மனு", "புகார்", "உதவி எண்", "1100", "problem", "solve"]
    if any(gt in q_clean for gt in grievance_triggers):
        grv_query = db.query(GrievanceRoute).filter(GrievanceRoute.is_active == True)
        if district and district.lower() != "all":
            from sqlalchemy import or_
            grv_query = grv_query.filter(or_(GrievanceRoute.district.ilike(f"%{district}%"), GrievanceRoute.district == "All"))
        grievances = grv_query.all()
        
    # 5. Disaster & Emergency Search with district filtering
    emergency_triggers = ["emergency", "disaster", "rain", "cyclone", "flood", "warning", "police", "fire", "ambulance", "அவசரம்", "புயல்", "மழை", "வெள்ளம்", "பாதுகாப்பு", "1077", "1093", "112"]
    if any(et in q_clean for et in emergency_triggers):
        alt_query = db.query(DisasterAlert).filter(DisasterAlert.is_active == True)
        if district and district.lower() != "all":
            alt_query = alt_query.filter(DisasterAlert.district.ilike(f"%{district}%"))
        alerts = alt_query.all()

        cnt_query = db.query(EmergencyContact).order_by(EmergencyContact.priority_order)
        if district and district.lower() != "all":
            from sqlalchemy import or_
            cnt_query = cnt_query.filter(or_(EmergencyContact.district.ilike(f"%{district}%"), EmergencyContact.district == "All"))
        contacts = cnt_query.limit(6).all()
        
    # Sort schemes by relevance
    if len(schemes) == 0 and len(keywords) == 0:
        schemes = all_schemes[:4]
        
    return {
        "schemes": schemes[:8],
        "services": services[:4],
        "departments": departments[:6],
        "grievances": grievances[:2],
        "alerts": alerts[:1],
        "contacts": contacts[:4]
    }

def format_rule_based_response(
    query: str,
    knowledge: Dict[str, Any],
    target_lang: str,
    profile: Optional[UserProfile],
    district: str = "Ramanathapuram"
) -> Tuple[str, List[ChatSourceCitation], List[str], List[str]]:
    """
    Produce a deterministic, high-quality, grounded response when no LLM API key is supplied.
    Strictly factual, citing official portals, benefits, eligibility, and verified dates.
    For government certificates and services, produces the complete 10-point actionable guide.
    """
    schemes: List[Scheme] = knowledge["schemes"]
    services: List[GovernmentService] = knowledge["services"]
    departments: List[Department] = knowledge["departments"]
    grievances: List[GrievanceRoute] = knowledge["grievances"]
    alerts: List[DisasterAlert] = knowledge["alerts"]
    contacts: List[EmergencyContact] = knowledge["contacts"]
    
    citations: List[ChatSourceCitation] = []
    matched_slugs: List[str] = []
    suggested_questions: List[str] = []
    
    is_ta = (target_lang == "ta")
    content_lines: List[str] = []

    is_ngp = "nagapattinam" in district.lower()
    dist_name_en = "Nagapattinam" if is_ngp else "Ramanathapuram"
    dist_name_ta = "நாகப்பட்டினம்" if is_ngp else "ராமநாதபுரம்"
    dist_portal = "https://nagapattinam.nic.in/" if is_ngp else "https://ramanathapuram.nic.in/"
    dist_portal_clean = "nagapattinam.nic.in" if is_ngp else "ramanathapuram.nic.in"
    dist_collectorate = "04365-252700" if is_ngp else "04567-230056"
    dist_deoc = "1077 / 04365-251992" if is_ngp else "1077 / 04567-230060"
    dist_taluks_en = "Nagapattinam, Kilvelur, Thirukuvalai, Vedaranyam" if is_ngp else "Ramanathapuram, Rameswaram, Paramakudi, Mudukulathur, Kamuthi, Kadaladi, Thiruvadanai, Kilakarai, RS Mangalam"
    dist_taluks_ta = "நாகப்பட்டினம், கீழ்வேளூர், திருக்குவளை, வேதாரண்யம்" if is_ngp else "ராமநாதபுரம், ராமேஸ்வரம், பரமக்குடி, முதுகுளத்தூர், கமுதி, கடலாடி, திருவாடானை, கீழக்கரை, ஆர்.எஸ்.மங்கலம்"
    taluk_count = 4 if is_ngp else 9
    
    # Check if this is an emergency/disaster query
    if alerts or contacts:
        if is_ta:
            content_lines.append(f"### 🚨 {dist_name_ta} மாவட்ட பேரிடர் & அவசர உதவித் தகவல்")
            for a in alerts:
                content_lines.append(f"**எச்சரிக்கை:** {a.title_ta}\n{a.description_ta}\n**அறிவுரைகள்:** {a.instructions_ta}\n")
            content_lines.append("**முக்கிய அவசர உதவி எண்கள் (24x7):**")
            for c in contacts:
                t_free = f" (கட்டணமில்லா எண்: {c.toll_free})" if c.toll_free else ""
                content_lines.append(f"- **{c.service_name_ta}**: `{c.phone_number}`{t_free}")
        else:
            content_lines.append(f"### 🚨 {dist_name_en} District Disaster & Emergency Advisory")
            for a in alerts:
                content_lines.append(f"**Advisory:** {a.title_en}\n{a.description_en}\n**Instructions:** {a.instructions_en}\n")
            content_lines.append("**Key Emergency Helplines (24x7):**")
            for c in contacts:
                t_free = f" (Toll-free: {c.toll_free})" if c.toll_free else ""
                content_lines.append(f"- **{c.service_name_en}**: `{c.phone_number}`{t_free}")
                
        citations.append(ChatSourceCitation(
            title_en=f"{dist_name_en} District Disaster Management Authority",
            title_ta=f"{dist_name_ta} மாவட்ட பேரிடர் மேலாண்மை ஆணையம்",
            source_url=f"{dist_portal}disaster-management/",
            last_verified_date="2026-10-23",
            category="disaster"
        ))

    # Priority 1: Structured Government Service Guide (e.g. Community Certificate, Income, Nativity)
    if services:
        for srv in services:
            title = srv.title_ta if is_ta else srv.title_en
            desc = srv.description_ta if is_ta else srv.description_en
            purpose = (srv.purpose_ta if is_ta else srv.purpose_en) or desc
            fee_text = f"₹{srv.official_fee_inr:.2f}" if srv.official_fee_inr > 0 else ("இலவசம் (Free)" if is_ta else "Free of Cost")
            online_avail = ("ஆம், தமிழ்நாடு அரசு இ-சேவை இணையதளத்தில் 24x7 ஆன்லைனில் விண்ணப்பிக்கலாம்." if is_ta else "Yes, available 24x7 online through Tamil Nadu e-Sevai citizen portal.") if srv.is_online_available else ("இல்லை, தாலுகா / மீன்வளத்துறை அலுவலகத்தில் நேரில் சமர்ப்பிக்க வேண்டும்." if is_ta else "No, physical submission required at the department office.")
            
            content_lines.append(f"### 🏛️ {title} - முழு வழிகாட்டுதல் (Service Guide)" if is_ta else f"### 🏛️ {title} - Complete Service Guide")
            content_lines.append(f"**1. சான்றிதழின் முக்கிய பயன் (Purpose & Use):**\n{purpose}\n" if is_ta else f"**1. Purpose and Intended Use:**\n{purpose}\n")
            content_lines.append(f"**2. இணையவழி விண்ணப்ப வசதி (Online Availability):**\n{online_avail}\n" if is_ta else f"**2. Online Application Availability:**\n{online_avail}\n")
            
            if srv.online_portal_url:
                content_lines.append(f"**3. அதிகாரப்பூர்வ விண்ணப்ப தளம் (Official Portal):**\n[அதிகாரப்பூர்வ தளம் / Official Portal: {srv.online_portal_url}]({srv.online_portal_url})\n" if is_ta else f"**3. Official Application Portal:**\n[Official Portal: {srv.online_portal_url}]({srv.online_portal_url})\n")

            # Step-by-Step Instructions
            if srv.online_steps_json:
                try:
                    steps = json.loads(srv.online_steps_json)
                    content_lines.append("**4. விண்ணப்பிக்கும் முறை - படி-படியாக (Step-by-Step Instructions):**" if is_ta else "**4. Step-by-Step Application Instructions:**")
                    for st in steps:
                        st_title = st.get("title_ta" if is_ta else "title_en", f"Step {st.get('step_number')}")
                        st_desc = st.get("desc_ta" if is_ta else "desc_en", "")
                        st_prefix = f"படி {st.get('step_number')}" if is_ta else f"Step {st.get('step_number')}"
                        content_lines.append(f"- **{st_prefix}: {st_title}** — {st_desc}")
                    content_lines.append("")
                except Exception:
                    pass

            # Mandatory and Conditional Documents
            content_lines.append("**5. தேவையான ஆவணங்களின் பட்டியல் (Documents Checklist):**" if is_ta else "**5. Required Documents Checklist:**")
            if srv.mandatory_documents_json:
                try:
                    m_docs = json.loads(srv.mandatory_documents_json)
                    content_lines.append("*(அ) கட்டாய ஆவணங்கள் (Mandatory Documents):*" if is_ta else "*(a) Mandatory Documents:*")
                    for doc in m_docs:
                        d_name = doc.get("name_ta" if is_ta else "name_en", "")
                        d_why = doc.get("why_needed_ta" if is_ta else "why_needed_en", "")
                        d_fmt = doc.get("formats", "PDF, JPEG")
                        d_size = doc.get("max_size", "200 KB")
                        content_lines.append(f"- **{d_name}**: {d_why} (அளவு: {d_size}, வடிவம்: {d_fmt})" if is_ta else f"- **{d_name}**: {d_why} (Format: {d_fmt}, Max Size: {d_size})")
                except Exception:
                    pass
            if srv.conditional_documents_json:
                try:
                    c_docs = json.loads(srv.conditional_documents_json)
                    if c_docs:
                        content_lines.append("\n*(ஆ) நிபந்தனைக்குட்பட்ட ஆவணங்கள் (Conditional Documents):*" if is_ta else "\n*(b) Conditional Documents:*")
                        for doc in c_docs:
                            d_name = doc.get("name_ta" if is_ta else "name_en", "")
                            d_cond = doc.get("condition_ta" if is_ta else "condition_en", "")
                            content_lines.append(f"- **{d_name}**: {d_cond}")
                except Exception:
                    pass
            content_lines.append("")

            # Verified Fees and Time
            content_lines.append(f"**6. அதிகாரப்பூர்வ அரசு கட்டணம் & காலம் (Verified Fees & Time):**\n- **அரசு கட்டணம் (Statutory Fee):** `{fee_text}`\n- **வழங்கும் காலம் (Processing Time):** `{srv.processing_time_days} வேலை நாட்கள் ({srv.processing_time_days} working days)`\n" if is_ta else f"**6. Verified Official Fees and Processing Time:**\n- **Statutory Fee:** `{fee_text}`\n- **Processing Duration:** `{srv.processing_time_days} working days`\n")

            # Physical Application Option
            phys_text = srv.physical_application_ta if is_ta else srv.physical_application_en
            if phys_text:
                content_lines.append(f"**7. நேரடி விண்ணப்ப முறை (Physical Application Option):**\n{phys_text}\n" if is_ta else f"**7. Physical Application Option:**\n{phys_text}\n")

            # Nearest Service Centre Summary
            content_lines.append(f"**8. அருகிலுள்ள சேவை மையம் (Nearest Service Centre):**\n{dist_name_ta} மாவட்டத்தின் {taluk_count} தாலுகா அலுவலக அரசு இ-சேவை மையங்கள் ({dist_taluks_ta}). மொபைல் ஆப்பின் நேரடி வரைபடத்தில் (Interactive Map) உங்கள் தாலுகா மையத்தைக் காணலாம்.\n" if is_ta else f"**8. Nearest Service Centre:**\nAll {taluk_count} Taluk Offices in {dist_name_en} ({dist_taluks_en}) host Arasu e-Sevai citizen service counters. You can pinpoint the exact office on the mobile app's Interactive District Map.\n")

            # Helpline numbers
            hl = srv.helpline_numbers or "1800-425-1333 / 1100"
            content_lines.append(f"**9. உதவி எண்கள் & தொடர்புகள் (Verified Helplines):**\n- e-Sevai உதவி எண்: `1800-425-1333` (கட்டணமில்லா எண்)\n- முதலமைச்சரின் உதவி மையம்: `1100`\n- {dist_name_ta} மாவட்ட ஆட்சியர் அலுவலகம்: `{dist_collectorate}`\n" if is_ta else f"**9. Verified Helplines and Contact Information:**\n- e-Sevai Toll-Free: `1800-425-1333`\n- Chief Minister Helpline: `1100`\n- {dist_name_en} Collectorate: `{dist_collectorate}`\n")

            # Immediate Action Step
            next_step = (srv.troubleshooting_next_step_ta if is_ta else srv.troubleshooting_next_step_en) or ("ஆவணங்களை தயார் செய்து இ-சேவை தளத்தில் உடனடியாக விண்ணப்பிக்கலாம்." if is_ta else "Prepare your documents and start your application on the official portal.")
            content_lines.append(f"**10. அடுத்த உடனடி நடவடிக்கை (Immediate Action Step):**\n✅ {next_step}\n" if is_ta else f"**10. Immediate Action Step:**\n✅ {next_step}\n")

            citations.append(ChatSourceCitation(
                title_en=srv.title_en,
                title_ta=srv.title_ta,
                source_url=srv.online_portal_url or srv.source_url or "https://www.tnesevai.tn.gov.in/citizen/",
                last_verified_date=srv.last_verified_date or "2026-10-22",
                category="certificate"
            ))

    # Priority 2: Grievance Redressal
    if grievances:
        if is_ta:
            content_lines.append("\n### ⚖️ மக்கள் குறைதீர்ப்பு வழிகாட்டுதல்")
            for g in grievances:
                content_lines.append(f"**{g.channel_name_ta}**\n{g.description_ta}\n- **தொடர்பு / உதவி எண்:** `{g.toll_free_number or g.alternate_phone}`\n- **விண்ணப்பிக்கும் முறை:** {g.how_to_submit_ta}\n")
        else:
            content_lines.append("\n### ⚖️ Public Grievance Redressal Guidance")
            for g in grievances:
                content_lines.append(f"**{g.channel_name_en}**\n{g.description_en}\n- **Helpline:** `{g.toll_free_number or g.alternate_phone}`\n- **How to apply:** {g.how_to_submit_en}\n")
                
        citations.append(ChatSourceCitation(
            title_en="Mudhalvarin Mugavari & District Collectorate Grievance",
            title_ta="முதல்வரின் முகவரி & மாவட்ட ஆட்சியர் குறைதீர்ப்பு",
            source_url="https://cmhelpline.tnega.org/portal/en/home",
            last_verified_date="2026-10-22",
            category="grievance"
        ))

    # Priority 3: Scheme Results
    if schemes:
        if is_ta:
            content_lines.append("### 📋 சரிபார்க்கப்பட்ட அரசு நலத்திட்டங்கள்")
        else:
            content_lines.append("### 📋 Verified Government Welfare Schemes")
            
        for s in schemes:
            matched_slugs.append(s.slug)
            eval_res = evaluate_scheme_eligibility(s, profile)
            
            # Format scheme info
            title = s.name_ta if is_ta else s.official_name_en
            desc = s.short_description_ta if is_ta else s.short_description_en
            status_text = eval_res.status_label_ta if is_ta else eval_res.status_label_en
            benefit = (s.financial_benefit_desc_ta if is_ta else s.financial_benefit_desc_en) or "Financial / Social welfare benefit"
            portal_link = s.official_application_url or s.official_portal_url
            
            content_lines.append(f"\n#### {title}")
            content_lines.append(f"- **விளக்கம் / Overview:** {desc}")
            content_lines.append(f"- **பயன் / Benefit:** {benefit}")
            content_lines.append(f"- **தகுதி நிலை / Eligibility Status:** `{status_text}`")
            
            if eval_res.status == "needs_info" and eval_res.missing_fields:
                if is_ta:
                    content_lines.append(f"  *தேவைப்படும் விவரங்கள்:* {', '.join(eval_res.missing_fields)}")
                else:
                    content_lines.append(f"  *Missing profile fields:* {', '.join(eval_res.missing_fields)}")
                    
            if portal_link:
                if is_ta:
                    content_lines.append(f"- **அதிகாரப்பூர்வ தளம் / Portal:** [{portal_link}]({portal_link})")
                else:
                    content_lines.append(f"- **Official Portal:** [{portal_link}]({portal_link})")
            content_lines.append(f"- **சரிபார்க்கப்பட்ட தேதி / Verified:** `{s.last_verified_date}`")
            
            citations.append(ChatSourceCitation(
                title_en=s.official_name_en,
                title_ta=s.name_ta,
                source_url=s.source_url,
                last_verified_date=s.last_verified_date,
                category=s.category
            ))

    # Priority 4: Verified Government Offices & Nearest Service Centres
    office_triggers = ["nearest", "nearby", "அருகிலுள்ள", "எங்க இருக்கு", "office", "centre", "மையம்", "அலுவலகம்", "taluk", "தாலுகா", "map", "வரைபடம்"]
    if any(ot in query.lower() for ot in office_triggers) and departments:
        content_lines.append(f"\n### 📍 {dist_name_ta} அரசு சேவை மையங்கள் (Verified Offices)" if is_ta else f"\n### 📍 Verified {dist_name_en} Service Centres")
        for dept in departments[:4]:
            d_name = dept.name_ta if is_ta else dept.name_en
            d_addr = (dept.address_ta if is_ta else dept.address_en) or dept.address_en
            d_phone = dept.phone_number or dist_collectorate
            content_lines.append(f"- **{d_name} ({dept.taluk} தாலுகா / Taluk)**:\n  {d_addr}\n  📞 தொலைபேசி: `{d_phone}` | ⏰ நேரம்: {dept.office_hours or '10 AM - 5:45 PM'}")
            if dept.maps_query_url:
                content_lines.append(f"  🗺️ [Google Maps வழித்தடம்]({dept.maps_query_url})")

    # If nothing specific was found
    if not content_lines:
        if is_ta:
            content_lines.append("மன்னிக்கவும், உங்கள் கேள்விக்குரிய நேரடித் தகவல் சரிபார்க்கப்பட்ட அரசுத் தரவுதளத்தில் கிடைக்கவில்லை.")
            content_lines.append("கீழ்க்கண்ட அதிகாரப்பூர்வ தளங்களை நீங்கள் நேரடியாகப் பார்வையிடலாம்:")
            content_lines.append(f"1. **{dist_name_ta} மாவட்ட இணையதளம்**: [{dist_portal_clean}]({dist_portal})")
            content_lines.append("2. **தமிழ்நாடு இ-சேவை தளம்**: [tnesevai.tn.gov.in](https://www.tnesevai.tn.gov.in/citizen/)")
            content_lines.append("3. **மத்திய/மாநில திட்டங்கள் தளம்**: [myscheme.gov.in](https://www.myscheme.gov.in/)")
            content_lines.append("4. **முதலமைச்சரின் உதவி மையம் (1100)**: கட்டணமில்லா தொலைபேசி எண் 1100.")
        else:
            content_lines.append(f"I could not find an exact verified record matching your query in the {dist_name_en} district knowledgebase.")
            content_lines.append("You may access official verified government services directly at:")
            content_lines.append(f"1. **{dist_name_en} District Portal**: [{dist_portal_clean}]({dist_portal})")
            content_lines.append("2. **Tamil Nadu e-Sevai Portal**: [tnesevai.tn.gov.in](https://www.tnesevai.tn.gov.in/citizen/)")
            content_lines.append("3. **National MyScheme Portal**: [myscheme.gov.in](https://www.myscheme.gov.in/)")
            content_lines.append("4. **CM Helpline 1100**: Call toll-free 1100 for grievance escalation.")

    # Practical Next Steps & Suggested Questions
    if is_ta:
        content_lines.append("\n---")
        content_lines.append("**அடுத்த கட்ட நடவடிக்கைகள் (Next Steps):**")
        content_lines.append("1. ஆவண சரிபார்ப்புப் பட்டியலில் உள்ள ஆவணங்களை முன்கூட்டியே தயார் செய்யவும்.")
        content_lines.append("2. tnesevai.tn.gov.in தளத்தில் CAN எண் மூலம் விண்ணப்பிக்கவும் அல்லது தாலுகா இ-சேவை மையத்தை அணுகவும்.")
        content_lines.append("3. ஏதேனும் உதவி தேவைப்பட்டால் 1800-425-1333 அல்லது 1100 எண்ணை அழைக்கவும்.")
        content_lines.append("\n*குறிப்பு: சான்றிதழ் மற்றும் திட்ட ஒப்புதல்கள் சம்மந்தப்பட்ட அரசு அலுவலர்களின் கள ஆய்வுக்கு உட்பட்டது.*")
        
        suggested_questions = [
            "சாதிச் சான்றிதழுக்கு என்னென்ன ஆவணங்கள் தேவை?",
            "வருமானச் சான்றிதழ் ஆன்லைனில் எப்படி விண்ணப்பிப்பது?",
            f"{dist_name_ta} தாலுகா இ-சேவை மையம் எங்குள்ளது?",
            "மகளிர் உரிமைத் திட்டத்திற்கு என்னென்ன தகுதிகள்?"
        ]
    else:
        content_lines.append("\n---")
        content_lines.append("**Practical Next Steps:**")
        content_lines.append("1. Verify your documents against the checklist.")
        content_lines.append("2. Apply online at tnesevai.tn.gov.in with CAN or visit your nearest Taluk e-Sevai counter.")
        content_lines.append("3. For assistance, call the official e-Sevai helpline at 1800-425-1333 or CM Helpline at 1100.")
        
        suggested_questions = [
            "Documents required for Community Certificate?",
            "How to apply for Income Certificate online?",
            f"Where is the nearest Taluk e-Sevai centre in {dist_name_en}?",
            f"What is the emergency helpline for {dist_name_en} disaster management?"
        ]
        content_lines.append("2. Apply online at tnesevai.tn.gov.in with CAN or visit your nearest Taluk e-Sevai counter.")
        content_lines.append("3. For assistance, call the official e-Sevai helpline at 1800-425-1333 or CM Helpline at 1100.")
        content_lines.append("\n*Disclaimer: Statutory verification and approval is subject to field enquiry by the responsible government officers.*")
        
        suggested_questions = [
            "What documents are needed for Community Certificate?",
            "How to apply for Income Certificate online?",
            "Where is the nearest Taluk e-Sevai centre in Ramanathapuram?",
            "What is the emergency helpline for Ramanathapuram disaster management?"
        ]

    final_content = "\n".join(content_lines)
    return final_content, citations, suggested_questions, matched_slugs

async def ask_gemini_rag(
    query: str,
    knowledge: Dict[str, Any],
    target_lang: str,
    profile: Optional[UserProfile],
    district: str = "Ramanathapuram"
) -> Optional[str]:
    """
    Generate grounded response using the configured live LLM provider
    (Groq -> OpenRouter -> OpenAI -> Ollama -> Gemini).
    Returns None so callers fall back cleanly to the deterministic rule-based RAG engine.
    """
    if not get_llm_status()["external_llm_configured"]:
        return None
        
    grounded_context = {
        "schemes": [
            {
                "id": s.id,
                "name_en": s.official_name_en,
                "name_ta": s.name_ta,
                "category": s.category,
                "benefit_en": s.financial_benefit_desc_en,
                "benefit_ta": s.financial_benefit_desc_ta,
                "rules": [r.description_en for r in s.eligibility_rules],
                "documents": [d.document_name_en for d in s.documents],
                "url": s.official_application_url or s.source_url,
                "verified": s.last_verified_date
            }
            for s in knowledge["schemes"]
        ],
        "services": [
            {
                "title_en": s.title_en,
                "title_ta": s.title_ta,
                "purpose_en": s.purpose_en,
                "purpose_ta": s.purpose_ta,
                "online_available": s.is_online_available,
                "portal": s.online_portal_url,
                "steps": s.online_steps_json,
                "mandatory_documents": s.mandatory_documents_json,
                "conditional_documents": s.conditional_documents_json,
                "fee_inr": s.official_fee_inr,
                "processing_time_days": s.processing_time_days,
                "physical_application": s.physical_application_en,
                "helpline": s.helpline_numbers
            }
            for s in knowledge["services"]
        ],
        "departments": [
            {
                "name_en": d.name_en,
                "name_ta": d.name_ta,
                "taluk": d.taluk,
                "address": d.address_en,
                "phone": d.phone_number,
                "hours": d.office_hours,
                "services": d.services_offered_json
            }
            for d in knowledge["departments"]
        ],
        "alerts": [
            {"title": a.title_en, "authority": a.issuing_authority_en, "contacts": a.emergency_contact_numbers_json}
            for a in knowledge["alerts"]
        ],
        "emergency_contacts": [
            {"service": c.service_name_en, "phone": c.phone_number, "toll_free": c.toll_free}
            for c in knowledge["contacts"]
        ]
    }
    
    is_ngp = "nagapattinam" in district.lower()
    dist_name_en = "Nagapattinam" if is_ngp else "Ramanathapuram"
    dist_name_ta = "நாகப்பட்டினம்" if is_ngp else "ராமநாதபுரம்"
    dist_taluks_en = "Nagapattinam, Kilvelur, Thirukuvalai, Vedaranyam" if is_ngp else "Ramanathapuram, Rameswaram, Paramakudi, Mudukulathur, Kamuthi, Kadaladi, Thiruvadanai, Kilakarai, RS Mangalam"

    system_instruction = (
        f"You are the AI {dist_name_en} Citizen Assistant, a trustworthy, official bilingual assistant for "
        f"residents of {dist_name_en} district, Tamil Nadu. "
        "Strict Guidelines:\n"
        "1. GROUNDING: Answer ONLY based on the provided verified government context. NEVER invent scheme names, benefits, criteria, or contact numbers.\n"
        f"2. LANGUAGE: Respond strictly in {'Tamil (தமிழ்)' if target_lang == 'ta' else 'English'}. Use simple everyday Tamil without overly archaic or Sanskritized vocabulary.\n"
        "3. CITATIONS: Always mention official portal URLs and verification dates from the provided data.\n"
        "4. PRACTICAL STEPS: Provide concrete next steps (e.g. required documents, e-Sevai visit).\n"
        "5. DISCLAIMER: Remind the citizen that final approval lies with the respective government department.\n"
        f"6. CERTIFICATE & SERVICE GUIDES: When explaining government certificates (like Community, Income, Nativity), structure the response clearly covering: Purpose, Online availability, Official portal, Step-by-step instructions, Mandatory & conditional documents with file formats, Official fees (₹60) and processing days (15 days), Physical e-Sevai option, Nearest {dist_name_en} centres ({dist_taluks_en}), Helplines (1800-425-1333, 1100), and Immediate next action.\n"
    )
    
    user_prompt = (
        f"VERIFIED GOVERNMENT CONTEXT:\n{json.dumps(grounded_context, ensure_ascii=False)}\n\n"
        f"CITIZEN QUESTION:\n{query}"
    )

    text, _provider_used = await generate_grounded_reply(
        system_instruction=system_instruction,
        user_prompt=user_prompt,
    )
    if text:
        return text
    return None

async def process_citizen_query(
    db: Session,
    query: str,
    session_id: str,
    language_mode: str = "match_input",
    interface_lang: str = "ta",
    profile: Optional[UserProfile] = None,
    district: str = "Ramanathapuram"
) -> ChatMessageResponse:
    """
    Main conversational pipeline for AI Citizen Assistant (Ramanathapuram & Nagapattinam):
    1. Language detection
    2. Grounded database search with district isolation
    3. Eligibility evaluation
    4. Gemini LLM response (if key provided) OR Rule-based RAG response
    5. Return citations, slugs, and suggestions
    """
    detected_lang = detect_language(query)
    target_lang = determine_target_language(detected_lang, language_mode, interface_lang)
    
    knowledge = search_grounded_knowledge(db, query, district=district)
    
    # Try LLM if configured
    llm_content = await ask_gemini_rag(query, knowledge, target_lang, profile, district=district)
    
    # Default / Fallback to Rule-based RAG
    rule_content, citations, suggestions, matched_slugs = format_rule_based_response(
        query, knowledge, target_lang, profile, district=district
    )
    
    final_content = llm_content if llm_content else rule_content
    
    # Prepare clean, natural text for speech synthesis without URLs or markdown
    speech_text = clean_text_for_speech(final_content)
    # Truncate to first 3 sentences for snappy mobile speech response
    speech_sentences = re.split(r'(?<=[.!?।])\s+', speech_text)
    short_speech = " ".join(speech_sentences[:3]) if len(speech_sentences) > 0 else speech_text[:250]
    
    return ChatMessageResponse(
        session_id=session_id,
        role="assistant",
        content=final_content,
        language_detected=detected_lang,
        response_language=target_lang,
        sources=citations,
        suggested_questions=suggestions,
        speech_text=short_speech,
        matched_scheme_slugs=matched_slugs
    )
