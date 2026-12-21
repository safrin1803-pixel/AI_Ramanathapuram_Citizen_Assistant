from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from datetime import datetime
from app.database import Base

class DisasterAlert(Base):
    __tablename__ = "disaster_alerts"
    
    id = Column(String(100), primary_key=True)  # e.g. "ALT_MONSOON_RMD_2026"
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    severity = Column(String(50), default="moderate")  # "critical", "high", "moderate", "info"
    category = Column(String(100), default="weather")  # "cyclone", "heavy_rainfall", "sea_surge", "heatwave", "general_alert"
    
    description_en = Column(Text, nullable=False)
    description_ta = Column(Text, nullable=False)
    
    issuing_authority_en = Column(String(255), default="District Disaster Management Authority, Ramanathapuram")
    issuing_authority_ta = Column(String(255), default="மாவட்ட பேரிடர் மேலாண்மை ஆணையம், ராமநாதபுரம்")
    
    issued_at = Column(String(50), nullable=False)
    expires_at = Column(String(50), nullable=True)
    district = Column(String(100), default="Ramanathapuram")
    is_active = Column(Boolean, default=True)
    is_simulation = Column(Boolean, default=False)
    
    affected_areas_json = Column(Text, nullable=True)  # JSON list of taluks/coastal regions
    emergency_contact_numbers_json = Column(Text, nullable=True)  # JSON list of numbers e.g. ["1077", "04567-230060"]
    
    instructions_en = Column(Text, nullable=True)
    instructions_ta = Column(Text, nullable=True)
    source_url = Column(String(500), default="https://ramanathapuram.nic.in/disaster-management/")


class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"
    
    id = Column(Integer, primary_key=True, index=True)
    service_name_en = Column(String(255), nullable=False)
    service_name_ta = Column(String(255), nullable=False)
    department_agency = Column(String(255), nullable=False)
    
    phone_number = Column(String(100), nullable=False)
    toll_free = Column(String(50), nullable=True)
    operational_hours = Column(String(50), default="24x7")
    area_coverage = Column(String(100), default="District Wide")
    district = Column(String(100), default="Ramanathapuram")
    priority_order = Column(Integer, default=1)


class DeviceToken(Base):
    """Privacy-conscious device token registration (district/taluk only, no precise GPS stored)."""
    __tablename__ = "device_tokens"

    token = Column(String(512), primary_key=True)
    device_type = Column(String(50), default="android")
    device_id = Column(String(255), nullable=True)
    language = Column(String(10), default="ta")
    user_email = Column(String(255), nullable=True)
    district = Column(String(100), default="Ramanathapuram", index=True)
    taluk = Column(String(100), nullable=True, index=True)
    emergency_opt_in = Column(Boolean, default=True)
    registered_at = Column(String(50), nullable=False)
    last_seen = Column(String(50), nullable=False)
