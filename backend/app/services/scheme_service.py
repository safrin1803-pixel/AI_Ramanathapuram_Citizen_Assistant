from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app.models.scheme import Scheme, SchemeEligibilityRule, SchemeDocument, SchemeStep
from app.models.department import Department

def get_schemes(
    db: Session,
    search: Optional[str] = None,
    category: Optional[str] = None,
    government_level: Optional[str] = None,
    department_id: Optional[str] = None,
    verification_status: Optional[str] = None,
    is_active: Optional[bool] = True,
    skip: int = 0,
    limit: int = 100
) -> List[Scheme]:
    query = db.query(Scheme)
    
    if is_active is not None:
        query = query.filter(Scheme.is_active == is_active)
        
    if category and category != "all":
        query = query.filter(Scheme.category == category)
        
    if government_level and government_level != "all":
        query = query.filter(Scheme.government_level == government_level)
        
    if department_id and department_id != "all":
        query = query.filter(Scheme.department_id == department_id)
        
    if verification_status and verification_status != "all":
        query = query.filter(Scheme.verification_status == verification_status)
        
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Scheme.official_name_en.ilike(term),
                Scheme.name_ta.ilike(term),
                Scheme.short_description_en.ilike(term),
                Scheme.short_description_ta.ilike(term),
                Scheme.category.ilike(term),
                Scheme.target_beneficiaries.ilike(term)
            )
        )
        
    return query.offset(skip).limit(limit).all()

def get_scheme_by_id_or_slug(db: Session, identifier: str) -> Optional[Scheme]:
    scheme = db.query(Scheme).filter(
        or_(Scheme.id == identifier, Scheme.slug == identifier)
    ).first()
    return scheme

def get_category_statistics(db: Session) -> Dict[str, int]:
    results = db.query(Scheme.category, func.count(Scheme.id)).filter(Scheme.is_active == True).group_by(Scheme.category).all()
    stats = {cat: count for cat, count in results}
    return stats
