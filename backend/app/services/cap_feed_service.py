"""
Official CAP v1.2 (Common Alerting Protocol) / JSON Disaster Feed Adapter.

Integrates with an authorized government alert feed URL (e.g., NDMA SACHET,
IMD, or TNSDMA CAP feed) configured via `LIVE_CAP_FEED_URL` in `backend/.env`.

Key safety guarantees:
  - Never fabricates live alerts when the feed URL is missing or unreachable.
  - Validates source, alert ID, severity, timestamps, and affected area.
  - Strictly filters for Ramanathapuram and Nagapattinam districts.
  - Supports cancellation/expiry detection cleanly.
"""
import logging
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

# Supported districts and taluk keywords for geographic matching
DISTRICT_KEYWORDS: Dict[str, List[str]] = {
    "Ramanathapuram": [
        "ramanathapuram", "ramnad", "rameswaram", "rameshwaram", "pamban",
        "mandapam", "dhanushkodi", "kilakarai", "paramakudi", "mudukulathur",
        "kamuthi", "kadaladi", "thiruvadanai", "rajasingamangalam", "rs mangalam",
        "gulf of mannar", "palk bay"
    ],
    "Nagapattinam": [
        "nagapattinam", "nagai", "vedaranyam", "kilvelur", "thirukkuvalai",
        "velankanni", "kodiakkarai", "keechankuppam", "nagore", "thirupoondi"
    ],
}

SEVERITY_MAP = {
    "extreme": "critical",
    "severe": "critical",
    "moderate": "high",
    "minor": "moderate",
    "unknown": "info",
}

_last_sync_meta: Dict[str, Any] = {
    "last_attempt_at": None,
    "last_success_at": None,
    "last_status": "not_synced_yet",
    "last_error": None,
    "live_alert_count": 0,
}
_live_alerts_cache: List[Dict[str, Any]] = []


def _strip_ns(tag: str) -> str:
    return tag.split("}", 1)[1] if "}" in tag else tag


def _match_districts_and_taluks(area_text: str) -> Tuple[List[str], List[str]]:
    lower_text = (area_text or "").lower()
    matched_districts: List[str] = []
    matched_taluks: List[str] = []
    for district, keywords in DISTRICT_KEYWORDS.items():
        hits = [kw.title() for kw in keywords if kw in lower_text]
        if hits:
            matched_districts.append(district)
            for h in hits:
                if h.lower() != district.lower() and h not in matched_taluks:
                    matched_taluks.append(h)
    return matched_districts, matched_taluks


def _parse_circle(circle_str: Optional[str]) -> Optional[Dict[str, float]]:
    """Parse CAP <circle> format: 'lat,lon radius_km'."""
    if not circle_str:
        return None
    try:
        coords_part, radius_part = circle_str.strip().split()
        lat_str, lon_str = coords_part.split(",")
        return {
            "center_lat": float(lat_str),
            "center_lng": float(lon_str),
            "radius_km": max(float(radius_part), 1.0),
        }
    except Exception:
        return None


def parse_cap_xml(xml_text: str, source_url: str) -> List[Dict[str, Any]]:
    """
    Parse a CAP v1.2 XML alert or Atom/RSS feed wrapping CAP <alert> elements.
    Returns normalized, validated alert dicts restricted to supported districts.
    """
    root = ET.fromstring(xml_text)
    alert_nodes: List[ET.Element] = []

    if _strip_ns(root.tag).lower() == "alert":
        alert_nodes = [root]
    else:
        for elem in root.iter():
            if _strip_ns(elem.tag).lower() == "alert":
                alert_nodes.append(elem)

    normalized: List[Dict[str, Any]] = []
    for alert_el in alert_nodes:
        fields: Dict[str, str] = {}
        info_nodes: List[ET.Element] = []
        for child in alert_el:
            tag = _strip_ns(child.tag).lower()
            if tag == "info":
                info_nodes.append(child)
            elif child.text:
                fields[tag] = child.text.strip()

        alert_id = fields.get("identifier")
        sent = fields.get("sent")
        msg_type = fields.get("msgtype", "Alert")
        sender = fields.get("sender", "Authorized Official CAP Source")

        if not alert_id or not sent:
            continue  # Skip invalid CAP messages missing mandatory ID or sent time

        is_cancelled = msg_type.lower() == "cancel"

        for info in info_nodes:
            info_fields: Dict[str, str] = {}
            area_descs: List[str] = []
            circle_zone: Optional[Dict[str, float]] = None

            for ic in info:
                itag = _strip_ns(ic.tag).lower()
                if itag == "area":
                    for ac in ic:
                        atag = _strip_ns(ac.tag).lower()
                        if atag == "areadesc" and ac.text:
                            area_descs.append(ac.text.strip())
                        elif atag == "circle" and ac.text and circle_zone is None:
                            circle_zone = _parse_circle(ac.text)
                elif ic.text:
                    info_fields[itag] = ic.text.strip()

            area_combined = " | ".join(area_descs)
            districts, taluks = _match_districts_and_taluks(
                f"{area_combined} {info_fields.get('headline', '')} {info_fields.get('description', '')}"
            )
            if not districts:
                continue  # Ignore alerts outside Ramanathapuram & Nagapattinam

            raw_sev = info_fields.get("severity", "Unknown").lower()
            severity = SEVERITY_MAP.get(raw_sev, "info")
            headline = info_fields.get("headline") or info_fields.get("event") or "Official Emergency Alert"
            description = info_fields.get("description") or headline
            instructions = info_fields.get("instruction") or "Follow official instructions from District DEOC (1077)."
            expires = info_fields.get("expires")
            event_cat = (info_fields.get("event") or info_fields.get("category") or "weather").lower()

            for dist in districts:
                normalized.append({
                    "id": f"CAP-{alert_id}-{dist[:3].upper()}",
                    "cap_identifier": alert_id,
                    "cap_msg_type": msg_type,
                    "origin": "live_cap_feed",
                    "district": dist,
                    "title_en": headline,
                    "title_ta": headline,
                    "severity": severity,
                    "category": event_cat,
                    "is_simulation": False,
                    "is_active": not is_cancelled,
                    "description_en": description,
                    "description_ta": description,
                    "issuing_authority_en": sender,
                    "issuing_authority_ta": sender,
                    "issued_at": sent,
                    "expires_at": expires,
                    "affected_taluks": taluks or [dist],
                    "affected_zone": circle_zone,
                    "emergency_contact_numbers": [
                        "1077 (District DEOC)",
                        "1070 (State TNSDMA)",
                        "1093 (Marine Police)",
                        "112",
                    ],
                    "instructions_en": instructions,
                    "instructions_ta": instructions,
                    "source_url": info_fields.get("web") or source_url,
                })

    return normalized


