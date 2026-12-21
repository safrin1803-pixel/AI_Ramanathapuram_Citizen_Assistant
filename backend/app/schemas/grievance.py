from pydantic import BaseModel
from typing import Optional

class GrievanceRouteResponse(BaseModel):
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
    operational_schedule: str
    is_active: bool
    
    class Config:
        from_attributes = True
