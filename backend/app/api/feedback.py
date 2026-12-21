from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.audit import Feedback
from app.models.user import User
from app.core.dependencies import get_optional_current_user, get_current_admin_user
from app.schemas.common import FeedbackCreate, FeedbackOut

router = APIRouter(prefix="/feedback", tags=["Citizen Feedback"])

@router.post("", response_model=FeedbackOut)
def submit_feedback(
    payload: FeedbackCreate,
    current_user: User = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """Submit rating and feedback regarding scheme information accuracy or translation quality."""
    fb = Feedback(
        user_id=current_user.id if current_user else None,
        rating=payload.rating,
        category=payload.category or "general",
        comments=payload.comments
    )
    db.add(fb)
    db.commit()
    db.refresh(fb)
    return fb

@router.get("", response_model=List[FeedbackOut])
def get_all_feedback(
    admin_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Admin-only endpoint to inspect citizen feedback."""
    return db.query(Feedback).order_by(Feedback.created_at.desc()).all()
