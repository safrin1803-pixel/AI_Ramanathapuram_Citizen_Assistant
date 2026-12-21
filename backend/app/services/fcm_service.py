"""
Firebase Cloud Messaging (FCM) Adapter.

Safely dispatches real push notifications when:
  1. `firebase-admin` package is installed, AND
  2. `FIREBASE_CREDENTIALS_PATH` points to a valid service-account JSON file.

When either requirement is missing, it NEVER fabricates successful delivery —
it returns an honest `simulated_local_log` result with the exact missing dependency.
"""
import importlib.util
import logging
import os
from pathlib import Path
from typing import Any, Dict, Optional

from app.config import settings, BASE_DIR

logger = logging.getLogger(__name__)

_firebase_app = None
_firebase_init_error: Optional[str] = None


def _resolve_credentials_path() -> Optional[Path]:
    raw = (settings.FIREBASE_CREDENTIALS_PATH or "").strip()
    if not raw:
        return None
    p = Path(raw)
    if not p.is_absolute():
        p = (BASE_DIR / raw).resolve()
    return p


def get_fcm_status() -> Dict[str, Any]:
    """Return honest live status of Firebase Cloud Messaging configuration."""
    sdk_installed = importlib.util.find_spec("firebase_admin") is not None
    cred_path = _resolve_credentials_path()
    credentials_found = bool(cred_path and cred_path.exists() and cred_path.is_file())

    android_google_services = (
        BASE_DIR.parent / "frontend" / "android" / "app" / "google-services.json"
    ).exists()

    if sdk_installed and credentials_found and _firebase_init_error is None:
        mode = "firebase_fcm"
        reason = "Firebase Admin SDK and service-account credentials are available."
    elif not sdk_installed and not credentials_found:
        mode = "simulated_local_log"
        reason = "Install `firebase-admin` and set FIREBASE_CREDENTIALS_PATH in backend/.env."
    elif not sdk_installed:
        mode = "simulated_local_log"
        reason = "`firebase-admin` Python package is not installed (`pip install firebase-admin`)."
    elif not credentials_found:
        mode = "simulated_local_log"
        reason = "FIREBASE_CREDENTIALS_PATH is not set or file does not exist."
    else:
        mode = "simulated_local_log"
        reason = f"Firebase initialization error: {_firebase_init_error}"

    return {
        "configured": mode == "firebase_fcm",
        "mode": mode,
        "sdk_installed": sdk_installed,
        "credentials_found": credentials_found,
        "android_google_services_present": android_google_services,
        "reason": reason,
    }


def _ensure_firebase_initialized():
    global _firebase_app, _firebase_init_error
    if _firebase_app is not None:
        return _firebase_app

    status = get_fcm_status()
    if not (status["sdk_installed"] and status["credentials_found"]):
        return None

    try:
        import firebase_admin
        from firebase_admin import credentials

        if firebase_admin._apps:
            _firebase_app = firebase_admin.get_app()
            return _firebase_app

        cred_path = _resolve_credentials_path()
        cred = credentials.Certificate(str(cred_path))
        _firebase_app = firebase_admin.initialize_app(cred)
        _firebase_init_error = None
        logger.info("Firebase Admin SDK initialized successfully.")
        return _firebase_app
    except Exception as exc:
        _firebase_init_error = str(exc)
        logger.error(f"Failed to initialize Firebase Admin SDK: {exc}")
        return None


def send_fcm_push(
    token: str,
    title: str,
    body: str,
    data: Optional[Dict[str, str]] = None,
    channel_id: str = "disaster_alerts",
    high_priority: bool = True,
) -> Dict[str, Any]:
    """
    Send a single FCM notification to a registered Android/iOS/Web device token.
    Falls back honestly to simulated logging if FCM is not configured.
    """
    app_instance = _ensure_firebase_initialized()
    if app_instance is None:
        status = get_fcm_status()
        return {
            "sent": False,
            "delivery_mode": "simulated_local_log",
            "status": "simulated_dispatch_logged",
            "reason": status["reason"],
            "message_id": None,
        }

    try:
        from firebase_admin import messaging

        str_data = {str(k): str(v) for k, v in (data or {}).items()}
        message = messaging.Message(
            token=token,
            notification=messaging.Notification(title=title, body=body),
            data=str_data,
            android=messaging.AndroidConfig(
                priority="high" if high_priority else "normal",
                notification=messaging.AndroidNotification(
                    channel_id=channel_id,
                    priority="max" if high_priority else "default",
                ),
            ),
        )
        msg_id = messaging.send(message, app=app_instance)
        return {
            "sent": True,
            "delivery_mode": "firebase_fcm",
            "status": "fcm_sent",
            "message_id": msg_id,
            "reason": None,
        }
    except Exception as exc:
        logger.error(f"FCM send failed for token prefix {token[:10]}...: {exc}")
        return {
            "sent": False,
            "delivery_mode": "firebase_fcm",
            "status": "fcm_failed",
            "message_id": None,
            "reason": str(exc),
        }
