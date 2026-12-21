from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import get_db
from app.models.user import User, UserProfile, UserPreference
from app.models.saved import SavedScheme
from app.schemas.profile import (
    FullUserProfileResponse,
    UserProfileUpdate,
    UserPreferenceUpdate,
    UserProfileSchema,
    UserPreferenceSchema
)
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/profile", tags=["User Profile"])

@router.get("", response_model=FullUserProfileResponse)
@router.get("/", response_model=FullUserProfileResponse)
def get_user_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = current_user.profile
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
        
    preference = current_user.preference
    if not preference:
        preference = UserPreference(user_id=current_user.id)
        db.add(preference)
        db.commit()
        db.refresh(preference)
        
    saved_count = db.query(SavedScheme).filter(SavedScheme.user_id == current_user.id).count()
    
    return FullUserProfileResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
        profile=UserProfileSchema.model_validate(profile),
        preference=UserPreferenceSchema.model_validate(preference),
        saved_schemes_count=saved_count,
        created_at=current_user.created_at
    )

@router.patch("", response_model=UserProfileSchema)
@router.patch("/", response_model=UserProfileSchema)
def update_user_profile(
    profile_in: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = current_user.profile
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        
    update_data = profile_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(profile, field, val)
        
    profile.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(profile)
    return profile

@router.patch("/preference", response_model=UserPreferenceSchema)
def update_user_preference(
    pref_in: UserPreferenceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    preference = current_user.preference
    if not preference:
        preference = UserPreference(user_id=current_user.id)
        db.add(preference)
        
    update_data = pref_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(preference, field, val)
        
    preference.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(preference)
    return preference

@router.delete("", status_code=status.HTTP_200_OK)
def delete_user_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Permanently deletes user account, profile, preferences, and associated saved data per privacy requirements."""
    db.delete(current_user)
    db.commit()
    return {"message": "User account and all personal data deleted successfully / கணக்கு மற்றும் அனைத்து தரவுகளும் நிரந்தரமாக நீக்கப்பட்டன"}
