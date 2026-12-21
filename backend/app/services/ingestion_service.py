import json
import csv
import io
import os
from typing import Dict, Any, List, Optional
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.scheme import Scheme, SchemeEligibilityRule, SchemeDocument, SchemeStep
from app.models.department import Department
from app.models.service import GovernmentService
from app.models.grievance import GrievanceRoute
from app.models.disaster import DisasterAlert, EmergencyContact
from app.models.audit import DataImportLog, AuditLog
from app.schemas.admin import DataCoverageReport, CategoryCoverageMetric, DepartmentCoverageMetric

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data")

def seed_verified_data(db: Session) -> Dict[str, int]:
    """Auto-seeds verified data if tables are empty or fresh."""
    counts = {"departments": 0, "services": 0, "grievances": 0, "alerts": 0, "contacts": 0, "schemes": 0}
    
    # 1. Departments
    dept_file = os.path.join(DATA_DIR, "verified_departments.json")
    if os.path.exists(dept_file):
        with open(dept_file, "r", encoding="utf-8") as f:
            dept_data = json.load(f)
            for d in dept_data:
                existing = db.query(Department).filter(Department.id == d["id"]).first()
                if not existing:
                    dept = Department(**d)
                    db.add(dept)
                    counts["departments"] += 1
            db.commit()
            
    # 2. Services
    srv_file = os.path.join(DATA_DIR, "verified_services.json")
    if os.path.exists(srv_file):
        with open(srv_file, "r", encoding="utf-8") as f:
            srv_data = json.load(f)
            for s in srv_data:
                existing = db.query(GovernmentService).filter(GovernmentService.id == s["id"]).first()
                if not existing:
                    srv = GovernmentService(**s)
                    db.add(srv)
                    counts["services"] += 1
            db.commit()
            
    # 3. Grievances
    grv_file = os.path.join(DATA_DIR, "verified_grievance_routes.json")
    if os.path.exists(grv_file):
        with open(grv_file, "r", encoding="utf-8") as f:
            grv_data = json.load(f)
            grv_cols = {c.name for c in GrievanceRoute.__table__.columns}
            for g in grv_data:
                existing = db.query(GrievanceRoute).filter(GrievanceRoute.id == g["id"]).first()
                if not existing:
                    g_copy = dict(g)
                    if "channel_name_en" not in g_copy and "name_en" in g_copy:
                        g_copy["channel_name_en"] = g_copy["name_en"]
                    if "channel_name_ta" not in g_copy and "name_ta" in g_copy:
                        g_copy["channel_name_ta"] = g_copy["name_ta"]
                    if "authority_name_en" not in g_copy:
                        g_copy["authority_name_en"] = "District Collector, Nagapattinam"
                    if "authority_name_ta" not in g_copy:
                        g_copy["authority_name_ta"] = "மாவட்ட ஆட்சித் தலைவர், நாகப்பட்டினம்"
                    filtered_g = {k: v for k, v in g_copy.items() if k in grv_cols}
                    grv = GrievanceRoute(**filtered_g)
                    db.add(grv)
                    counts["grievances"] += 1
            db.commit()
            
    # 4. Disaster Alerts
    alt_file = os.path.join(DATA_DIR, "verified_disaster_alerts.json")
    if os.path.exists(alt_file):
        with open(alt_file, "r", encoding="utf-8") as f:
            alt_data = json.load(f)
            alt_cols = {c.name for c in DisasterAlert.__table__.columns}
            for a in alt_data:
                existing = db.query(DisasterAlert).filter(DisasterAlert.id == a["id"]).first()
                if not existing:
                    filtered_a = {k: v for k, v in a.items() if k in alt_cols}
                    alt = DisasterAlert(**filtered_a)
                    db.add(alt)
                    counts["alerts"] += 1
            db.commit()
            
    # 5. Emergency Contacts
    cnt_file = os.path.join(DATA_DIR, "verified_emergency_contacts.json")
    if os.path.exists(cnt_file):
        with open(cnt_file, "r", encoding="utf-8") as f:
            cnt_data = json.load(f)
            for c in cnt_data:
                existing = db.query(EmergencyContact).filter(EmergencyContact.id == c["id"]).first()
                if not existing:
                    cnt = EmergencyContact(**c)
                    db.add(cnt)
                    counts["contacts"] += 1
            db.commit()
            
    # 6. Schemes
    scheme_file = os.path.join(DATA_DIR, "verified_schemes.json")
    if os.path.exists(scheme_file):
        with open(scheme_file, "r", encoding="utf-8") as f:
            schemes_data = json.load(f)
            scheme_cols = {c.name for c in Scheme.__table__.columns}
            for s in schemes_data:
                existing = db.query(Scheme).filter(Scheme.id == s["id"]).first()
                if not existing:
                    s_copy = dict(s)
                    rules_data = s_copy.pop("eligibility_rules", [])
                    docs_data = s_copy.pop("documents", []) or s_copy.pop("required_documents", [])
                    steps_data = s_copy.pop("steps", []) or s_copy.pop("application_steps", [])
                    filtered_s = {k: v for k, v in s_copy.items() if k in scheme_cols}
                    scheme = Scheme(**filtered_s)
                    db.add(scheme)
                    db.flush()
                    
                    for r in rules_data:
                        r_cols = {c.name for c in SchemeEligibilityRule.__table__.columns}
                        rule = SchemeEligibilityRule(scheme_id=scheme.id, **{k: v for k, v in r.items() if k in r_cols})
                        db.add(rule)
                    for d in docs_data:
                        d_cols = {c.name for c in SchemeDocument.__table__.columns}
                        d_copy = dict(d)
                        if "document_name_en" not in d_copy and "name_en" in d_copy:
                            d_copy["document_name_en"] = d_copy["name_en"]
                        if "document_name_ta" not in d_copy and "name_ta" in d_copy:
                            d_copy["document_name_ta"] = d_copy["name_ta"]
                        doc = SchemeDocument(scheme_id=scheme.id, **{k: v for k, v in d_copy.items() if k in d_cols})
                        db.add(doc)
                    for st in steps_data:
                        st_cols = {c.name for c in SchemeStep.__table__.columns}
                        st_copy = dict(st)
                        if "description_en" not in st_copy:
                            st_copy["description_en"] = st_copy.get("desc_en") or st_copy.get("title_en") or "Follow official instructions"
                        if "description_ta" not in st_copy:
                            st_copy["description_ta"] = st_copy.get("desc_ta") or st_copy.get("title_ta") or st_copy["description_en"]
                        step = SchemeStep(scheme_id=scheme.id, **{k: v for k, v in st_copy.items() if k in st_cols})
                        db.add(step)
                        
                    counts["schemes"] += 1
            db.commit()
            
    return counts

