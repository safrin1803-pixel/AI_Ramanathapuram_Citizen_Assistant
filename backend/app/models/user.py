from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="citizen")  # "citizen" or "admin"
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    preference = relationship("UserPreference", back_populates="user", uselist=False, cascade="all, delete-orphan")
    saved_schemes = relationship("SavedScheme", back_populates="user", cascade="all, delete-orphan")
    checklist_items = relationship("UserActionChecklist", back_populates="user", cascade="all, delete-orphan")
    chat_sessions = relationship("ChatSession", back_populates="user", cascade="all, delete-orphan")


class UserProfile(Base):
    __tablename__ = "user_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    state = Column(String(100), default="Tamil Nadu")
    district = Column(String(100), default="Ramanathapuram")
    taluk = Column(String(100), nullable=True)  # Ramanathapuram, Rameswaram, Paramakudi, Mudukulathur, Kadaladi, Kamuthi, Thiruvadanai, Kilakarai, Rajasingamangalam
    village_or_town = Column(String(150), nullable=True)
    area_type = Column(String(50), default="rural")  # "rural" or "urban"
    
    age = Column(Integer, nullable=True)
    gender = Column(String(20), nullable=True)  # "male", "female", "transgender", "other"
    occupation = Column(String(100), nullable=True)  # "farmer", "fisherman", "student", "self_employed", "unemployed", "senior_citizen", "daily_wage", "artisan", "other"
    
    is_student = Column(Boolean, default=False)
    education_level = Column(String(100), nullable=True)  # "school_primary", "school_secondary", "higher_secondary", "diploma", "undergraduate", "postgraduate", "uneducated"
    
    community = Column(String(50), nullable=True)  # "OC", "BC", "MBC", "SC", "ST", "Minority"
    annual_income = Column(Float, nullable=True)
    
    is_disabled = Column(Boolean, default=False)
    disability_percentage = Column(Float, nullable=True)
    
    # Agricultural specific
    has_patta_land = Column(Boolean, default=False)
    land_area_acres = Column(Float, nullable=True)
    farmer_type = Column(String(50), nullable=True)  # "marginal", "small", "large", "tenant"
    
    # Fisheries specific
    is_marine_fisherman = Column(Boolean, default=False)
    has_fishing_vessel = Column(Boolean, default=False)
    vessel_type = Column(String(50), nullable=True)  # "mechanized", "motorized", "traditional"
    has_biometric_id = Column(Boolean, default=False)
    
    marital_status = Column(String(50), nullable=True)  # "single", "married", "widow", "deserted", "divorced"
    is_women_head_of_family = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="profile")


class UserPreference(Base):
    __tablename__ = "user_preferences"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    interface_language = Column(String(10), default="ta")  # "ta" or "en"
    response_language = Column(String(20), default="match_input")  # "match_input", "ta", "en", "interface"
    auto_read_aloud = Column(Boolean, default=False)
    hands_free_mode = Column(Boolean, default=False)
    speech_voice_rate = Column(Float, default=1.0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="preference")
