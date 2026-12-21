import os
import json
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

from app.database import get_db
from app.models.disaster import EmergencyContact
from app.schemas.common import EmergencyContactOut
from app.services.disaster_service import disaster_service, DELIVERY_LOGS_FILE

router = APIRouter(prefix="/disaster", tags=["Disaster Management & Emergency Contacts"])

class SimulateAlertRequest(BaseModel):
    alert_id: Optional[str] = Field("DEMO-KILAKARAI-FLOOD-2026", description="Alert ID to dispatch")
    district: Optional[str] = Field("Ramanathapuram", description="District for simulation")
    taluk: Optional[str] = Field("Kilakarai", description="Affected Taluk")
    force_resend: Optional[bool] = Field(True, description="Force resend ignoring deduplication for demo")

@router.get("/alerts")
def get_active_disaster_alerts(
    district: Optional[str] = Query(None, description="Filter by district (Ramanathapuram / Nagapattinam)"),
    taluk: Optional[str] = Query(None, description="Filter by citizen taluk"),
    lat: Optional[float] = Query(None, description="Citizen current latitude"),
    lng: Optional[float] = Query(None, description="Citizen current longitude"),
    include_demo: bool = Query(True, description="Include clearly labeled demo/sample drill alerts"),
):
    """
    Retrieve active weather advisories, cyclone alerts, and simulated warnings.
    Supports district isolation, live-only mode (include_demo=false), and GPS hazard radius matching.
    """
    return disaster_service.get_active_alerts(
        district=district, taluk=taluk, lat=lat, lng=lng, include_demo=include_demo
    )

@router.get("/feed-status")
def get_live_feed_and_fcm_status():
    """Report honest configuration status for the live CAP feed and Firebase FCM."""
    from app.services.cap_feed_service import get_feed_status
    from app.services.fcm_service import get_fcm_status
    return {
        "cap_feed": get_feed_status(),
        "fcm": get_fcm_status(),
    }

@router.post("/sync-live-feed")
def sync_live_cap_feed():
    """Trigger a fetch & validation cycle from the configured official CAP v1.2 / JSON feed URL."""
    from app.services.cap_feed_service import fetch_and_parse_live_alerts
    return fetch_and_parse_live_alerts()

@router.get("/alerts/{alert_id}")
def get_alert_detail(alert_id: str):
    """Retrieve full details of an emergency alert, including hazard boundary and safety Do's & Don'ts."""
    alert = disaster_service.get_alert_by_id(alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Disaster alert not found")
    return alert

@router.get("/shelters")
def get_verified_safe_shelters(
    district: Optional[str] = Query(None, description="Filter by district (Ramanathapuram / Nagapattinam)"),
    taluk: Optional[str] = Query(None, description="Filter shelters by Taluk"),
    lat: Optional[float] = Query(None, description="Citizen current latitude for distance sorting"),
    lng: Optional[float] = Query(None, description="Citizen current longitude for distance sorting")
):
    """
    Retrieve officially verified Multipurpose Cyclone Shelters (MPCS) for the specified district.
    If GPS coordinates are provided, shelters are ranked by nearest distance.
    """
    return disaster_service.get_safe_shelters(district=district, taluk=taluk, lat=lat, lng=lng)

@router.get("/nearest-shelter")
def get_nearest_safe_shelter(
    lat: float = Query(..., description="Citizen latitude"),
    lng: float = Query(..., description="Citizen longitude"),
    district: Optional[str] = Query(None, description="District filter")
):
    """Calculate and return the nearest designated safe cyclone shelter with navigation coordinates."""
    shelter = disaster_service.get_nearest_shelter(lat=lat, lng=lng, district=district)
    if not shelter:
        raise HTTPException(status_code=404, detail="No safe shelters found within district boundaries")
    return shelter

@router.post("/simulate-alert")
def trigger_simulated_alert(req: SimulateAlertRequest):
    """
    Development/Demo endpoint:
    Triggers simulated disaster drill alert (Kilakarai flood for Ramanathapuram or Vedaranyam storm for Nagapattinam),
    validates affected area, and dispatches geotargeted push notifications to eligible registered devices.
    """
    chosen_id = req.alert_id
    if not chosen_id:
        if req.district and req.district.lower() == "nagapattinam":
            chosen_id = "DEMO-NAGAPATTINAM-STORM-2026"
        else:
            chosen_id = "DEMO-KILAKARAI-FLOOD-2026"

    result = disaster_service.dispatch_alert_notifications(
        alert_id=chosen_id,
        target_taluk=req.taluk,
        force_resend=req.force_resend if req.force_resend is not None else True
    )
    is_ngp = req.district and req.district.lower() == "nagapattinam"
    return {
        "status": "dispatched",
        "message": f"Simulated {'Nagapattinam' if is_ngp else 'Ramanathapuram'} Disaster Alert dispatched via backend notification pipeline",
        "demo_banner": f"DEMO ALERT — Simulated cyclone & surge warning for {'Nagapattinam (Vedaranyam)' if is_ngp else 'Ramanathapuram (Kilakarai)'}. This is a test, not a real emergency.",
        "details": result
    }

@router.get("/delivery-logs")
def get_notification_delivery_logs():
    """Retrieve backend push notification delivery and deduplication logs for auditing."""
    if os.path.exists(DELIVERY_LOGS_FILE):
        try:
            with open(DELIVERY_LOGS_FILE, "r", encoding="utf-8") as f:
                logs = json.load(f)
                return {"count": len(logs), "logs": list(reversed(logs[-50:]))}
        except Exception:
            return {"count": 0, "logs": []}
    return {"count": 0, "logs": []}

@router.get("/emergency-contacts", response_model=List[EmergencyContactOut])
def get_verified_emergency_contacts(
    district: Optional[str] = Query(None, description="Filter contacts by district"),
    db: Session = Depends(get_db)
):
    """
    Retrieve official 24x7 emergency helplines:
    District DEOC (1077), State TNDMA (1070), Marine Police (1093), Police (112/100).
    """
    query = db.query(EmergencyContact)
    if district and district.lower() != "all":
        from sqlalchemy import or_
        query = query.filter(or_(EmergencyContact.district.ilike(f"%{district}%"), EmergencyContact.district == "All"))
    return query.order_by(EmergencyContact.priority_order.asc()).all()
