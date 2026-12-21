import logging
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.disaster import DeviceToken
from app.services.fcm_service import get_fcm_status, send_fcm_push

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/notifications", tags=["Push Notifications"])

# Lightweight in-memory mirror kept for backwards compatibility
REGISTERED_TOKENS = {}


class TokenRegistrationRequest(BaseModel):
    token: str = Field(..., description="FCM device push token")
    device_type: Optional[str] = Field("android", description="Device platform (android/ios/web)")
    device_id: Optional[str] = Field(None, description="Optional unique device ID")
    language: Optional[str] = Field("ta", description="Preferred language (ta/en)")
    user_email: Optional[str] = Field(None, description="Citizen email if logged in")
    district: Optional[str] = Field("Ramanathapuram", description="District for coarse alert targeting (Ramanathapuram/Nagapattinam)")
    taluk: Optional[str] = Field(None, description="Optional taluk for coarse alert targeting")
    emergency_opt_in: Optional[bool] = Field(True, description="Whether device opted in to emergency alerts")


class NotificationAlert(BaseModel):
    id: str
    district: str
    title_ta: str
    title_en: str
    body_ta: str
    body_en: str
    category: str  # disaster, scheme, esevai, agriculture, fisheries
    urgency: str  # high, normal, low
    action_url: Optional[str] = None
    is_sample: bool = True
    timestamp: str


