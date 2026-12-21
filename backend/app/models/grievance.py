from sqlalchemy import Column, Integer, String, Text, Boolean
from app.database import Base

class GrievanceRoute(Base):
    __tablename__ = "grievance_routes"
    
    id = Column(String(100), primary_key=True)  # e.g. "GRV_CM_HELPLINE", "GRV_COLLECTOR_MONDAY"
    channel_name_en = Column(String(255), nullable=False)
    channel_name_ta = Column(String(255), nullable=False)
    authority_name_en = Column(String(255), nullable=False)
    authority_name_ta = Column(String(255), nullable=False)
    
    toll_free_number = Column(String(50), nullable=True)
    alternate_phone = Column(String(100), nullable=True)
    portal_url = Column(String(500), nullable=True)
    submission_method = Column(String(50), default="online")  # "online", "phone", "in_person", "post"
    
    description_en = Column(Text, nullable=False)
    description_ta = Column(Text, nullable=False)
    expected_resolution_days = Column(Integer, default=30)
    
    how_to_submit_en = Column(Text, nullable=True)
    how_to_submit_ta = Column(Text, nullable=True)
    tips_en = Column(Text, nullable=True)
    tips_ta = Column(Text, nullable=True)
    
    office_location = Column(String(255), nullable=True)  # e.g. "Ramanathapuram District Collectorate"
    district = Column(String(100), default="All")
    operational_schedule = Column(String(150), default="All working days / Mondays 10:00 AM")
    is_active = Column(Boolean, default=True)