def ingest_schemes_json(db: Session, json_content: str, user_id: Optional[int] = None) -> Dict[str, Any]:
    try:
        data = json.loads(json_content)
        if isinstance(data, dict):
            data = [data]
    except Exception as e:
        return {"error": f"Invalid JSON format: {str(e)}", "processed": 0, "added": 0, "updated": 0, "failed": 1}
        
    processed = 0
    added = 0
    updated = 0
    failed = 0
    errors = []
    
    for item in data:
        processed += 1
        scheme_id = item.get("id")
        if not scheme_id or not item.get("official_name_en") or not item.get("name_ta"):
            failed += 1
            errors.append(f"Record {processed}: Missing mandatory fields (id, official_name_en, name_ta)")
            continue
            
        try:
            rules_data = item.pop("eligibility_rules", [])
            docs_data = item.pop("documents", [])
            steps_data = item.pop("steps", [])
            
            existing = db.query(Scheme).filter(Scheme.id == scheme_id).first()
            if existing:
                for k, v in item.items():
                    setattr(existing, k, v)
                existing.updated_at = datetime.utcnow()
                updated += 1
            else:
                new_scheme = Scheme(**item)
                db.add(new_scheme)
                db.flush()
                
                for r in rules_data:
                    db.add(SchemeEligibilityRule(scheme_id=new_scheme.id, **r))
                for d in docs_data:
                    db.add(SchemeDocument(scheme_id=new_scheme.id, **d))
                for st in steps_data:
                    db.add(SchemeStep(scheme_id=new_scheme.id, **st))
                added += 1
        except Exception as e:
            failed += 1
            errors.append(f"Record {scheme_id}: {str(e)}")
            
    db.commit()
    
    # Audit log
    import_log = DataImportLog(
        file_name="admin_import.json",
        file_format="json",
        records_processed=processed,
        records_added=added,
        records_updated=updated,
        records_failed=failed,
        error_details_json=json.dumps(errors[:10]),
        imported_by=user_id
    )
    db.add(import_log)
    db.commit()
    
    return {
        "file_name": "admin_import.json",
        "file_format": "json",
        "records_processed": processed,
        "records_added": added,
        "records_updated": updated,
        "records_failed": failed,
        "errors": errors,
        "message": f"Successfully processed {processed} records. Added: {added}, Updated: {updated}, Failed: {failed}."
    }

