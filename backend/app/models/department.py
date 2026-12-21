from sqlalchemy import Column, Integer, String, Text, Float, Boolean
from sqlalchemy.orm import relationship
from app.database import Base

class Department(Base):
    __tablename__ = "departments"
    
    id = Column(String(100), primary_key=True)  # e.g. "DEPT_AGRI_RMD", "DEPT_FISH_RMD"
    code = Column(String(50), unique=True, index=True, nullable=False)
    name_en = Column(String(255), nullable=False)
    name_ta = Column(String(255), nullable=False)
    category = Column(String(100), nullable=True)  # agriculture, fisheries, revenue, social_welfare, etc.
    
    # Official Contact Info
    head_officer_title_en = Column(String(200), nullable=True)
    head_officer_title_ta = Column(String(200), nullable=True)
    phone_number = Column(String(100), nullable=True)
    email = Column(String(100), nullable=True)
    helpline = Column(String(50), nullable=True)
    
    # Physical Office in Ramanathapuram
    address_en = Column(Text, nullable=True)
    address_ta = Column(Text, nullable=True)
    taluk = Column(String(100), default="Ramanathapuram")
    district = Column(String(100), default="Ramanathapuram")
    pincode = Column(String(20), nullable=True)
    office_hours = Column(String(100), default="10:00 AM - 5:45 PM (Mon - Fri)")
    
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    maps_query_url = Column(String(500), nullable=True)
    official_website = Column(String(500), nullable=True)
    
    services_offered_json = Column(Text, nullable=True)
    source_info = Column(String(500), default="https://ramanathapuram.nic.in/contact-directory/")
    last_verified_date = Column(String(50), default="2026-10-22")
    is_esevai_centre = Column(Boolean, default=False)
    
    # Relationships
    schemes = relationship("Scheme", back_populates="department")
    services = relationship("GovernmentService", back_populates="department")
