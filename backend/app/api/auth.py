from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import get_db
from app.models.user import User, UserProfile, UserPreference
from app.schemas.auth import UserRegister, UserLogin, Token, UserResponse
from app.services.auth_service import get_password_hash, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register_user(user_in: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered / இந்த மின்னஞ்சல் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது"
        )
        
    hashed_pwd = get_password_hash(user_in.password)
    user = User(
        email=user_in.email.lower(),
        full_name=user_in.full_name,
        hashed_password=hashed_pwd,
        role="citizen"
    )
    db.add(user)
    db.flush()
    
    profile = UserProfile(user_id=user.id, district="Ramanathapuram", state="Tamil Nadu")
    preference = UserPreference(
        user_id=user.id,
        interface_language=user_in.interface_language or "ta",
        response_language=user_in.response_language or "match_input"
    )
    db.add(profile)
    db.add(preference)
    db.commit()
    db.refresh(user)
    
    token = create_access_token(data={"sub": user.email, "user_id": user.id, "role": user.role})
    return Token(
        access_token=token,
        role=user.role,
        user_id=user.id,
        full_name=user.full_name,
        email=user.email
    )

@router.post("/login", response_model=Token)
def login_user(user_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_in.email.lower()).first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password / தவறான மின்னஞ்சல் அல்லது கடவுச்சொல்",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive / கணக்கு முடக்கப்பட்டுள்ளது"
        )
        
    token = create_access_token(data={"sub": user.email, "user_id": user.id, "role": user.role})
    return Token(
        access_token=token,
        role=user.role,
        user_id=user.id,
        full_name=user.full_name,
        email=user.email
    )

@router.post("/logout")
def logout():
    return {"message": "Logged out successfully / வெற்றிகரமாக வெளியேறிவிட்டீர்கள்"}

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/profile")
def update_profile_via_auth(
    payload: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = current_user.profile
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        
    for k, v in payload.items():
        if hasattr(profile, k):
            setattr(profile, k, v)
            
    db.commit()
    db.refresh(profile)
    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "taluk": profile.taluk,
        "district": profile.district,
        "state": profile.state,
        "occupation": profile.occupation,
        "annual_income": profile.annual_income,
        "has_patta_land": profile.has_patta_land,
        "gender": profile.gender,
        "age": profile.age
    }

@router.get("/profile")
def get_profile_via_auth(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = current_user.profile
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "taluk": profile.taluk,
        "district": profile.district,
        "state": profile.state,
        "occupation": profile.occupation,
        "annual_income": profile.annual_income,
        "has_patta_land": profile.has_patta_land,
        "gender": profile.gender,
        "age": profile.age
    }
