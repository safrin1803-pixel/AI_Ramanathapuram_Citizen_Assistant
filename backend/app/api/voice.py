from fastapi import APIRouter
from pydantic import BaseModel
from typing import Dict, Any, List

from app.services.speech_service import detect_language, resolve_target_response_language

router = APIRouter(prefix="/voice", tags=["Voice & Speech Services"])

class DetectLanguageRequest(BaseModel):
    text: str

class DetectLanguageResponse(BaseModel):
    detected_language: str
    target_response_language: str
    is_tamil: bool
    is_english: bool
    is_tanglish: bool

@router.post("/detect-language", response_model=DetectLanguageResponse)
def detect_voice_input_language(payload: DetectLanguageRequest):
    detected = detect_language(payload.text)
    target = resolve_target_response_language(payload.text, "match_input", "ta")
    return DetectLanguageResponse(
        detected_language=detected,
        target_response_language=target,
        is_tamil=detected == "ta",
        is_english=detected == "en",
        is_tanglish=detected == "mixed"
    )

@router.get("/config")
def get_voice_engine_configuration():
    """Returns speech recognition and synthesis configuration recommendations for Tamil & English."""
    return {
        "speech_recognition": {
            "supported_languages": [
                {"code": "ta-IN", "label": "தமிழ் (இந்தியா) / Tamil (India)"},
                {"code": "en-IN", "label": "English (India)"},
                {"code": "en-US", "label": "English (US)"}
            ],
            "default_language": "ta-IN",
            "independent_of_interface": True,
            "provider": "Web Speech API with Backend Fallback Parsing"
        },
        "speech_synthesis": {
            "supported_voices": [
                {"lang": "ta-IN", "label": "Tamil Voice (Google தமிழ் / Tamil India)"},
                {"lang": "en-IN", "label": "English India (Indian Accent)"},
                {"lang": "en-US", "label": "English US"}
            ],
            "default_rate": 1.0,
            "default_pitch": 1.0
        }
    }
