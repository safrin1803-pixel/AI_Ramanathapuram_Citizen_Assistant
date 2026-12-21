from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models.service import GovernmentService
from app.schemas.common import GovernmentServiceOut

router = APIRouter(prefix="/services", tags=["Government Services & e-Sevai"])

@router.get("", response_model=List[GovernmentServiceOut])
def list_government_services(
    category: Optional[str] = Query(None, description="Filter by service category"),
    search: Optional[str] = Query(None, description="Search keyword in English or Tamil"),
    db: Session = Depends(get_db)
):
    """List verified citizen certificates, e-Sevai services, processing durations, and fees."""
    query = db.query(GovernmentService)
    if category:
        query = query.filter(GovernmentService.category == category)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            (GovernmentService.title_en.ilike(s)) |
            (GovernmentService.title_ta.ilike(s)) |
            (GovernmentService.description_en.ilike(s)) |
            (GovernmentService.description_ta.ilike(s))
        )
    return query.all()

@router.get("/{service_id}", response_model=GovernmentServiceOut)
def get_service_by_id(service_id: str, db: Session = Depends(get_db)):
    """Retrieve detailed service specifications, required documents, and fees."""
    srv = db.query(GovernmentService).filter(
        (GovernmentService.id == service_id) | (GovernmentService.service_code == service_id)
    ).first()
    if not srv:
        raise HTTPException(status_code=404, detail="Service not found")
    return srv
