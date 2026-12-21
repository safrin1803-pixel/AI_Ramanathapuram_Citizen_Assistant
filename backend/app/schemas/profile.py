from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class UserPreferenceSchema(BaseModel):
    interface_language: str = "ta"
    response_language: str = "match_input"
    auto_read_aloud: bool = False
    hands_free_mode: bool = False
    speech_voice_rate: float = 1.0
    
    class Config:
        from_attributes = True

class UserPreferenceUpdate(BaseModel):
    interface_language: Optional[str] = None
    response_language: Optional[str] = None
    auto_read_aloud: Optional[bool] = None
    hands_free_mode: Optional[bool] = None
    speech_voice_rate: Optional[float] = None

class UserProfileSchema(BaseModel):
    state: str = "Tamil Nadu"
    district: str = "Ramanathapuram"
    taluk: Optional[str] = None
    village_or_town: Optional[str] = None
    area_type: str = "rural"
    
    age: Optional[int] = None
    gender: Optional[str] = None
    occupation: Optional[str] = None
    
    is_student: bool = False
    education_level: Optional[str] = None
    
    community: Optional[str] = None
    annual_income: Optional[float] = None
    
    is_disabled: bool = False
    disability_percentage: Optional[float] = None
    
    has_patta_land: bool = False
    land_area_acres: Optional[float] = None
    farmer_type: Optional[str] = None
    
    is_marine_fisherman: bool = False
    has_fishing_vessel: bool = False
    vessel_type: Optional[str] = None
    has_biometric_id: bool = False
    
    marital_status: Optional[str] = None
    is_women_head_of_family: bool = False
    
    class Config:
        from_attributes = True

class UserProfileUpdate(BaseModel):
    state: Optional[str] = None
    district: Optional[str] = None
    taluk: Optional[str] = None
    village_or_town: Optional[str] = None
    area_type: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    occupation: Optional[str] = None
    is_student: Optional[bool] = None
    education_level: Optional[str] = None
    community: Optional[str] = None
    annual_income: Optional[float] = None
    is_disabled: Optional[bool] = None
    disability_percentage: Optional[float] = None
    has_patta_land: Optional[bool] = None
    land_area_acres: Optional[float] = None
    farmer_type: Optional[str] = None
    is_marine_fisherman: Optional[bool] = None
    has_fishing_vessel: Optional[bool] = None
    vessel_type: Optional[str] = None
    has_biometric_id: Optional[bool] = None
    marital_status: Optional[str] = None
    is_women_head_of_family: Optional[bool] = None

class FullUserProfileResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    profile: Optional[UserProfileSchema] = None
    preference: Optional[UserPreferenceSchema] = None
    saved_schemes_count: int = 0
    created_at: datetime
