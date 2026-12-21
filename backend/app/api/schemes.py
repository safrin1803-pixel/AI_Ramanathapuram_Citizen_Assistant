from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional, Dict, Any

from app.database import get_db
from app.models.scheme import Scheme
from app.schemas.scheme import SchemeListOut, SchemeDetailOut

router = APIRouter(prefix="/schemes", tags=["Schemes"])

CATEGORY_METADATA = [
    {"key": "all", "name_en": "All Schemes", "name_ta": "அனைத்து திட்டங்கள்"},
    {"key": "agriculture", "name_en": "Agriculture & Farmers", "name_ta": "வேளாண்மை & உழவர் நலம்"},
    {"key": "fisheries", "name_en": "Fisheries & Marine", "name_ta": "மீன்வளம் & மீனவர் நலம்"},
    {"key": "women_child", "name_en": "Women & Children", "name_ta": "மகளிர் & குழந்தைகள்"},
    {"key": "education", "name_en": "Education & Students", "name_ta": "கல்வி & உதவித்தொகை"},
    {"key": "employment", "name_en": "Employment & Skills", "name_ta": "வேலைவாய்ப்பு & பயிற்சி"},
    {"key": "pensions", "name_en": "Senior Citizens & Pensions", "name_ta": "முதியோர் & ஓய்வூதியம்"},
    {"key": "disability", "name_en": "Differently Abled", "name_ta": "மாற்றுத்திறனாளிகள்"},
    {"key": "housing", "name_en": "Housing & Rural Dev", "name_ta": "வீட்டுவசதி & ஊரக வளர்ச்சி"},
    {"key": "health", "name_en": "Health & Medical", "name_ta": "மருத்துவம் & மக்கள் நல்வாழ்வு"},
    {"key": "small_business", "name_en": "Micro & Small Business", "name_ta": "சிறு தொழில் & வணிகம்"},
    {"key": "esevai", "name_en": "e-Sevai & Certificates", "name_ta": "இ-சேவை & சான்றிதழ்கள்"}
]

@router.get("", response_model=List[SchemeListOut])
def get_schemes(
    district: Optional[str] = Query(None, description="Filter by district (Ramanathapuram / Nagapattinam)"),
    category: Optional[str] = Query(None, description="Filter by scheme category"),
    search: Optional[str] = Query(None, description="Search keyword in English or Tamil"),
    government_level: Optional[str] = Query(None, description="Filter central/state/district"),
    sort_by: Optional[str] = Query("popular", description="Sort by popular, benefit, or recent"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Retrieve schemes with optional district filter, category filter, keyword search, and pagination."""
    query = db.query(Scheme).filter(Scheme.is_active == True)

    if district and district.lower() != "all":
        dist_clean = district.strip().lower()
        if "nagapattinam" in dist_clean:
            query = query.filter(
                or_(
                    Scheme.geographic_scope.ilike("%Nagapattinam%"),
                    Scheme.geographic_scope.ilike("%Tamil Nadu%"),
                    Scheme.geographic_scope.ilike("%All India%"),
                    Scheme.geographic_scope.is_(None)
                )
            ).filter(~Scheme.geographic_scope.ilike("%Ramanathapuram%"))
        elif "ramanathapuram" in dist_clean:
            query = query.filter(
                or_(
                    Scheme.geographic_scope.ilike("%Ramanathapuram%"),
                    Scheme.geographic_scope.ilike("%Tamil Nadu%"),
                    Scheme.geographic_scope.ilike("%All India%"),
                    Scheme.geographic_scope.is_(None)
                )
            ).filter(~Scheme.geographic_scope.ilike("%Nagapattinam%"))
    
    if category and category != "all":
        query = query.filter(Scheme.category == category)
        
    if government_level:
        query = query.filter(Scheme.government_level == government_level)
        
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Scheme.official_name_en.ilike(search_term),
                Scheme.name_ta.ilike(search_term),
                Scheme.short_description_en.ilike(search_term),
                Scheme.short_description_ta.ilike(search_term),
                Scheme.category.ilike(search_term),
                Scheme.target_beneficiaries.ilike(search_term)
            )
        )
        
    if sort_by == "benefit":
        query = query.order_by(Scheme.financial_benefit_amount.desc().nullslast())
    elif sort_by == "recent":
        query = query.order_by(Scheme.updated_at.desc())
    else:
        query = query.order_by(Scheme.id.asc())
        
    return query.offset(skip).limit(limit).all()

@router.get("/categories")
def get_scheme_categories(db: Session = Depends(get_db)):
    """Return list of categories with live counts of active schemes in each."""
    categories_with_counts = []
    total_schemes = db.query(Scheme).filter(Scheme.is_active == True).count()
    
    for cat in CATEGORY_METADATA:
        if cat["key"] == "all":
            count = total_schemes
        else:
            count = db.query(Scheme).filter(
                Scheme.category == cat["key"],
                Scheme.is_active == True
            ).count()
            
        categories_with_counts.append({
            "key": cat["key"],
            "name_en": cat["name_en"],
            "name_ta": cat["name_ta"],
            "count": count
        })
        
    return categories_with_counts

@router.get("/{slug_or_id}", response_model=SchemeDetailOut)
def get_scheme_detail(slug_or_id: str, db: Session = Depends(get_db)):
    """Retrieve full scheme specifications, eligibility criteria, documents, and steps."""
    scheme = db.query(Scheme).filter(
        or_(Scheme.slug == slug_or_id, Scheme.id == slug_or_id)
    ).first()
    
    if not scheme:
        raise HTTPException(
            status_code=404,
            detail="Scheme not found / திட்டம் கிடைக்கவில்லை"
        )
    return scheme
