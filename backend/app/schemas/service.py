from pydantic import BaseModel
from typing import Optional, List

class ServiceResponse(BaseModel):
    id: str
    service_code: str
    title_en: str
    title_ta: str
    category: str
    department_id: Optional[str] = None
    description_en: str
    description_ta: str
    required_documents_json: Optional[str] = None
    processing_time_days: int
    official_fee_inr: float
    is_online_available: bool
    online_portal_url: Optional[str] = None
    offline_office_type: str
    validity_period: str
    
    class Config:
        from_attributes = True

class DepartmentResponse(BaseModel):
    id: str
    code: str
    name_en: str
    name_ta: str
    category: Optional[str] = None
    head_officer_title_en: Optional[str] = None
    head_officer_title_ta: Optional[str] = None
    phone_number: Optional[str] = None
    email: Optional[str] = None
    helpline: Optional[str] = None
    address_en: Optional[str] = None
    address_ta: Optional[str] = None
    taluk: str
    district: str
    pincode: Optional[str] = None
    office_hours: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    maps_query_url: Optional[str] = None
    official_website: Optional[str] = None
    
    class Config:
        from_attributes = True
