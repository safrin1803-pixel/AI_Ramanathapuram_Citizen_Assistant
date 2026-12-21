import re
import json
import httpx
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.config import settings
from app.models.scheme import Scheme
from app.models.service import GovernmentService
from app.models.department import Department
from app.models.grievance import GrievanceRoute
from app.models.disaster import DisasterAlert, EmergencyContact
from app.schemas.chat import SourceCitation, ChatResponse
from app.services.speech_service import detect_language, resolve_target_response_language

SYSTEM_PROMPT = """You are the official AI Citizen Assistant for Ramanathapuram District, Tamil Nadu (தமிழ்-முதல் ராமநாதபுரம் குடிமக்கள் உதவியாளர்).
Your role is to assist citizens with government schemes, e-Sevai certificates, agriculture support, fisheries welfare, grievances, and emergency contacts.

RULES:
1. Ground your answers strictly in the verified context provided below.
2. If Tamil is requested, respond in natural, polite, respectful Tamil (நண்பரே / வணக்கத்திற்குரிய குடிமக்களே).
3. If English is requested, respond in clear, formal English.
4. Always cite the official scheme name, benefits, required documents, and official portal link.
5. NEVER fabricate or guess scheme dates, subsidy amounts, phone numbers, or application procedures not in the context.
6. Clearly mention that final approval is subject to field verification by the relevant government department."""

def search_knowledge_base(db: Session, query: str) -> Dict[str, Any]:
    """Retrieves relevant schemes, services, grievance routes, departments, and alerts."""
    q = query.lower().strip()
    words = re.findall(r'[\w\u0b80-\u0bff]+', q)
    
    # Check schemes
    schemes = db.query(Scheme).filter(Scheme.is_active == True).all()
    scored_schemes = []
    for s in schemes:
        score = 0
        searchable_text = f"{s.official_name_en} {s.name_ta} {s.category} {s.subcategory or ''} {s.short_description_en} {s.short_description_ta} {s.target_beneficiaries or ''}".lower()
        for w in words:
            if len(w) > 2 and w in searchable_text:
                score += 2
        # Special keywords
        if any(k in q for k in ["farmer", "agriculture", "விவசாய", "பயிர்", "நெல்", "மிளகாய்", "kisan"]) and s.category == "agriculture":
            score += 5
        if any(k in q for k in ["fish", "marine", "மீனவ", "படக", "கடல்", "தடைக்கால"]) and s.category == "fisheries":
            score += 5
        if any(k in q for k in ["pension", "old age", "முதியோர்", "ஓய்வூதிய", "விதவை"]) and s.category == "pensions":
            score += 5
        if any(k in q for k in ["women", "magalir", "பெண்", "மகளிர்", "உரிமை"]) and s.category == "women_child":
            score += 5
        if any(k in q for k in ["student", "college", "school", "scholarship", "மாணவ", "பள்ளி", "கல்லூரி", "கல்வி"]) and s.category == "education":
            score += 5
            
        if score > 0:
            scored_schemes.append((score, s))
            
    scored_schemes.sort(key=lambda x: x[0], reverse=True)
    matched_schemes = [item[1] for item in scored_schemes[:4]]
    
    # Check services (e-Sevai certificates)
    services = db.query(GovernmentService).all()
    matched_services = []
    for srv in services:
        stext = f"{srv.title_en} {srv.title_ta} {srv.description_en} {srv.description_ta}".lower()
        if any(w in stext for w in words if len(w) > 2) or any(k in q for k in ["certificate", "சான்றிதழ்", "சாதி", "வருமான", "இருப்பிட", "வாரிசு", "esevai", "இ-சேவை"]):
            matched_services.append(srv)
            
    # Check grievance routes
    grievances = db.query(GrievanceRoute).all()
    matched_grievances = []
    if any(k in q for k in ["grievance", "complaint", "மனு", "புகார்", "குறைதீர்க்கும்", "1100", "helpline", "cm cell"]):
        matched_grievances = grievances[:2]
        
    # Check disaster alerts
    disaster_alerts = db.query(DisasterAlert).filter(DisasterAlert.is_active == True).all()
    matched_alerts = []
    if any(k in q for k in ["cyclone", "rain", "monsoon", "disaster", "emergency", "மழை", "புயல்", "பேரிடர்", "அவசர", "1077"]):
        matched_alerts = disaster_alerts
        
    # Check departments & offices
    departments = db.query(Department).all()
    matched_depts = []
    for d in departments:
        dtext = f"{d.name_en} {d.name_ta} {d.taluk} {d.category}".lower()
        if any(w in dtext for w in words if len(w) > 3):
            matched_depts.append(d)
            
    return {
        "schemes": matched_schemes,
        "services": matched_services[:3],
        "grievances": matched_grievances,
        "alerts": matched_alerts,
        "departments": matched_depts[:2]
    }