# Default district-scoped sample notifications for both supported districts
DISTRICT_ALERTS: List[dict] = [
    {
        "id": "ALERT-RMD-2026-001",
        "district": "Ramanathapuram",
        "title_ta": "[மாதிரி] வங்கக்கடல் பலத்த காற்று முன்னெச்சரிக்கை - பாம்பன் & ராமேஸ்வரம்",
        "title_en": "[SAMPLE] Bay of Bengal High Wind Preparedness - Pamban & Rameswaram Coast",
        "body_ta": "ராமநாதபுரம் மாவட்ட பேரிடர் மேலாண்மை ஆணையம் (DEOC 1077): கடல் சீற்ற காலங்களில் மீனவர்கள் அதிகாரப்பூர்வ அறிவிப்புகளைப் பின்பற்ற அறிவுறுத்தப்படுகிறார்கள்.",
        "body_en": "Ramanathapuram DEOC (1077): Fishermen are advised to follow official port warning flags and weather advisories before venturing into the sea.",
        "category": "disaster",
        "urgency": "high",
        "action_url": "/disaster",
        "is_sample": True,
        "timestamp": datetime.now().isoformat()
    },
    {
        "id": "ALERT-RMD-2026-002",
        "district": "Ramanathapuram",
        "title_ta": "ராமநாதபுரம் குண்டு மிளகாய் சோலார் உலர்த்தி மானியம் தகவல்",
        "title_en": "Ramnad Mundu Chilli Solar Dryer Subsidy Info",
        "body_ta": "வேளாண்மை-உழவர் நலத்துறை: ராமநாதபுரம் குண்டு மிளகாய் விவசாயிகளுக்கான மானிய விவரங்களை வேளாண்மைப் பிரிவில் காண்க.",
        "body_en": "Dept of Agriculture: View solar dryer subsidy details for Ramnad Mundu Chilli farmers under the GI Cluster section.",
        "category": "agriculture",
        "urgency": "normal",
        "action_url": "/agriculture",
        "is_sample": True,
        "timestamp": datetime.now().isoformat()
    },
    {
        "id": "ALERT-RMD-2026-003",
        "district": "Ramanathapuram",
        "title_ta": "இ-சேவை சான்றிதழ்கள் வழிகாட்டி",
        "title_en": "e-Sevai Revenue Services Guide",
        "body_ta": "ராமநாதபுரம் மாவட்டத்தின் 9 தாலுகாக்களுக்கான வருமானம், இருப்பிடம், சாதிச் சான்றிதழ் ஆவண வழிகாட்டியை சேவைகள் பிரிவில் காண்க.",
        "body_en": "Check required documents, fees, and turnaround times for Community, Income, and Nativity certificates across all 9 Ramanathapuram taluks.",
        "category": "esevai",
        "urgency": "normal",
        "action_url": "/services",
        "is_sample": True,
        "timestamp": datetime.now().isoformat()
    },
    {
        "id": "ALERT-NGP-2026-001",
        "district": "Nagapattinam",
        "title_ta": "[மாதிரி] கடலோர காற்று & அலை சீற்ற முன்னெச்சரிக்கை - நாகப்பட்டினம் & வேதாரண்யம்",
        "title_en": "[SAMPLE] Coastal Wind & Sea-Condition Preparedness - Nagapattinam & Vedaranyam",
        "body_ta": "நாகப்பட்டினம் மாவட்ட பேரிடர் மேலாண்மை ஆணையம் (DEOC 1077 / 04365-251992): கடலோர மக்கள் மற்றும் மீனவர்கள் அதிகாரப்பூர்வ அறிவிப்புகளைப் பின்பற்றவும்.",
        "body_en": "Nagapattinam DEOC (1077 / 04365-251992): Coastal residents and fishermen are advised to follow official weather advisories.",
        "category": "disaster",
        "urgency": "high",
        "action_url": "/disaster",
        "is_sample": True,
        "timestamp": datetime.now().isoformat()
    },
    {
        "id": "ALERT-NGP-2026-002",
        "district": "Nagapattinam",
        "title_ta": "வேதாரண்யம் உப்பு உற்பத்தியாளர் நிவாரணத் திட்டம் தகவல்",
        "title_en": "Vedaranyam Salt Pan Workers Relief Scheme Info",
        "body_ta": "வேதாரண்யம் கடல்சார் உப்பு தொழிலாளர் பருவமழைக்கால நிவாரணத் திட்ட விவரங்களை திட்டங்கள் பிரிவில் பார்க்கவும்.",
        "body_en": "Explore monsoon cash relief eligibility and application guidance for Vedaranyam salt pan workers in the Schemes section.",
        "category": "scheme",
        "urgency": "normal",
        "action_url": "/schemes",
        "is_sample": True,
        "timestamp": datetime.now().isoformat()
    },
    {
        "id": "ALERT-NGP-2026-003",
        "district": "Nagapattinam",
        "title_ta": "நாகப்பட்டினம் இ-சேவை வழிகாட்டி (4 தாலுகாக்கள்)",
        "title_en": "Nagapattinam e-Sevai Services Guide (4 Taluks)",
        "body_ta": "நாகப்பட்டினம், கீழ்வேளூர், வேதாரண்யம், திருக்குவளை தாலுகாக்களுக்கான வருவாய்த்துறை சான்றிதழ் வழிகாட்டி.",
        "body_en": "Revenue certificate checklists and office details for Nagapattinam, Kilvelur, Vedaranyam, and Thirukkuvalai taluks.",
        "category": "esevai",
        "urgency": "normal",
        "action_url": "/services",
        "is_sample": True,
        "timestamp": datetime.now().isoformat()
    }
]


