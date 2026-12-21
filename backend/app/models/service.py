from sqlalchemy import Column, Integer, String, Text, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class GovernmentService(Base):
    __tablename__ = "government_services"
    
    id = Column(String(100), primary_key=True)  # e.g. "SRV_COMMUNITY_CERT", "SRV_INCOME_CERT"
    service_code = Column(String(50), unique=True, index=True, nullable=False)
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    category = Column(String(100), default="certificate")  # certificate, revenue, welfare, license, social_security
    
    department_id = Column(String(100), ForeignKey("departments.id"), nullable=True)
    description_en = Column(Text, nullable=False)
    description_ta = Column(Text, nullable=False)
    
    purpose_en = Column(Text, nullable=True)
    purpose_ta = Column(Text, nullable=True)
    online_steps_json = Column(Text, nullable=True)
    mandatory_documents_json = Column(Text, nullable=True)
    conditional_documents_json = Column(Text, nullable=True)
    physical_application_en = Column(Text, nullable=True)
    physical_application_ta = Column(Text, nullable=True)
    
    required_documents_json = Column(Text, nullable=True)  # JSON list of required documents
    processing_time_days = Column(Integer, default=7)
    official_fee_inr = Column(Float, default=60.0)  # e-Sevai fee standard is ₹60
    
    is_online_available = Column(Boolean, default=True)
    online_portal_url = Column(String(500), default="https://www.tnesevai.tn.gov.in/citizen/")
    offline_office_type = Column(String(150), default="Taluk Office / e-Sevai Centre / e-Gram")
    validity_period = Column(String(100), default="Lifetime / நிரந்தரமானது")
    
    helpline_numbers = Column(String(200), default="1800-425-1333 / 1100")
    source_url = Column(String(500), default="https://www.tnesevai.tn.gov.in/citizen/")
    last_verified_date = Column(String(50), default="2026-10-22")
    data_confidence = Column(String(50), default="verified")
    troubleshooting_next_step_en = Column(Text, nullable=True)
    troubleshooting_next_step_ta = Column(Text, nullable=True)
    
    department = relationship("Department", back_populates="services")
