from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class DataImportResponse(BaseModel):
    file_name: str
    file_format: str
    records_processed: int
    records_added: int
    records_updated: int
    records_failed: int
    errors: List[str] = []
    message: str

class CategoryCoverageMetric(BaseModel):
    category: str
    total_schemes: int
    verified_count: int
    active_count: int

class DepartmentCoverageMetric(BaseModel):
    department_name: str
    scheme_count: int

class DataCoverageReport(BaseModel):
    total_schemes: int
    verified_schemes: int
    pending_review_schemes: int
    stale_schemes: int
    active_schemes: int
    categories: List[CategoryCoverageMetric]
    departments: List[DepartmentCoverageMetric]
    total_departments: int
    total_services: int
    total_grievance_routes: int
    active_disaster_alerts: int
    total_emergency_contacts: int
    sources_accessed: List[str]
    inaccessible_sources_notes: List[str]
    report_generated_at: str

class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    action: str
    entity_type: Optional[str] = None
    entity_id: Optional[str] = None
    details_json: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class FeedbackCreate(BaseModel):
    rating: int
    category: str = "general"
    comments: Optional[str] = None

class FeedbackResponse(BaseModel):
    id: int
    rating: int
    category: str
    comments: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True
