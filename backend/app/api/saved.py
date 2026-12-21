from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app.models.saved import SavedScheme, UserActionChecklist
from app.models.scheme import Scheme
from app.models.user import User
from app.core.dependencies import get_current_user
from app.schemas.scheme import SchemeListOut
from app.schemas.common import ChecklistItemCreate, ChecklistItemOut

router = APIRouter(prefix="/saved", tags=["Saved Schemes & Action Planner"])

@router.get("", response_model=List[SchemeListOut])
def get_user_saved_schemes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve schemes bookmarked by the authenticated citizen."""
    saved_records = db.query(SavedScheme).filter(SavedScheme.user_id == current_user.id).all()
    scheme_ids = [s.scheme_id for s in saved_records]
    if not scheme_ids:
        return []
    return db.query(Scheme).filter(Scheme.id.in_(scheme_ids)).all()

@router.post("/{scheme_id}")
def save_scheme_for_user(
    scheme_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Bookmark a scheme to the user's dashboard and initialize its default checklist."""
    scheme = db.query(Scheme).filter((Scheme.id == scheme_id) | (Scheme.slug == scheme_id)).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
        
    existing = db.query(SavedScheme).filter(
        SavedScheme.user_id == current_user.id,
        SavedScheme.scheme_id == scheme.id
    ).first()
    
    if existing:
        return {"message": "Scheme already saved"}
        
    saved = SavedScheme(user_id=current_user.id, scheme_id=scheme.id)
    db.add(saved)
    
    # Initialize action checklist items from scheme documents & steps
    for doc in scheme.documents:
        item = UserActionChecklist(
            user_id=current_user.id,
            scheme_id=scheme.id,
            item_type="document",
            item_identifier=doc.document_name_en,
            item_title_en=f"Prepare: {doc.document_name_en}",
            item_title_ta=f"தயார் செய்ய: {doc.document_name_ta}",
            is_completed=False
        )
        db.add(item)
        
    for step in scheme.steps:
        item = UserActionChecklist(
            user_id=current_user.id,
            scheme_id=scheme.id,
            item_type="step",
            item_identifier=f"step_{step.step_number}",
            item_title_en=f"Step {step.step_number}: {step.title_en}",
            item_title_ta=f"படி {step.step_number}: {step.title_ta}",
            is_completed=False
        )
        db.add(item)
        
    db.commit()
    return {"message": "Scheme saved and checklist generated"}

@router.delete("/{scheme_id}")
def unsave_scheme_for_user(
    scheme_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove a scheme from saved bookmarks."""
    scheme = db.query(Scheme).filter((Scheme.id == scheme_id) | (Scheme.slug == scheme_id)).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
        
    saved = db.query(SavedScheme).filter(
        SavedScheme.user_id == current_user.id,
        SavedScheme.scheme_id == scheme.id
    ).first()
    
    if saved:
        db.delete(saved)
        # Also clean up checklist
        db.query(UserActionChecklist).filter(
            UserActionChecklist.user_id == current_user.id,
            UserActionChecklist.scheme_id == scheme.id
        ).delete()
        db.commit()
        
    return {"message": "Scheme removed from saved list"}

@router.get("/checklist", response_model=List[ChecklistItemOut])
def get_user_checklist(
    scheme_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve action checklist items across all saved schemes or for a specific scheme."""
    query = db.query(UserActionChecklist).filter(UserActionChecklist.user_id == current_user.id)
    if scheme_id:
        query = query.filter(UserActionChecklist.scheme_id == scheme_id)
    return query.all()

@router.patch("/checklist/{item_id}/toggle", response_model=ChecklistItemOut)
def toggle_checklist_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Toggle completed status of a document or step in the citizen's checklist."""
    item = db.query(UserActionChecklist).filter(
        UserActionChecklist.id == item_id,
        UserActionChecklist.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Checklist item not found")
        
    item.is_completed = not item.is_completed
    item.completed_at = datetime.utcnow() if item.is_completed else None
    db.commit()
    db.refresh(item)
    return item
