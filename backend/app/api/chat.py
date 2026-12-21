from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
import json

from app.database import get_db
from app.models.chat import ChatSession, ChatMessage
from app.models.user import User
from app.core.dependencies import get_optional_current_user
from app.schemas.chat import (
    ChatMessageRequest, ChatMessageResponse,
    ChatSessionOut, ChatHistoryMessageOut
)
from app.services.ai_rag_service import process_citizen_query

router = APIRouter(prefix="/chat", tags=["AI Citizen Assistant"])

@router.get("/provider-status")
def get_chat_provider_status():
    """Return honest, non-secret status of all configured LLM providers."""
    from app.services.llm_provider import get_llm_status
    return get_llm_status()

@router.post("/message", response_model=ChatMessageResponse)
async def send_chat_message(
    payload: ChatMessageRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """
    Process citizen query via the Tamil-first AI/RAG engine.
    Retrieves grounded context, executes LLM or rule-based fallback,
    and returns citations, follow-up suggestions, and audio-synthesis text.
    """
    user_id = current_user.id if current_user else None
    profile = current_user.profile if current_user else None
    
    # Resolve or create session
    session_id = payload.session_id
    session = None
    if session_id:
        session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
        
    if not session:
        session_id = str(uuid.uuid4())
        # Use first 35 chars of question as title
        preview_title = payload.message[:35] + ("..." if len(payload.message) > 35 else "")
        session = ChatSession(
            id=session_id,
            user_id=user_id,
            title=preview_title
        )
        db.add(session)
        db.commit()
        
    # Record User Message
    user_msg = ChatMessage(
        session_id=session.id,
        role="user",
        content=payload.message
    )
    db.add(user_msg)
    db.commit()
    
    # Process conversational RAG
    lang_mode = payload.language_mode or (current_user.preference.response_language if current_user and current_user.preference else "match_input")
    interface_lang = payload.interface_language or (current_user.preference.interface_language if current_user and current_user.preference else "ta")
    
    response = await process_citizen_query(
        db=db,
        query=payload.message,
        session_id=session.id,
        language_mode=lang_mode,
        interface_lang=interface_lang,
        profile=profile,
        district=payload.district or (profile.district if profile and profile.district else "Ramanathapuram")
    )
    
    # Record Assistant Response
    asst_msg = ChatMessage(
        session_id=session.id,
        role="assistant",
        content=response.content,
        language_detected=response.response_language,
        sources_json=json.dumps([s.model_dump() for s in response.sources], ensure_ascii=False),
        suggested_questions_json=json.dumps(response.suggested_questions, ensure_ascii=False)
    )
    db.add(asst_msg)
    db.commit()
    
    return response

@router.get("/sessions", response_model=List[ChatSessionOut])
def get_user_chat_sessions(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve chat sessions for the logged-in citizen."""
    if not current_user:
        return []
    return db.query(ChatSession).filter(ChatSession.user_id == current_user.id).order_by(ChatSession.updated_at.desc()).all()

@router.get("/sessions/{session_id}/messages", response_model=List[ChatHistoryMessageOut])
def get_session_messages(
    session_id: str,
    db: Session = Depends(get_db)
):
    """Get message history for a specific conversation session."""
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")
    return session.messages

@router.delete("/sessions/{session_id}")
def delete_chat_session(
    session_id: str,
    db: Session = Depends(get_db)
):
    """Delete a chat session and its associated messages."""
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")
    db.delete(session)
    db.commit()
    return {"message": "Chat session cleared"}
