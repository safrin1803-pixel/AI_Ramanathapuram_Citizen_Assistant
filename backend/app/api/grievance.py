from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional

from app.database import get_db
from app.models.grievance import GrievanceRoute
from app.schemas.common import GrievanceRouteOut

router = APIRouter(prefix="/grievance", tags=["Public Grievance Guidance"])

@router.get("/routes", response_model=List[GrievanceRouteOut])
def list_grievance_redressal_routes(
    district: Optional[str] = Query(None, description="Filter grievance channels by district"),
    db: Session = Depends(get_db)
):
    """
    List verified official channels for lodging petitions and grievances:
    CM Helpline (1100), District Collector's Monday Grievance Day, Taluk Jamabandi, etc.
    """
    query = db.query(GrievanceRoute).filter(GrievanceRoute.is_active == True)
    if district and district.lower() != "all":
        query = query.filter(or_(GrievanceRoute.district.ilike(f"%{district}%"), GrievanceRoute.district == "All"))
    return query.all()

@router.get("/routes/{route_id}", response_model=GrievanceRouteOut)
def get_grievance_route(route_id: str, db: Session = Depends(get_db)):
    """Get detailed guidance and submission checklist for a grievance channel."""
    route = db.query(GrievanceRoute).filter(GrievanceRoute.id == route_id).first()
    if not route:
        raise HTTPException(status_code=404, detail="Grievance channel not found")
    return route
