from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from datetime import datetime
import json

from app.database import get_db
from app.models.scheme import Scheme, SchemeEligibilityRule, SchemeDocument, SchemeStep
from app.models.department import Department
from app.models.user import User
from app.models.audit import AuditLog, DataImportLog, Feedback
from app.core.dependencies import get_current_admin_user
from app.schemas.scheme import SchemeDetailOut, SchemeCreateUpdate
from app.services.importer_service import import_schemes_from_json

router = APIRouter(prefix="/admin", tags=["Administration"])

@router.get("/metrics")
def get_administrative_metrics(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """
    Produce coverage metrics, verification status counts,
    and category breakdowns for administrative oversight.
    """
    total_schemes = db.query(Scheme).count()
    verified_schemes = db.query(Scheme).filter(Scheme.verification_status == "verified").count()
    pending_schemes = db.query(Scheme).filter(Scheme.verification_status == "pending_review").count()
    stale_schemes = db.query(Scheme).filter(Scheme.verification_status == "stale").count()
    
    total_users = db.query(User).count()
    total_feedback = db.query(Feedback).count()
    total_imports = db.query(DataImportLog).count()
    
    # Category distribution
    categories = {}
    for s in db.query(Scheme).all():
        categories[s.category] = categories.get(s.category, 0) + 1
        
    return {
        "total_schemes": total_schemes,
        "verified_schemes": verified_schemes,
        "pending_schemes": pending_schemes,
        "stale_schemes": stale_schemes,
        "total_citizens_registered": total_users,
        "total_feedbacks": total_feedback,
        "total_import_jobs": total_imports,
        "category_distribution": categories,
        "data_sources": [
            "https://ramanathapuram.nic.in/",
            "https://www.tnega.tn.gov.in/",
            "https://www.tnesevai.tn.gov.in/",
            "https://www.fisheries.tn.gov.in/",
            "https://www.tnagrisnet.tn.gov.in/",
            "https://cmhelpline.tnega.org/",
            "https://www.myscheme.gov.in/"
        ]
    }

@router.post("/schemes", response_model=SchemeDetailOut)
def create_scheme(
    payload: SchemeCreateUpdate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Create a new scheme with duplicate detection."""
    existing = db.query(Scheme).filter((Scheme.id == payload.id) | (Scheme.slug == payload.slug)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Scheme with this ID or Slug already exists")
        
    scheme = Scheme(
        **payload.model_dump(),
        last_verified_date=payload.last_verified_date or datetime.utcnow().strftime("%Y-%m-%d")
    )
    db.add(scheme)
    
    audit = AuditLog(
        user_id=admin.id,
        action="create_scheme",
        entity_type="scheme",
        entity_id=scheme.id,
        details_json=json.dumps({"name": scheme.official_name_en})
    )
    db.add(audit)
    db.commit()
    db.refresh(scheme)
    return scheme

@router.put("/schemes/{scheme_id}", response_model=SchemeDetailOut)
def update_scheme(
    scheme_id: str,
    payload: SchemeCreateUpdate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Update scheme content, source URL, or verification state."""
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
        
    for k, v in payload.model_dump().items():
        setattr(scheme, k, v)
        
    scheme.updated_at = datetime.utcnow()
    
    audit = AuditLog(
        user_id=admin.id,
        action="update_scheme",
        entity_type="scheme",
        entity_id=scheme.id
    )
    db.add(audit)
    db.commit()
    db.refresh(scheme)
    return scheme

@router.delete("/schemes/{scheme_id}")
def delete_scheme(
    scheme_id: str,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Delete a scheme record."""
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
        
    db.delete(scheme)
    
    audit = AuditLog(
        user_id=admin.id,
        action="delete_scheme",
        entity_type="scheme",
        entity_id=scheme_id
    )
    db.add(audit)
    db.commit()
    return {"message": "Scheme deleted successfully"}

@router.post("/import")
def import_dataset(
    json_data: Any = Body(...),
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Import schemes from JSON with duplicate prevention and audit logging."""
    if isinstance(json_data, (dict, list)):
        raw_json = json.dumps(json_data)
    else:
        raw_json = str(json_data)
    return import_schemes_from_json(db, raw_json, user_id=admin.id)

@router.get("/export")
def export_dataset(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Export complete scheme dataset including eligibility rules and documents."""
    schemes = db.query(Scheme).all()
    results = []
    for s in schemes:
        item = {
            "id": s.id,
            "slug": s.slug,
            "official_name_en": s.official_name_en,
            "name_ta": s.name_ta,
            "short_description_en": s.short_description_en,
            "short_description_ta": s.short_description_ta,
            "category": s.category,
            "financial_benefit_amount": s.financial_benefit_amount,
            "official_application_url": s.official_application_url,
            "source_url": s.source_url,
            "last_verified_date": s.last_verified_date,
            "verification_status": s.verification_status,
            "eligibility_rules": [
                {"rule_key": r.rule_key, "operator": r.operator, "value": r.value, "description_en": r.description_en, "description_ta": r.description_ta}
                for r in s.eligibility_rules
            ],
            "documents": [
                {"name_en": d.document_name_en, "name_ta": d.document_name_ta, "mandatory": d.is_mandatory}
                for d in s.documents
            ],
            "steps": [
                {"step": st.step_number, "title_en": st.title_en, "title_ta": st.title_ta}
                for st in s.steps
            ]
        }
        results.append(item)
    return results

@router.get("/audit-logs")
def get_audit_logs(
    admin: User = Depends(get_current_admin_user),
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """View administrative audit log history."""
    return db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()

@router.get("/import-logs")
def get_import_logs(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """View history of automated and manual data ingestion jobs."""
    return db.query(DataImportLog).order_by(DataImportLog.created_at.desc()).all()
