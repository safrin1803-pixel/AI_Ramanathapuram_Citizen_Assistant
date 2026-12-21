from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models.department import Department
from app.schemas.common import DepartmentOut

router = APIRouter(prefix="/departments", tags=["Offices & Contact Directory"])

@router.get("", response_model=List[DepartmentOut])
def list_departments_and_offices(
    district: Optional[str] = Query(None, description="Filter by district (Ramanathapuram / Nagapattinam)"),
    taluk: Optional[str] = Query(None, description="Filter by taluk"),
    category: Optional[str] = Query(None, description="Filter by department domain"),
    db: Session = Depends(get_db)
):
    """Retrieve government departments, taluk offices, and physical locations for the specified district."""
    query = db.query(Department)
    if district and district.lower() != "all":
        query = query.filter(Department.district.ilike(f"%{district}%"))
    if taluk and taluk.lower() != "all":
        query = query.filter(Department.taluk == taluk)
    if category:
        query = query.filter(Department.category == category)
    return query.all()

import math

def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate straight-line distance in kilometers between two GPS coordinates."""
    R = 6371.0  # Earth radius in kilometers
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

@router.get("/nearby", response_model=List[DepartmentOut])
def get_nearby_service_centres(
    district: Optional[str] = Query(None, description="Filter by district"),
    latitude: Optional[float] = Query(None, description="User GPS latitude"),
    longitude: Optional[float] = Query(None, description="User GPS longitude"),
    service_type: Optional[str] = Query(None, description="e.g. esevai, agriculture, fisheries, revenue, grievance"),
    taluk: Optional[str] = Query(None, description="Manual fallback taluk filter"),
    query: Optional[str] = Query(None, description="Manual search query (village, pincode, office name)"),
    db: Session = Depends(get_db)
):
    """
    Find and rank verified government offices and e-Sevai centres
    by straight-line distance (when GPS coordinates provided) or by taluk/search filters.
    """
    dept_query = db.query(Department)

    if district and district.lower() != "all":
        dept_query = dept_query.filter(Department.district.ilike(f"%{district}%"))

    if taluk and taluk.lower() != 'all':
        dept_query = dept_query.filter(Department.taluk.ilike(f"%{taluk}%"))

    if service_type:
        st = service_type.lower()
        if "esevai" in st or "certificate" in st:
            dept_query = dept_query.filter(Department.is_esevai_centre == True)
        elif "agri" in st or "farmer" in st:
            dept_query = dept_query.filter(Department.category == "agriculture")
        elif "fish" in st:
            dept_query = dept_query.filter(Department.category == "fisheries")
        elif "grievance" in st:
            dept_query = dept_query.filter(Department.category.in_(["revenue_administration", "revenue"]))

    if query:
        q = f"%{query.strip()}%"
        dept_query = dept_query.filter(
            (Department.name_en.ilike(q)) |
            (Department.name_ta.ilike(q)) |
            (Department.address_en.ilike(q)) |
            (Department.address_ta.ilike(q)) |
            (Department.taluk.ilike(q)) |
            (Department.pincode.ilike(q))
        )

    all_depts = dept_query.all()
    results = []

    for dept in all_depts:
        dept_dict = DepartmentOut.model_validate(dept).model_dump()
        if latitude is not None and longitude is not None and dept.latitude and dept.longitude:
            dist = calculate_haversine_distance(latitude, longitude, dept.latitude, dept.longitude)
            dept_dict["distance_km"] = dist
        else:
            dept_dict["distance_km"] = None
        results.append(dept_dict)

    # Sort by distance if GPS coordinates provided
    if latitude is not None and longitude is not None:
        results.sort(key=lambda x: (x["distance_km"] is None, x["distance_km"]))

    return [DepartmentOut(**r) for r in results]

@router.get("/{dept_id}", response_model=DepartmentOut)
def get_department_detail(dept_id: str, db: Session = Depends(get_db)):
    """Retrieve address, officers, phone numbers, and Google Maps query link for an office."""
    dept = db.query(Department).filter(
        (Department.id == dept_id) | (Department.code == dept_id)
    ).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department office not found")
    return dept