def ingest_schemes_csv(db: Session, csv_content: str, user_id: Optional[int] = None) -> Dict[str, Any]:
    f = io.StringIO(csv_content)
    reader = csv.DictReader(f)
    
    processed = 0
    added = 0
    updated = 0
    failed = 0
    errors = []
    
    for row in reader:
        processed += 1
        scheme_id = row.get("id")
        if not scheme_id or not row.get("official_name_en") or not row.get("name_ta"):
            failed += 1
            errors.append(f"Row {processed}: Missing id or official names")
            continue
            
        try:
            # Parse financial amount
            amt = None
            if row.get("financial_benefit_amount"):
                try:
                    amt = float(row["financial_benefit_amount"])
                except Exception:
                    pass
                    
            is_active = str(row.get("is_active", "true")).lower() in ["true", "1", "yes"]
            
            existing = db.query(Scheme).filter(Scheme.id == scheme_id).first()
            if existing:
                existing.official_name_en = row.get("official_name_en", existing.official_name_en)
                existing.name_ta = row.get("name_ta", existing.name_ta)
                existing.category = row.get("category", existing.category)
                existing.financial_benefit_amount = amt
                existing.is_active = is_active
                existing.source_url = row.get("source_url", existing.source_url)
                existing.last_verified_date = row.get("last_verified_date", existing.last_verified_date)
                existing.updated_at = datetime.utcnow()
                updated += 1
            else:
                new_scheme = Scheme(
                    id=scheme_id,
                    slug=row.get("slug") or scheme_id.lower(),
                    official_name_en=row["official_name_en"],
                    name_ta=row["name_ta"],
                    short_description_en=row.get("short_description_en") or row["official_name_en"],
                    short_description_ta=row.get("short_description_ta") or row["name_ta"],
                    category=row.get("category", "social_welfare"),
                    subcategory=row.get("subcategory"),
                    department_id=row.get("department_id"),
                    government_level=row.get("government_level", "state"),
                    target_beneficiaries=row.get("target_beneficiaries"),
                    geographic_scope=row.get("geographic_scope", "Tamil Nadu"),
                    financial_benefit_amount=amt,
                    benefit_frequency=row.get("benefit_frequency"),
                    financial_benefit_desc_en=row.get("financial_benefit_desc_en"),
                    financial_benefit_desc_ta=row.get("financial_benefit_desc_ta"),
                    application_method=row.get("application_method", "online"),
                    official_application_url=row.get("official_application_url"),
                    official_portal_url=row.get("official_portal_url"),
                    application_fees=row.get("application_fees", "Free"),
                    source_name=row.get("source_name", "Official Portal"),
                    source_url=row.get("source_url", "https://ramanathapuram.nic.in/"),
                    last_verified_date=row.get("last_verified_date", "2026-10-22"),
                    verification_status=row.get("verification_status", "verified"),
                    is_active=is_active
                )
                db.add(new_scheme)
                added += 1
        except Exception as e:
            failed += 1
            errors.append(f"Row {processed} ({scheme_id}): {str(e)}")
            
    db.commit()
    
    import_log = DataImportLog(
        file_name="admin_import.csv",
        file_format="csv",
        records_processed=processed,
        records_added=added,
        records_updated=updated,
        records_failed=failed,
        error_details_json=json.dumps(errors[:10]),
        imported_by=user_id
    )
    db.add(import_log)
    db.commit()
    
    return {
        "file_name": "admin_import.csv",
        "file_format": "csv",
        "records_processed": processed,
        "records_added": added,
        "records_updated": updated,
        "records_failed": failed,
        "errors": errors,
        "message": f"Successfully imported CSV with {processed} rows. Added: {added}, Updated: {updated}, Failed: {failed}."
    }