async def generate_rag_answer(
    db: Session,
    question: str,
    preferred_response_lang: Optional[str] = None,
    interface_lang: str = "ta"
) -> Dict[str, Any]:
    detected_lang = detect_language(question)
    target_lang = resolve_target_response_language(
        question,
        response_preference=preferred_response_lang or "match_input",
        interface_language=interface_lang
    )
    
    kb = search_knowledge_base(db, question)
    schemes = kb["schemes"]
    services = kb["services"]
    grievances = kb["grievances"]
    alerts = kb["alerts"]
    depts = kb["departments"]
    
    sources: List[SourceCitation] = []
    for s in schemes:
        sources.append(SourceCitation(
            scheme_id=s.id,
            title_en=s.official_name_en,
            title_ta=s.name_ta,
            source_url=s.source_url,
            official_portal_url=s.official_application_url,
            last_verified_date=s.last_verified_date,
            confidence="verified"
        ))
        
    for srv in services:
        sources.append(SourceCitation(
            scheme_id=srv.id,
            title_en=srv.title_en,
            title_ta=srv.title_ta,
            source_url=srv.online_portal_url or "https://www.tnesevai.tn.gov.in/",
            official_portal_url=srv.online_portal_url,
            last_verified_date="2026-10-22",
            confidence="verified"
        ))
        
    for grv in grievances:
        sources.append(SourceCitation(
            scheme_id=grv.id,
            title_en=grv.channel_name_en,
            title_ta=grv.channel_name_ta,
            source_url=grv.portal_url or "https://cmhelpline.tnega.org/",
            official_portal_url=grv.portal_url,
            last_verified_date="2026-10-22",
            confidence="verified"
        ))
        
    # Context building
    context_parts = []
    if schemes:
        context_parts.append("### VERIFIED SCHEMES:")
        for s in schemes:
            docs_str = ", ".join([d.document_name_en for d in s.documents]) if s.documents else "Aadhaar, Ration Card"
            steps_str = "; ".join([f"{st.step_number}. {st.title_en}" for st in s.steps]) if s.steps else "Apply online / e-Sevai"
            context_parts.append(
                f"- ID: {s.id}\n  Name (EN): {s.official_name_en}\n  Name (TA): {s.name_ta}\n"
                f"  Benefits: {s.financial_benefit_desc_en or s.financial_benefit_amount} / {s.financial_benefit_desc_ta}\n"
                f"  Required Documents: {docs_str}\n  Steps: {steps_str}\n  Portal: {s.official_application_url}\n  Verified: {s.last_verified_date}"
            )
            
    if services:
        context_parts.append("### OFFICIAL SERVICES / E-SEVAI:")
        for srv in services:
            context_parts.append(
                f"- Service: {srv.title_en} ({srv.title_ta})\n  Fee: ₹{srv.official_fee_inr}, Time: {srv.processing_time_days} days\n"
                f"  Documents: {srv.required_documents_json}\n  Portal: {srv.online_portal_url}"
            )
            
    if grievances:
        context_parts.append("### GRIEVANCE CHANNELS:")
        for grv in grievances:
            context_parts.append(
                f"- Channel: {grv.channel_name_en} ({grv.channel_name_ta})\n  Helpline: {grv.toll_free_number}\n  Portal: {grv.portal_url}\n  Schedule: {grv.operational_schedule}"
            )
            
    if alerts:
        context_parts.append("### ACTIVE DISASTER / EMERGENCY ALERTS:")
        for alt in alerts:
            context_parts.append(
                f"- Alert: {alt.title_en} ({alt.title_ta})\n  Severity: {alt.severity}\n  Contacts: {alt.emergency_contact_numbers_json}\n  Instructions: {alt.instructions_en}"
            )
            
    context_text = "\n\n".join(context_parts)
    
    # Check if Gemini API is available
    llm_reply = None
    if settings.GEMINI_API_KEY and len(settings.GEMINI_API_KEY.strip()) > 10:
        try:
            gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.DEFAULT_LLM_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
            prompt = (
                f"{SYSTEM_PROMPT}\n\n"
                f"KNOWLEDGE BASE CONTEXT:\n{context_text}\n\n"
                f"USER QUESTION: {question}\n"
                f"TARGET RESPONSE LANGUAGE: {'Tamil' if target_lang == 'ta' else 'English'}\n\n"
                f"Please formulate a grounded, helpful citizen response citing specific details, required documents, and next steps."
            )
            payload = {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.2, "maxOutputTokens": 1024}
            }
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(gemini_url, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    candidates = data.get("candidates", [])
                    if candidates and "content" in candidates[0]:
                        parts = candidates[0]["content"].get("parts", [])
                        if parts:
                            llm_reply = parts[0].get("text")
        except Exception:
            llm_reply = None
            
    # If Gemini is not configured or failed, use our smart Local Rule-Based RAG Synthesizer
    if not llm_reply:
        llm_reply = build_local_rag_response(
            question=question,
            target_lang=target_lang,
            schemes=schemes,
            services=services,
            grievances=grievances,
            alerts=alerts,
            depts=depts
        )
        
    # Suggested follow-up questions
    suggested_questions = generate_follow_up_questions(question, target_lang, schemes, services)
    
    return {
        "reply": llm_reply,
        "language_detected": detected_lang,
        "response_language_used": target_lang,
        "sources": sources,
        "suggested_questions": suggested_questions,
        "speech_text": clean_for_speech(llm_reply)
    }

def build_local_rag_response(
    question: str,
    target_lang: str,
    schemes: List[Scheme],
    services: List[GovernmentService],
    grievances: List[GrievanceRoute],
    alerts: List[DisasterAlert],
    depts: List[Department]
) -> str:
    """Intelligent offline RAG response generator that structures verified data clearly."""
    is_ta = target_lang == "ta"
    
    if alerts and any(k in question.lower() for k in ["cyclone", "rain", "weather", "alert", "மழை", "புயல்", "எச்சரிக்கை", "1077"]):
        alt = alerts[0]
        if is_ta:
            return (
                f"📢 **{alt.title_ta}**\n\n"
                f"{alt.description_ta}\n\n"
                f"🛡️ **முக்கிய அறிவுரைகள்:**\n{alt.instructions_ta}\n\n"
                f"📞 **அவசர கட்டுப்பாட்டு எண்கள்:** ராமநாதபுரம் மாவட்ட பேரிடர் மையம் (DEOC) கட்டணமில்லா எண்: **1077**, தொலைபேசி: **04567-230060** (24 மணி நேரமும் செயல்படும்).\n"
                f"🌐 அதிகாரப்பூர்வ தளம்: {alt.source_url}"
            )
        else:
            return (
                f"📢 **{alt.title_en}**\n\n"
                f"{alt.description_en}\n\n"
                f"🛡️ **Safety Instructions:**\n{alt.instructions_en}\n\n"
                f"📞 **Emergency Helplines:** Ramanathapuram District Emergency Operation Centre (DEOC) Toll-Free: **1077**, Landline: **04567-230060** (24x7).\n"
                f"🌐 Official Portal: {alt.source_url}"
            )
            
    if grievances and any(k in question.lower() for k in ["grievance", "complaint", "மனு", "புகார்", "1100"]):
        grv = grievances[0]
        if is_ta:
            return (
                f"🏛️ **{grv.channel_name_ta}**\n\n"
                f"{grv.description_ta}\n\n"
                f"📝 **மனு அளிக்கும் முறை:**\n{grv.how_to_submit_ta}\n\n"
                f"📞 **கட்டணமில்லா உதவி எண்:** **{grv.toll_free_number}** (24 மணி நேரமும் இயங்கும்).\n"
                f"🌐 இணையதளம்: [{grv.portal_url}]({grv.portal_url})\n\n"
                f"💡 **குறிப்பு:** ராமநாதபுரம் மாவட்ட ஆட்சியர் அலுவலகத்தில் ஒவ்வொரு திங்கட்கிழமையும் காலை 10:00 மணிக்கு மக்கள் குறைதீர்க்கும் நாள் கூட்டம் நடைபெறுகிறது."
            )
        else:
            return (
                f"🏛️ **{grv.channel_name_en}**\n\n"
                f"{grv.description_en}\n\n"
                f"📝 **How to Submit:**\n{grv.how_to_submit_en}\n\n"
                f"📞 **Toll-Free Helpline:** **{grv.toll_free_number}** (24x7).\n"
                f"🌐 Official Portal: [{grv.portal_url}]({grv.portal_url})\n\n"
                f"💡 **Note:** Ramanathapuram District Collector conducts the Public Grievance Redressal Day every Monday at 10:00 AM."
            )
            
    if services and any(k in question.lower() for k in ["certificate", "சான்றிதழ்", "சாதி", "வருமான", "இருப்பிட", "வாரிசு", "முதல் பட்டதாரி"]):
        srv = services[0]
        if is_ta:
            return (
                f"📜 **{srv.title_ta} ({srv.title_en})**\n\n"
                f"{srv.description_ta}\n\n"
                f"📌 **தேவையான ஆவணங்கள்:**\n{srv.required_documents_json}\n\n"
                f"⏱️ **வழங்கப்படும் கால அளவு:** {srv.processing_time_days} நாட்கள்\n"
                f"💳 **அரசு / இ-சேவை கட்டணம்:** ₹{srv.official_fee_inr}\n"
                f"🏛️ **விண்ணப்பிக்கும் இடம்:** அருகிலுள்ள இ-சேவை மையம் அல்லது தாலுகா அலுவலகம்.\n"
                f"🌐 இணையதளம்: [{srv.online_portal_url}]({srv.online_portal_url})"
            )
        else:
            return (
                f"📜 **{srv.title_en} ({srv.title_ta})**\n\n"
                f"{srv.description_en}\n\n"
                f"📌 **Required Documents:**\n{srv.required_documents_json}\n\n"
                f"⏱️ **Processing Time:** {srv.processing_time_days} days\n"
                f"💳 **Official Fee:** ₹{srv.official_fee_inr}\n"
                f"🏛️ **Where to Apply:** Nearest e-Sevai Centre or Taluk Tahsildar Office.\n"
                f"🌐 Official Portal: [{srv.online_portal_url}]({srv.online_portal_url})"
            )
            
    if schemes:
        primary = schemes[0]
        docs_list = "\n".join([f"  • {d.document_name_ta if is_ta else d.document_name_en}" for d in primary.documents]) if primary.documents else ("  • குடும்ப அட்டை மற்றும் ஆதார்" if is_ta else "  • Ration Card & Aadhaar")
        steps_list = "\n".join([f"  {st.step_number}. {st.title_ta if is_ta else st.title_en}" for st in primary.steps]) if primary.steps else ("  1. அதிகாரப்பூர்வ தளத்தில் பதிவு செய்யவும்" if is_ta else "  1. Register on official portal")
        
        if is_ta:
            response = (
                f"✅ **{primary.name_ta}** ({primary.official_name_en})\n\n"
                f"{primary.short_description_ta}\n\n"
                f"💰 **பயன்கள் மற்றும் உதவி:**\n{primary.financial_benefit_desc_ta or 'அரசு விதிகளின்படி நிதியுதவி/மானிய உதவி'}\n\n"
                f"📋 **தேவையான முக்கிய ஆவணங்கள்:**\n{docs_list}\n\n"
                f"🚀 **விண்ணப்பிக்கும் வழிமுறைகள்:**\n{steps_list}\n\n"
                f"🌐 **அதிகாரப்பூர்வ இணையதளம்:** [{primary.official_application_url}]({primary.official_application_url})\n"
                f"📅 **கடைசியாக சரிபார்க்கப்பட்ட தேதி:** {primary.last_verified_date}"
            )
            if len(schemes) > 1:
                others = ", ".join([s.name_ta for s in schemes[1:]])
                response += f"\n\n🔍 **தொடர்புடைய இதர திட்டங்கள்:** {others}."
            return response
        else:
            response = (
                f"✅ **{primary.official_name_en}** ({primary.name_ta})\n\n"
                f"{primary.short_description_en}\n\n"
                f"💰 **Benefits & Assistance:**\n{primary.financial_benefit_desc_en or 'Financial / subsidy assistance as per state norms'}\n\n"
                f"📋 **Required Documents:**\n{docs_list}\n\n"
                f"🚀 **Step-by-Step Application:**\n{steps_list}\n\n"
                f"🌐 **Official Application Portal:** [{primary.official_application_url}]({primary.official_application_url})\n"
                f"📅 **Last Verified Date:** {primary.last_verified_date}"
            )
            if len(schemes) > 1:
                others = ", ".join([s.official_name_en for s in schemes[1:]])
                response += f"\n\n🔍 **Other Related Schemes:** {others}."
            return response
            
    # Default fallback when query is broad or not matched
    if is_ta:
        return (
            "வணக்கம்! ராமநாதபுரம் குடிமக்கள் உதவியாளர் தளத்தில் உங்களை வரவேற்கிறோம். "
            "வேளாண்மை (PM-KISAN, பயிர் காப்பீடு), மீன்வளத்துறை (தடைக்கால நிவாரணம், மானிய டீசல்), "
            "கல்வி உதவித்தொகை (புதுமைப் பெண், தமிழ்ப் புதல்வன்), மகளிர் உரிமைத் தொகை, முதியோர் ஓய்வூதியம், "
            "மற்றும் இ-சேவை சான்றிதழ்கள் குறித்து என்னிடம் கேட்கலாம். நீங்கள் எந்தத் தகவலை அறிய விரும்புகிறீர்கள்?"
        )
    else:
        return (
            "Welcome! I am your AI Ramanathapuram Citizen Assistant. "
            "You can ask me about agriculture schemes (PM-KISAN, Crop Insurance), fisheries welfare (Fishing Ban relief, subsidized diesel), "
            "student scholarships (Pudhumai Penn, Tamil Pudhalvan), Kalaignar Magalir Urimai Thogai, Old Age Pensions, and e-Sevai revenue certificates. "
            "How may I assist you today?"
        )

def generate_follow_up_questions(question: str, target_lang: str, schemes: List[Scheme], services: List[GovernmentService]) -> List[str]:
    is_ta = target_lang == "ta"
    if is_ta:
        if schemes and schemes[0].category == "fisheries":
            return [
                "மீன்பிடி தடைக்கால நிவாரணம் ₹8,000 எப்போது கிடைக்கும்?",
                "மானிய டீசல் பெற படகை எவ்வாறு பதிவு செய்வது?",
                "ராமேஸ்வரம் மீன்வளத்துறை அலுவலக முகவரி என்ன?"
            ]
        elif schemes and schemes[0].category == "agriculture":
            return [
                "ராமநாதபுரம் பயிர் காப்பீட்டுக்கு என்ன ஆவணங்கள் தேவை?",
                "PM-KISAN e-KYC செய்வது எப்படி?",
                "சொட்டு நீர் பாசனத்திற்கு 100% மானியம் பெறுவது எப்படி?"
            ]
        elif schemes and schemes[0].category == "education":
            return [
                "புதுமைப் பெண் திட்டத்திற்கு யார் தகுதியானவர்கள்?",
                "தமிழ்ப் புதல்வன் உதவித்தொகை எப்போது கணக்கில் வரும்?",
                "முதல் பட்டதாரி சான்றிதழ் பெற என்ன செய்ய வேண்டும்?"
            ]
        elif schemes and schemes[0].category == "women_child":
            return [
                "மகளிர் உரிமைத் தொகைக்கு தேவையான தகுதிகள் என்ன?",
                "விண்ணப்பம் நிராகரிக்கப்பட்டால் எங்கு மேல்முறையீடு செய்வது?",
                "ரேஷன் கார்டில் குடும்பத் தலைவி பெயர் மாற்றுவது எப்படி?"
            ]
        else:
            return [
                "எனக்கு என்னென்ன அரசு உதவித்தொகை கிடைக்கும்?",
                "வருமான சான்றிதழ் வாங்க என்ன ஆவணங்கள் வேண்டும்?",
                "முதலமைச்சர் உதவி மையம் 1100-ல் புகார் அளிப்பது எப்படி?"
            ]
    else:
        if schemes and schemes[0].category == "fisheries":
            return [
                "When will the ₹8,000 fishing ban relief be credited?",
                "How do I register a mechanized boat for subsidized diesel?",
                "What is the contact number for Rameswaram Fisheries office?"
            ]
        elif schemes and schemes[0].category == "agriculture":
            return [
                "What documents are needed for PMFBY Crop Insurance?",
                "How do I complete PM-KISAN biometric e-KYC?",
                "How to apply for 100% drip irrigation subsidy in Ramanathapuram?"
            ]
        elif schemes and schemes[0].category == "education":
            return [
                "Who is eligible for Pudhumai Penn ₹1,000 monthly scheme?",
                "How to apply for Tamil Pudhalvan male student scholarship?",
                "How do I apply for a First Graduate Certificate online?"
            ]
        elif schemes and schemes[0].category == "women_child":
            return [
                "What are the eligibility conditions for Magalir Urimai Thogai?",
                "Where can I file an appeal if my application was not approved?",
                "What is the annual income limit for ₹1,000 monthly scheme?"
            ]
        else:
            return [
                "Which government schemes am I eligible for?",
                "What documents are required for an Income Certificate?",
                "How can I submit a grievance to CM Helpline 1100?"
            ]

def clean_for_speech(text: str) -> str:
    """Removes markdown symbols for smooth natural text-to-speech reading."""
    clean = re.sub(r'\[([^\]]+)\]\([^\)]+\)', r'\1', text)
    clean = re.sub(r'[*_#`~]', '', clean)
    clean = re.sub(r'https?://\S+', '', clean)
    clean = re.sub(r'\n+', ' ', clean)
    return clean.strip()