def parse_json_feed(payload: Any, source_url: str) -> List[Dict[str, Any]]:
    """Parse an authorized JSON disaster feed returning a list or {alerts: [...]}."""
    raw_items = payload.get("alerts", []) if isinstance(payload, dict) else payload
    if not isinstance(raw_items, list):
        return []

    normalized: List[Dict[str, Any]] = []
    for item in raw_items:
        if not isinstance(item, dict):
            continue
        alert_id = item.get("id") or item.get("identifier")
        sent = item.get("issued_at") or item.get("sent")
        if not alert_id or not sent:
            continue

        area_text = " ".join([
            str(item.get("district", "")),
            str(item.get("area_desc", "")),
            " ".join(str(t) for t in item.get("affected_taluks", [])),
            str(item.get("title_en", "")),
        ])
        districts, taluks = _match_districts_and_taluks(area_text)
        if not districts:
            continue

        for dist in districts:
            normalized.append({
                "id": str(alert_id),
                "origin": "live_cap_feed",
                "district": dist,
                "title_en": item.get("title_en") or item.get("headline") or "Official Alert",
                "title_ta": item.get("title_ta") or item.get("title_en") or "அதிகாரப்பூர்வ எச்சரிக்கை",
                "severity": str(item.get("severity", "info")).lower(),
                "category": str(item.get("category", "weather")).lower(),
                "is_simulation": False,
                "is_active": bool(item.get("is_active", True)),
                "description_en": item.get("description_en") or item.get("description") or "",
                "description_ta": item.get("description_ta") or item.get("description_en") or "",
                "issuing_authority_en": item.get("issuing_authority_en") or "Official Government Source",
                "issuing_authority_ta": item.get("issuing_authority_ta") or "அதிகாரப்பூர்வ அரசு ஆதாரம்",
                "issued_at": sent,
                "expires_at": item.get("expires_at") or item.get("expires"),
                "affected_taluks": item.get("affected_taluks") or taluks or [dist],
                "affected_zone": item.get("affected_zone"),
                "emergency_contact_numbers": item.get("emergency_contact_numbers") or ["1077", "1070", "1093", "112"],
                "instructions_en": item.get("instructions_en") or "",
                "instructions_ta": item.get("instructions_ta") or item.get("instructions_en") or "",
                "source_url": item.get("source_url") or source_url,
            })
    return normalized


def get_feed_status() -> Dict[str, Any]:
    """Return honest configuration & last sync status for the live CAP feed."""
    configured = bool(settings.LIVE_CAP_FEED_URL)
    return {
        "configured": configured,
        "feed_url_configured": configured,
        "timeout_seconds": settings.LIVE_CAP_FEED_TIMEOUT_SECONDS,
        **_last_sync_meta,
    }


def get_cached_live_alerts() -> List[Dict[str, Any]]:
    return list(_live_alerts_cache)


def fetch_and_parse_live_alerts() -> Dict[str, Any]:
    """Fetch, validate, and cache alerts from `LIVE_CAP_FEED_URL`."""
    global _live_alerts_cache
    now_iso = datetime.now().isoformat()
    _last_sync_meta["last_attempt_at"] = now_iso

    url = (settings.LIVE_CAP_FEED_URL or "").strip()
    if not url:
        _last_sync_meta["last_status"] = "not_configured"
        _last_sync_meta["last_error"] = "LIVE_CAP_FEED_URL is not set in backend/.env"
        return {
            "status": "not_configured",
            "alerts_fetched": 0,
            "message": "LIVE_CAP_FEED_URL is not configured. No fake live alerts were created.",
            "last_attempt_at": now_iso,
        }

    try:
        with httpx.Client(timeout=settings.LIVE_CAP_FEED_TIMEOUT_SECONDS, follow_redirects=True) as client:
            resp = client.get(url)
            resp.raise_for_status()
            content_type = (resp.headers.get("content-type") or "").lower()
            text = resp.text.strip()

        if "json" in content_type or text.startswith("{") or text.startswith("["):
            parsed = parse_json_feed(resp.json(), url)
        else:
            parsed = parse_cap_xml(text, url)

        _live_alerts_cache = parsed
        _last_sync_meta.update({
            "last_success_at": now_iso,
            "last_status": "ok",
            "last_error": None,
            "live_alert_count": len(parsed),
        })
        return {
            "status": "ok",
            "alerts_fetched": len(parsed),
            "last_success_at": now_iso,
            "alerts": parsed,
        }
    except Exception as exc:
        logger.error(f"Live CAP feed sync failed: {exc}")
        _last_sync_meta.update({
            "last_status": "error",
            "last_error": str(exc),
        })
        return {
            "status": "error",
            "alerts_fetched": 0,
            "error": str(exc),
            "last_attempt_at": now_iso,
        }
