from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class DepartmentOut(BaseModel):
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
    taluk: Optional[str] = "Ramanathapuram"
    district: Optional[str] = "Ramanathapuram"
    pincode: Optional[str] = None
    office_hours: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    maps_query_url: Optional[str] = None
    official_website: Optional[str] = None
    services_offered_json: Optional[str] = None
    source_info: Optional[str] = None
    last_verified_date: Optional[str] = None
    is_esevai_centre: Optional[bool] = False
    distance_km: Optional[float] = None

    class Config:
        from_attributes = True

class GovernmentServiceOut(BaseModel):
    id: str
    service_code: str
    title_en: str
    title_ta: str
    category: str
    department_id: Optional[str] = None
    description_en: str
    description_ta: str
    purpose_en: Optional[str] = None
    purpose_ta: Optional[str] = None
    online_steps_json: Optional[str] = None
    mandatory_documents_json: Optional[str] = None
    conditional_documents_json: Optional[str] = None
    physical_application_en: Optional[str] = None
    physical_application_ta: Optional[str] = None
    required_documents_json: Optional[str] = None
    processing_time_days: int
    official_fee_inr: float
    is_online_available: bool
    online_portal_url: Optional[str] = None
    offline_office_type: Optional[str] = None
    validity_period: Optional[str] = None
    helpline_numbers: Optional[str] = None
    source_url: Optional[str] = None
    last_verified_date: Optional[str] = None
    data_confidence: Optional[str] = None
    troubleshooting_next_step_en: Optional[str] = None
    troubleshooting_next_step_ta: Optional[str] = None

    class Config:
        from_attributes = True

class DisasterAlertOut(BaseModel):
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

class EmergencyContactOut(BaseModel):
    id: int
    service_name_en: str
    service_name_ta: str
    department_agency: str
    phone_number: str
    toll_free: Optional[str] = None
    operational_hours: str
    area_coverage: str
    district: Optional[str] = "Ramanathapuram"
    priority_order: int

    class Config:
        from_attributes = True

class GrievanceRouteOut(BaseModel):
    id: str
    channel_name_en: str
    channel_name_ta: str
    authority_name_en: str
    authority_name_ta: str
    toll_free_number: Optional[str] = None
    alternate_phone: Optional[str] = None
    portal_url: Optional[str] = None
    submission_method: str
    description_en: str
    description_ta: str
    expected_resolution_days: int
    how_to_submit_en: Optional[str] = None
    how_to_submit_ta: Optional[str] = None
    tips_en: Optional[str] = None
    tips_ta: Optional[str] = None
    office_location: Optional[str] = None
    district: Optional[str] = "All"
    operational_schedule: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True

class SavedSchemeOut(BaseModel):
    id: int
    scheme_id: str
    saved_at: datetime
    notes: Optional[str] = None

    class Config:
        from_attributes = True

class ChecklistItemCreate(BaseModel):
    scheme_id: str
    item_type: str = "document"
    item_identifier: str
    item_title_en: str
    item_title_ta: str

class ChecklistItemOut(BaseModel):
    id: int
    scheme_id: str
    item_type: str
    item_identifier: str
    item_title_en: str
    item_title_ta: str
    is_completed: bool
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class FeedbackCreate(BaseModel):
    rating: int
    category: Optional[str] = "general"
    comments: Optional[str] = None

class FeedbackOut(BaseModel):
    id: int
    rating: int
    category: str
    comments: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
