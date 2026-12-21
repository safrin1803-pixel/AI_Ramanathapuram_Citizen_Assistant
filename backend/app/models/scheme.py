from sqlalchemy import Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class Scheme(Base):
    __tablename__ = "schemes"
    
    id = Column(String(100), primary_key=True)  # e.g. "TN_KMUT_001", "PM_KISAN_001"
    slug = Column(String(150), unique=True, index=True, nullable=False)
    
    # Names and Titles
    official_name_en = Column(String(300), nullable=False)
    name_ta = Column(String(300), nullable=False)
    short_description_en = Column(Text, nullable=False)
    short_description_ta = Column(Text, nullable=False)
    detailed_description_en = Column(Text, nullable=True)
    detailed_description_ta = Column(Text, nullable=True)
    
    # Classifications
    category = Column(String(100), index=True, nullable=False)  
    # e.g. "agriculture", "fisheries", "women_child", "education", "employment", "pensions", "health", "housing", "social_welfare", "esevai"
    subcategory = Column(String(100), nullable=True)
    department_id = Column(String(100), ForeignKey("departments.id"), nullable=True)
    government_level = Column(String(50), default="state")  # "central", "state", "district"
    
    # Beneficiary & Geography JSON/Strings
    target_beneficiaries = Column(Text, nullable=True)  # JSON string or comma-separated list
    geographic_scope = Column(String(200), default="Tamil Nadu")  # "All India", "Tamil Nadu", "Ramanathapuram Only"
    
    # Benefit Details
    financial_benefit_amount = Column(Float, nullable=True)
    financial_benefit_currency = Column(String(10), default="INR")
    benefit_frequency = Column(String(50), nullable=True)  # "monthly", "annual", "one_time", "per_hectare", "per_season"
    financial_benefit_desc_en = Column(Text, nullable=True)
    financial_benefit_desc_ta = Column(Text, nullable=True)
    non_financial_benefit_en = Column(Text, nullable=True)
    non_financial_benefit_ta = Column(Text, nullable=True)
    
    # Application Procedure
    application_method = Column(String(50), default="online")  # "online", "offline", "esevai", "both"
    official_application_url = Column(String(500), nullable=True)
    official_portal_url = Column(String(500), nullable=True)
    application_fees = Column(String(200), default="Free / இலவசம்")
    opening_date = Column(String(50), nullable=True)
    closing_date = Column(String(50), nullable=True)
    
    # Verification & Source Integrity
    source_name = Column(String(255), nullable=True)
    source_url = Column(String(500), nullable=False)
    last_verified_date = Column(String(50), nullable=False)  # ISO Date e.g. "2026-10-22"
    verification_status = Column(String(50), default="verified")  # "verified", "pending_review", "stale", "discontinued"
    is_active = Column(Boolean, default=True)
    missing_information_notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    department = relationship("Department", back_populates="schemes")
    eligibility_rules = relationship("SchemeEligibilityRule", back_populates="scheme", cascade="all, delete-orphan")
    documents = relationship("SchemeDocument", back_populates="scheme", cascade="all, delete-orphan")
    steps = relationship("SchemeStep", back_populates="scheme", cascade="all, delete-orphan", order_by="SchemeStep.step_number")
    saved_by = relationship("SavedScheme", back_populates="scheme", cascade="all, delete-orphan")


class SchemeEligibilityRule(Base):
    __tablename__ = "scheme_eligibility_rules"
    
    id = Column(Integer, primary_key=True, index=True)
    scheme_id = Column(String(100), ForeignKey("schemes.id", ondelete="CASCADE"), nullable=False)
    
    rule_key = Column(String(100), nullable=False)  
    # e.g.: "min_age", "max_age", "gender", "occupation", "is_student", "education_level", 
    # "max_annual_income", "community", "disability_required", "has_patta_land", "is_marine_fisherman", 
    # "marital_status", "is_women_head_of_family", "district_required"
    operator = Column(String(20), default="eq")  # "eq", "gte", "lte", "in", "bool"
    value = Column(String(255), nullable=False)  # string representation, or JSON
    is_mandatory = Column(Boolean, default=True)
    
    description_en = Column(Text, nullable=False)
    description_ta = Column(Text, nullable=False)
    
    scheme = relationship("Scheme", back_populates="eligibility_rules")


class SchemeDocument(Base):
    __tablename__ = "scheme_documents"
    
    id = Column(Integer, primary_key=True, index=True)
    scheme_id = Column(String(100), ForeignKey("schemes.id", ondelete="CASCADE"), nullable=False)
    
    document_name_en = Column(String(255), nullable=False)
    document_name_ta = Column(String(255), nullable=False)
    is_mandatory = Column(Boolean, default=True)
    issuing_authority_en = Column(String(200), nullable=True)
    issuing_authority_ta = Column(String(200), nullable=True)
    how_to_obtain_en = Column(Text, nullable=True)
    how_to_obtain_ta = Column(Text, nullable=True)
    digital_availability = Column(String(50), default="esevai")  # "esevai", "digilocker", "offline", "online"
    
    scheme = relationship("Scheme", back_populates="documents")


class SchemeStep(Base):
    __tablename__ = "scheme_steps"
    
    id = Column(Integer, primary_key=True, index=True)
    scheme_id = Column(String(100), ForeignKey("schemes.id", ondelete="CASCADE"), nullable=False)
    
    step_number = Column(Integer, nullable=False)
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    description_en = Column(Text, nullable=False)
    description_ta = Column(Text, nullable=False)
    action_url = Column(String(500), nullable=True)
    
    scheme = relationship("Scheme", back_populates="steps")
