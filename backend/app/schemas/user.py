from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class UserRegister(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    interface_language: Optional[str] = "ta"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    full_name: str
    role: str
    interface_language: str

class UserProfileBase(BaseModel):
    state: Optional[str] = "Tamil Nadu"
    district: Optional[str] = "Ramanathapuram"
    taluk: Optional[str] = None
    village_or_town: Optional[str] = None
    area_type: Optional[str] = "rural"
    age: Optional[int] = None
    gender: Optional[str] = None
    occupation: Optional[str] = None
    is_student: Optional[bool] = False
    education_level: Optional[str] = None
    community: Optional[str] = None
    annual_income: Optional[float] = None
    is_disabled: Optional[bool] = False
    disability_percentage: Optional[float] = None
    has_patta_land: Optional[bool] = False
    land_area_acres: Optional[float] = None
    farmer_type: Optional[str] = None
    is_marine_fisherman: Optional[bool] = False
    has_fishing_vessel: Optional[bool] = False
    vessel_type: Optional[str] = None
    has_biometric_id: Optional[bool] = False
    marital_status: Optional[str] = None
    is_women_head_of_family: Optional[bool] = False

class UserProfileUpdate(UserProfileBase):
    pass

class UserProfileOut(UserProfileBase):
    id: int
    user_id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class UserPreferenceBase(BaseModel):
    interface_language: Optional[str] = "ta"
    response_language: Optional[str] = "match_input"
    auto_read_aloud: Optional[bool] = False
    hands_free_mode: Optional[bool] = False
    speech_voice_rate: Optional[float] = 1.0

class UserPreferenceUpdate(UserPreferenceBase):
    pass

class UserPreferenceOut(UserPreferenceBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    role: str
    is_active: bool
    created_at: datetime
    profile: Optional[UserProfileOut] = None
    preference: Optional[UserPreferenceOut] = None

    class Config:
        from_attributes = True
