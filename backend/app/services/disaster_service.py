import json
import math
import os
import logging
from datetime import datetime
from typing import List, Dict, Any, Optional

logger = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHELTERS_FILE = os.path.join(BASE_DIR, "data", "verified_safe_shelters.json")
ALERTS_FILE = os.path.join(BASE_DIR, "data", "verified_disaster_alerts.json")
if os.getenv("VERCEL"):
    DELIVERY_LOGS_FILE = "/tmp/alert_delivery_logs.json"
else:
    DELIVERY_LOGS_FILE = os.path.join(BASE_DIR, "data", "alert_delivery_logs.json")

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great-circle distance between two points in kilometers."""
    R = 6371.0  # Earth's radius in km
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (math.sin(delta_phi / 2) ** 2 +
         math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

class DisasterService:
    def __init__(self):
        self._shelters_cache: List[Dict[str, Any]] = []
        self._alerts_cache: List[Dict[str, Any]] = []
        self.load_data()

    def load_data(self):
        if os.path.exists(SHELTERS_FILE):
            with open(SHELTERS_FILE, "r", encoding="utf-8") as f:
                self._shelters_cache = json.load(f)
        if os.path.exists(ALERTS_FILE):
            with open(ALERTS_FILE, "r", encoding="utf-8") as f:
                self._alerts_cache = json.load(f)

    def _is_expired(self, expires_at: Optional[str]) -> bool:
        if not expires_at:
            return False
        try:
            exp_dt = datetime.fromisoformat(expires_at)
            now_dt = datetime.now(exp_dt.tzinfo) if exp_dt.tzinfo else datetime.now()
            return exp_dt < now_dt
        except ValueError:
            return expires_at < datetime.now().isoformat()

    def get_active_alerts(
        self,
        district: Optional[str] = None,
        taluk: Optional[str] = None,
        lat: Optional[float] = None,
        lng: Optional[float] = None,
        include_demo: bool = True,
    ) -> List[Dict[str, Any]]:
        self.load_data()
        from app.services.cap_feed_service import get_cached_live_alerts

        combined_alerts = get_cached_live_alerts() + list(self._alerts_cache)
        results = []

        for alert in combined_alerts:
            if not alert.get("is_active", True):
                continue

            if not include_demo and alert.get("is_simulation", False):
                continue
            
            # Check district isolation
            if district and district.lower() != "all":
                alert_district = alert.get("district", "Ramanathapuram")
                if alert_district.lower() != district.lower():
                    continue

            # Check expiry (timezone-safe)
            if self._is_expired(alert.get("expires_at")):
                continue

            # If user provided GPS coordinates, check if inside hazard zone radius
            zone = alert.get("affected_zone")
            if lat is not None and lng is not None and zone:
                c_lat = zone.get("center_lat")
                c_lng = zone.get("center_lng")
                radius = zone.get("radius_km", 25.0)
                if c_lat and c_lng:
                    dist = haversine_distance(lat, lng, c_lat, c_lng)
                    if dist <= radius:
                        alert_copy = dict(alert)
                        alert_copy["user_inside_hazard_zone"] = True
                        alert_copy["distance_to_epicenter_km"] = dist
                        results.append(alert_copy)
                        continue

            # If taluk is specified, match affected taluks
            if taluk:
                affected_taluks = alert.get("affected_taluks", [])
                if any(taluk.lower() in t.lower() for t in affected_taluks):
                    results.append(alert)
                    continue
                # If neither matched, skip
                continue

            # Default: active alerts matching district
            results.append(alert)

        return results

    def get_alert_by_id(self, alert_id: str) -> Optional[Dict[str, Any]]:
        self.load_data()
        from app.services.cap_feed_service import get_cached_live_alerts

        for alert in get_cached_live_alerts() + list(self._alerts_cache):
            if alert.get("id") == alert_id:
                return alert
        return None

    def get_safe_shelters(self, district: Optional[str] = None, taluk: Optional[str] = None, lat: Optional[float] = None, lng: Optional[float] = None) -> List[Dict[str, Any]]:
        self.load_data()
        shelters = list(self._shelters_cache)

        if district and district.lower() != "all":
            shelters = [s for s in shelters if s.get("district", "Ramanathapuram").lower() == district.lower()]

        if taluk and taluk.lower() != "all":
            shelters = [s for s in shelters if s.get("taluk", "").lower() == taluk.lower()]

        if lat is not None and lng is not None:
            # Calculate distance to each shelter and sort by nearest
            for s in shelters:
                s_lat = s.get("latitude")
                s_lng = s.get("longitude")
                if s_lat and s_lng:
                    s["distance_km"] = haversine_distance(lat, lng, s_lat, s_lng)
                else:
                    s["distance_km"] = 999.0
            shelters.sort(key=lambda x: x.get("distance_km", 999.0))

        return shelters

    def get_nearest_shelter(self, lat: float, lng: float, district: Optional[str] = None) -> Optional[Dict[str, Any]]:
        shelters = self.get_safe_shelters(district=district, lat=lat, lng=lng)
        return shelters[0] if shelters else None

    def dispatch_alert_notifications(self, alert_id: str, target_taluk: Optional[str] = None, force_resend: bool = False) -> Dict[str, Any]:
        """
        Geotargeted backend push notification dispatcher:
        1. Validates alert ID
        2. Retrieves registered tokens from memory/db
        3. Filters devices matching affected taluks
        4. Checks deduplication logs to prevent spamming
        5. Logs attempt in alert_delivery_logs.json
        """
        alert = self.get_alert_by_id(alert_id)
        if not alert:
            return {"error": "Alert not found", "delivered_count": 0}

        # Load existing delivery logs for deduplication
        delivery_logs = []
        if os.path.exists(DELIVERY_LOGS_FILE):
            try:
                with open(DELIVERY_LOGS_FILE, "r", encoding="utf-8") as f:
                    delivery_logs = json.load(f)
            except Exception:
                delivery_logs = []

        # Retrieve registered tokens from persistent DB (with fallback to in-memory cache)
        tokens_to_evaluate: List[Dict[str, Any]] = []
        try:
            from app.database import SessionLocal
            from app.models.disaster import DeviceToken
            db = SessionLocal()
            try:
                rows = db.query(DeviceToken).all()
                for r in rows:
                    tokens_to_evaluate.append({
                        "token": r.token,
                        "device_type": r.device_type,
                        "language": r.language,
                        "district": r.district,
                        "taluk": r.taluk,
                        "emergency_opt_in": r.emergency_opt_in,
                    })
            finally:
                db.close()
        except Exception as e:
            logger.warning(f"Falling back to in-memory token registry: {e}")

        if not tokens_to_evaluate:
            from app.api.notifications import REGISTERED_TOKENS
            tokens_to_evaluate = list(REGISTERED_TOKENS.values())

        delivered = []
        deduplicated = []
        skipped_out_of_area = []
        skipped_opted_out = []

        alert_district = (alert.get("district") or "").lower()
        affected_taluks = [t.lower() for t in alert.get("affected_taluks", [])]
        if target_taluk and target_taluk.lower() not in affected_taluks:
            affected_taluks.append(target_taluk.lower())

        targeted_count = 0
        for dev in tokens_to_evaluate:
            token = dev.get("token")
            if not dev.get("emergency_opt_in", True):
                skipped_opted_out.append(token)
                continue

            # Privacy-conscious district + taluk targeting (no precise GPS stored)
            dev_district = (dev.get("district") or "").lower()
            dev_taluk = (dev.get("taluk") or "").lower()
            if alert_district and dev_district and dev_district != alert_district:
                skipped_out_of_area.append(token)
                continue
            if affected_taluks and dev_taluk and not any(t in dev_taluk or dev_taluk in t for t in affected_taluks):
                skipped_out_of_area.append(token)
                continue

            targeted_count += 1

            # Deduplication check
            already_sent = any(log.get("token") == token and log.get("alert_id") == alert_id for log in delivery_logs)
            if already_sent and not force_resend:
                deduplicated.append(token)
                continue

            # Dispatch via FCM adapter (real push when configured, honest simulated log otherwise)
            from app.services.fcm_service import send_fcm_push

            alert_title = alert.get("title_ta") if dev.get("language") == "ta" else alert.get("title_en")
            alert_body = alert.get("description_ta") if dev.get("language") == "ta" else alert.get("description_en")
            push_res = send_fcm_push(
                token=token,
                title=alert_title or "Emergency Alert",
                body=(alert_body or "")[:240],
                data={
                    "alert_id": alert_id,
                    "district": alert.get("district", ""),
                    "severity": alert.get("severity", "info"),
                    "is_simulation": str(alert.get("is_simulation", False)).lower(),
                    "action_url": "/disaster",
                },
                high_priority=alert.get("severity") in ("critical", "high"),
            )

            log_entry = {
                "id": f"DELIV-{int(datetime.now().timestamp())}-{len(delivered)}",
                "alert_id": alert_id,
                "token": token,
                "device_type": dev.get("device_type", "android"),
                "district": dev.get("district"),
                "taluk": dev.get("taluk"),
                "status": push_res["status"],
                "delivery_mode": push_res["delivery_mode"],
                "fcm_message_id": push_res.get("message_id"),
                "error": push_res.get("reason") if not push_res.get("sent") and push_res["delivery_mode"] == "firebase_fcm" else None,
                "timestamp": datetime.now().isoformat(),
                "alert_title": alert_title,
                "is_simulation": alert.get("is_simulation", False)
            }
            delivery_logs.append(log_entry)
            delivered.append(token)

        # Save delivery logs
        try:
            with open(DELIVERY_LOGS_FILE, "w", encoding="utf-8") as f:
                json.dump(delivery_logs[-500:], f, indent=2, ensure_ascii=False)
        except Exception as e:
            logger.error(f"Failed to write delivery logs: {e}")

        from app.services.fcm_service import get_fcm_status
        fcm_info = get_fcm_status()
        return {
            "status": "success",
            "delivery_mode": fcm_info["mode"],
            "fcm_configured": fcm_info["configured"],
            "alert_id": alert_id,
            "is_simulation": alert.get("is_simulation", False),
            "severity": alert.get("severity"),
            "affected_taluks": alert.get("affected_taluks"),
            "targeted_devices": targeted_count,
            "delivered_count": len(delivered),
            "deduplicated_count": len(deduplicated),
            "skipped_out_of_area_count": len(skipped_out_of_area),
            "skipped_opted_out_count": len(skipped_opted_out),
            "delivery_timestamp": datetime.now().isoformat()
        }

disaster_service = DisasterService()
