import os
import json
import csv
import io
import re
from typing import Dict, Any, List, Optional, Tuple
from sqlalchemy.orm import Session
from datetime import datetime

from app.models.scheme import Scheme, SchemeEligibilityRule, SchemeDocument, SchemeStep
from app.models.department import Department
from app.models.service import GovernmentService
from app.models.grievance import GrievanceRoute
from app.models.disaster import DisasterAlert, EmergencyContact
from app.models.audit import DataImportLog, AuditLog

def seed_verified_data_if_empty(db: Session) -> Dict[str, int]:
    """
    Called on backend startup to ensure the verified datasets from backend/data/
    are populated into the database if tables are empty.
    """
    stats = {
        "departments": 0,
        "schemes": 0,
        "services": 0,
        "grievance_routes": 0,
        "disaster_alerts": 0,
        "emergency_contacts": 0
    }
    
    data_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data")
    if not os.path.exists(data_dir):
        data_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
    
    def _filter_cols(model_cls, data: Dict[str, Any]) -> Dict[str, Any]:
        valid_cols = {c.name for c in model_cls.__table__.columns}
        return {k: v for k, v in data.items() if k in valid_cols}

    # 1. Departments
    if db.query(Department).count() == 0:
        dept_file = os.path.join(data_dir, "verified_departments.json")
        if os.path.exists(dept_file):
            with open(dept_file, "r", encoding="utf-8") as f:
                depts_data = json.load(f)
                for item in depts_data:
                    db.add(Department(**_filter_cols(Department, item)))
                db.commit()
                stats["departments"] = len(depts_data)
                
    # 2. Services
    if db.query(GovernmentService).count() == 0:
        srv_file = os.path.join(data_dir, "verified_services.json")
        if os.path.exists(srv_file):
            with open(srv_file, "r", encoding="utf-8") as f:
                srv_data = json.load(f)
                for item in srv_data:
                    db.add(GovernmentService(**_filter_cols(GovernmentService, item)))
                db.commit()
                stats["services"] = len(srv_data)

    # 3. Grievances
    if db.query(GrievanceRoute).count() == 0:
        grv_file = os.path.join(data_dir, "verified_grievance_routes.json")
        if os.path.exists(grv_file):
            with open(grv_file, "r", encoding="utf-8") as f:
                grv_data = json.load(f)
                for item in grv_data:
                    db.add(GrievanceRoute(**_filter_cols(GrievanceRoute, item)))
                db.commit()
                stats["grievance_routes"] = len(grv_data)

    # 4. Disaster Alerts
    if db.query(DisasterAlert).count() == 0:
        alt_file = os.path.join(data_dir, "verified_disaster_alerts.json")
        if os.path.exists(alt_file):
            with open(alt_file, "r", encoding="utf-8") as f:
                alt_data = json.load(f)
                for item in alt_data:
                    db.add(DisasterAlert(**_filter_cols(DisasterAlert, item)))
                db.commit()
                stats["disaster_alerts"] = len(alt_data)

    # 5. Emergency Contacts
    if db.query(EmergencyContact).count() == 0:
        ec_file = os.path.join(data_dir, "verified_emergency_contacts.json")
        if os.path.exists(ec_file):
            with open(ec_file, "r", encoding="utf-8") as f:
                ec_data = json.load(f)
                for item in ec_data:
                    db.add(EmergencyContact(**_filter_cols(EmergencyContact, item)))
                db.commit()
                stats["emergency_contacts"] = len(ec_data)

    # 6. Schemes (with Rules, Documents, Steps)
    if db.query(Scheme).count() == 0:
        scheme_file = os.path.join(data_dir, "verified_schemes.json")
        if os.path.exists(scheme_file):
            with open(scheme_file, "r", encoding="utf-8") as f:
                schemes_data = json.load(f)
                for item in schemes_data:
                    rules_data = item.pop("eligibility_rules", [])
                    docs_data = item.pop("documents", [])
                    steps_data = item.pop("steps", [])
                    
                    scheme = Scheme(**_filter_cols(Scheme, item))
                    db.add(scheme)
                    db.flush()
                    
                    for r in rules_data:
                        r["scheme_id"] = scheme.id
                        db.add(SchemeEligibilityRule(**_filter_cols(SchemeEligibilityRule, r)))
                        
                    for d in docs_data:
                        d["scheme_id"] = scheme.id
                        db.add(SchemeDocument(**_filter_cols(SchemeDocument, d)))
                        
                    for s in steps_data:
                        s["scheme_id"] = scheme.id
                        step_obj = SchemeStep(**s)
                        db.add(step_obj)
                        
                db.commit()
                stats["schemes"] = len(schemes_data)
                
    return stats