@router.post("/register-token")
def register_device_token(req: TokenRegistrationRequest, db: Session = Depends(get_db)):
    """Persistently register or update a device token with coarse district/taluk targeting only."""
    token_key = req.token.strip()
    if not token_key:
        raise HTTPException(status_code=400, detail="Token cannot be empty")

    now_iso = datetime.now().isoformat()
    existing = db.query(DeviceToken).filter(DeviceToken.token == token_key).first()
    if existing:
        existing.device_type = req.device_type or "android"
        existing.device_id = req.device_id
        existing.language = req.language or "ta"
        existing.user_email = req.user_email
        existing.district = req.district or "Ramanathapuram"
        existing.taluk = req.taluk
        existing.emergency_opt_in = True if req.emergency_opt_in is None else req.emergency_opt_in
        existing.last_seen = now_iso
    else:
        existing = DeviceToken(
            token=token_key,
            device_type=req.device_type or "android",
            device_id=req.device_id,
            language=req.language or "ta",
            user_email=req.user_email,
            district=req.district or "Ramanathapuram",
            taluk=req.taluk,
            emergency_opt_in=True if req.emergency_opt_in is None else req.emergency_opt_in,
            registered_at=now_iso,
            last_seen=now_iso,
        )
        db.add(existing)
    db.commit()

    REGISTERED_TOKENS[token_key] = {
        "token": token_key,
        "device_type": existing.device_type,
        "device_id": existing.device_id,
        "language": existing.language,
        "user_email": existing.user_email,
        "district": existing.district,
        "taluk": existing.taluk,
        "emergency_opt_in": existing.emergency_opt_in,
        "registered_at": existing.registered_at,
        "last_seen": existing.last_seen,
    }

    total_devices = db.query(DeviceToken).count()
    logger.info(
        f"Registered device token for {existing.user_email or 'anonymous'} "
        f"({existing.district}{f' / {existing.taluk}' if existing.taluk else ''}) on {existing.device_type}"
    )

    fcm_status = get_fcm_status()
    return {
        "status": "success",
        "message": f"Device registered for {existing.district} citizen notifications",
        "device_type": existing.device_type,
        "district": existing.district,
        "taluk": existing.taluk,
        "emergency_opt_in": existing.emergency_opt_in,
        "total_registered_devices": total_devices,
        "fcm_configured": fcm_status["configured"],
        "delivery_mode": fcm_status["mode"],
    }


@router.get("/status")
def get_notification_service_status(db: Session = Depends(get_db)):
    """Report honest FCM push integration status and registered device count."""
    fcm_status = get_fcm_status()
    return {
        **fcm_status,
        "total_registered_devices": db.query(DeviceToken).count(),
    }


@router.get("/alerts")
def get_district_alerts(
    category: Optional[str] = None,
    district: Optional[str] = Query(None, description="Filter alerts by district (Ramanathapuram / Nagapattinam)"),
):
    """Retrieve citizen service and disaster sample notifications filtered by district and category."""
    filtered = DISTRICT_ALERTS
    if district and district.lower() != "all":
        filtered = [a for a in filtered if a.get("district", "").lower() == district.lower()]
    if category:
        filtered = [a for a in filtered if a.get("category") == category]
    return {"count": len(filtered), "alerts": filtered}


class SendTestNotificationRequest(BaseModel):
    title: str = Field(..., description="Notification Title")
    body: str = Field(..., description="Notification Message Body")
    category: Optional[str] = "scheme"
    district: Optional[str] = "Ramanathapuram"
    target_token: Optional[str] = None


@router.post("/send-test")
def send_test_notification(req: SendTestNotificationRequest, db: Session = Depends(get_db)):
    """
    Development/Demo endpoint: records a simulated test alert payload.
    Does NOT send a real FCM push until Firebase Admin SDK credentials are configured.
    """
    total_devices = db.query(DeviceToken).count()
    fcm_status = get_fcm_status()
    push_results = []
    if req.target_token:
        push_results.append(send_fcm_push(
            token=req.target_token,
            title=req.title,
            body=req.body,
            data={"category": req.category or "scheme", "district": req.district or "Ramanathapuram"},
            high_priority=(req.category == "disaster"),
        ))

    alert_payload = {
        "id": f"TEST-{int(datetime.now().timestamp())}",
        "district": req.district or "Ramanathapuram",
        "title": req.title,
        "body": req.body,
        "category": req.category,
        "timestamp": datetime.now().isoformat(),
        "delivery_mode": fcm_status["mode"],
        "delivered_to_devices": total_devices if not req.target_token else 1,
        "fcm_results": push_results,
    }

    DISTRICT_ALERTS.insert(0, {
        "id": alert_payload["id"],
        "district": alert_payload["district"],
        "title_ta": req.title,
        "title_en": req.title,
        "body_ta": req.body,
        "body_en": req.body,
        "category": req.category,
        "urgency": "normal",
        "action_url": "/chat",
        "is_sample": True,
        "timestamp": alert_payload["timestamp"],
    })

    return {
        "status": "dispatched" if fcm_status["configured"] else "simulated",
        "delivery_mode": fcm_status["mode"],
        "note": fcm_status["reason"],
        "payload": alert_payload,
        "active_devices_count": total_devices,
    }
