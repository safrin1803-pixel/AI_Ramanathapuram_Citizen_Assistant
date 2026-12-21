from pydantic import BaseModel
from typing import Optional, List

class DisasterAlertResponse(BaseModel):
    id: str
    title_en: str
    title_ta: str
    severity: str
    category: str
    description_en: str
    description_ta: str
    issuing_authority_en: str
    issuing_authority_ta: str
    issued_at: str
    expires_at: Optional[str] = None
    is_active: bool
    affected_areas_json: Optional[str] = None
    emergency_contact_numbers_json: Optional[str] = None
    instructions_en: Optional[str] = None
    instructions_ta: Optional[str] = None
    source_url: str
    
    class Config:
        from_attributes = True

class EmergencyContactResponse(BaseModel):
    id: int
    service_name_en: str
    service_name_ta: str
    department_agency: str
    phone_number: str
    toll_free: Optional[str] = None
    operational_hours: str
    area_coverage: str
    priority_order: int
    
    class Config:
        from_attributes = True