def import_schemes_from_json(db: Session, json_content: str, user_id: Optional[int] = None) -> Dict[str, Any]:
    """
    Ingest schemes from JSON payload with duplicate checking and audit logging.
    """
    records_processed = 0
    records_added = 0
    records_updated = 0
    records_failed = 0
    errors = []
    
    try:
        data = json.loads(json_content)
        if not isinstance(data, list):
            data = [data]
    except Exception as e:
        return {"success": False, "error": f"Invalid JSON format: {str(e)}"}
        
    for idx, item in enumerate(data):
        records_processed += 1
        try:
            scheme_id = item.get("id")
            slug = item.get("slug")
            if not scheme_id or not slug:
                records_failed += 1
                errors.append(f"Record {idx + 1}: Missing mandatory 'id' or 'slug'")
                continue
                
            rules_data = item.pop("eligibility_rules", [])
            docs_data = item.pop("documents", [])
            steps_data = item.pop("steps", [])
            
            # Sanitize financial_benefit_amount to float if provided as formatted string (e.g. ₹3,000)
            if "financial_benefit_amount" in item and item["financial_benefit_amount"] is not None:
                val = item["financial_benefit_amount"]
                if isinstance(val, str):
                    cleaned = re.sub(r'[^\d.]', '', val)
                    try:
                        item["financial_benefit_amount"] = float(cleaned) if cleaned else None
                    except ValueError:
                        item["financial_benefit_amount"] = None
                    if not item.get("financial_benefit_desc_en"):
                        item["financial_benefit_desc_en"] = val

            # Ensure required non-null fields have sensible defaults
            if not item.get("short_description_en"):
                item["short_description_en"] = item.get("official_name_en", "Welfare Scheme")
            if not item.get("short_description_ta"):
                item["short_description_ta"] = item.get("name_ta", item.get("official_name_en", "அரசு நலத்திட்டம்"))
            if not item.get("category"):
                item["category"] = "general"
            if not item.get("last_verified_date"):
                item["last_verified_date"] = datetime.utcnow().strftime("%Y-%m-%d")
            if not item.get("verification_status"):
                item["verification_status"] = "verified"

            existing = db.query(Scheme).filter((Scheme.id == scheme_id) | (Scheme.slug == slug)).first()
            if existing:
                # Update existing record
                for k, v in item.items():
                    if hasattr(existing, k):
                        setattr(existing, k, v)
                existing.updated_at = datetime.utcnow()
                records_updated += 1
            else:
                scheme = Scheme(**item)
                db.add(scheme)
                db.flush()
                
                for r in rules_data:
                    r["scheme_id"] = scheme.id
                    db.add(SchemeEligibilityRule(**r))
                for d in docs_data:
                    d["scheme_id"] = scheme.id
                    db.add(SchemeDocument(**d))
                for s in steps_data:
                    s["scheme_id"] = scheme.id
                    db.add(SchemeStep(**s))
                    
                records_added += 1
                
        except Exception as ex:
            db.rollback()
            records_failed += 1
            errors.append(f"Record {idx + 1} error: {str(ex)}")

    db.commit()
    
    # Log the import
    import_log = DataImportLog(
        file_name="json_upload",
        file_format="json",
        records_processed=records_processed,
        records_added=records_added,
        records_updated=records_updated,
        records_failed=records_failed,
        error_details_json=json.dumps(errors[:10]) if errors else None,
        imported_by=user_id
    )
    db.add(import_log)
    db.commit()
    
    return {
        "success": True,
        "processed": records_processed,
        "added": records_added,
        "updated": records_updated,
        "failed": records_failed,
        "errors": errors
    }
