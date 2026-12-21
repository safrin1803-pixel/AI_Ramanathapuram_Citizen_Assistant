from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class ChatMessageCreate(BaseModel):
    message: str
    session_id: Optional[str] = None
    language_mode: Optional[str] = "match_input"
    preferred_response_language: Optional[str] = None
    interface_language: Optional[str] = "ta"
    district: Optional[str] = "Ramanathapuram"
    voice_input_lang: Optional[str] = None

ChatMessageRequest = ChatMessageCreate

class SourceCitation(BaseModel):
    scheme_id: Optional[str] = None
    title_en: str
    title_ta: str
    source_url: str
    official_portal_url: Optional[str] = None
    last_verified_date: str
    confidence: Optional[str] = "verified"
    department: Optional[str] = None
    category: Optional[str] = None

ChatSourceCitation = SourceCitation

class ChatResponse(BaseModel):
    session_id: str
    message_id: Optional[int] = None
    role: str = "assistant"
    content: str
    reply: Optional[str] = None
    reply_ta: Optional[str] = None
    reply_en: Optional[str] = None
    language_detected: str
    response_language: Optional[str] = "ta"
    response_language_used: Optional[str] = "ta"
    sources: List[SourceCitation] = []
    suggested_questions: List[str] = []
    has_audio_speech: bool = True
    speech_text: Optional[str] = None
    matched_scheme_slugs: List[str] = []

ChatMessageResponse = ChatResponse

class ChatHistoryMessageOut(BaseModel):
    id: int
    session_id: str
    role: str
    content: str
    language_detected: Optional[str] = "ta"
    sources_json: Optional[str] = None
    suggested_questions_json: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ChatSessionResponse(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: int = 0

    class Config:
        from_attributes = True

ChatSessionOut = ChatSessionResponse