def generate_data_coverage_report(db: Session) -> DataCoverageReport:
    total_schemes = db.query(Scheme).count()
    verified_schemes = db.query(Scheme).filter(Scheme.verification_status == "verified").count()
    pending_review = db.query(Scheme).filter(Scheme.verification_status == "pending_review").count()
    stale_schemes = db.query(Scheme).filter(Scheme.verification_status == "stale").count()
    active_schemes = db.query(Scheme).filter(Scheme.is_active == True).count()
    
    # Categories breakdown
    categories_raw = db.query(Scheme.category).distinct().all()
    categories_metrics = []
    for (cat,) in categories_raw:
        c_total = db.query(Scheme).filter(Scheme.category == cat).count()
        c_ver = db.query(Scheme).filter(Scheme.category == cat, Scheme.verification_status == "verified").count()
        c_act = db.query(Scheme).filter(Scheme.category == cat, Scheme.is_active == True).count()
        categories_metrics.append(CategoryCoverageMetric(
            category=cat,
            total_schemes=c_total,
            verified_count=c_ver,
            active_count=c_act
        ))
        
    # Department breakdown
    depts = db.query(Department).all()
    departments_metrics = []
    for d in depts:
        count = db.query(Scheme).filter(Scheme.department_id == d.id).count()
        if count > 0:
            departments_metrics.append(DepartmentCoverageMetric(
                department_name=d.name_en,
                scheme_count=count
            ))
            
    total_depts = db.query(Department).count()
    total_srv = db.query(GovernmentService).count()
    total_grv = db.query(GrievanceRoute).count()
    active_alerts = db.query(DisasterAlert).filter(DisasterAlert.is_active == True).count()
    total_contacts = db.query(EmergencyContact).count()
    
    sources_accessed = [
        "https://ramanathapuram.nic.in/ (District Administration & All 9 Taluks)",
        "https://ramanathapuram.nic.in/help-line/ (Official Grievance & Emergency Directory)",
        "https://ramanathapuram.nic.in/disaster-management/ (DEOC 1077 & Monsoon Guidelines)",
        "https://www.fisheries.tn.gov.in/ (Fishing Ban & Lean Period Relief Schemes)",
        "https://www.tnagrisnet.tn.gov.in/ (Agriculture, PMKSY Micro Irrigation, Subsidies)",
        "https://pmkisan.gov.in/ (PM-KISAN Samman Nidhi Guidelines & e-KYC)",
        "https://pmfby.gov.in/ (Pradhan Mantri Fasal Bima Yojana Crop Insurance)",
        "https://www.tnesevai.tn.gov.in/ (e-Sevai Certificates, Community, Income, Nativity)",
        "https://cmhelpline.tnega.org/ (Mudhalvarin Mugavari / CM Helpline 1100)",
        "https://kmut.tn.gov.in/ & tnega.tn.gov.in (Kalaignar Magalir Urimai Thogai)",
        "https://www.pudhumaipenn.tn.gov.in/ (Higher Education Assurance for Girls)",
        "https://tamilpudhalvan.tn.gov.in/ (Higher Education Assistance for Boys)",
        "https://www.cmchistn.com/ (Chief Minister's Comprehensive Health Insurance Scheme)",
        "https://msmeonline.tn.gov.in/uyegp/ (Unemployed Youth Employment Generation Programme)"
    ]
    
    inaccessible_notes = [
        "Direct real-time CAPTCHA-protected citizen grievance status lookups require citizen OTP/credentials and cannot be automated without individual citizen session tokens.",
        "Live individual bank DBT crediting APIs are restricted to authorized financial intermediaries; only official portal verification links and SMS receipts are accessible.",
        "Certain historical archived schemes older than 5 years have been superseded by unified umbrella schemes (e.g. Pudhumai Penn, Tamil Pudhalvan, KMUT)."
    ]
    
    return DataCoverageReport(
        total_schemes=total_schemes,
        verified_schemes=verified_schemes,
        pending_review_schemes=pending_review,
        stale_schemes=stale_schemes,
        active_schemes=active_schemes,
        categories=categories_metrics,
        departments=departments_metrics,
        total_departments=total_depts,
        total_services=total_srv,
        total_grievance_routes=total_grv,
        active_disaster_alerts=active_alerts,
        total_emergency_contacts=total_contacts,
        sources_accessed=sources_accessed,
        inaccessible_sources_notes=inaccessible_notes,
        report_generated_at=datetime.utcnow().isoformat()
    )
