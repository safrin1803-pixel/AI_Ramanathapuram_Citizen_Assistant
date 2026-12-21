from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class SchemeEligibilityRuleOut(BaseModel):
    id: Optional[int] = None
    rule_key: str
    operator: str = "eq"
    value: str
    is_mandatory: bool = True
    description_en: str
    description_ta: str

    class Config:
        from_attributes = True

SchemeEligibilityRuleSchema = SchemeEligibilityRuleOut

class SchemeDocumentOut(BaseModel):
    id: Optional[int] = None
    document_name_en: str
    document_name_ta: str
    is_mandatory: bool = True
    issuing_authority_en: Optional[str] = None
    issuing_authority_ta: Optional[str] = None
    how_to_obtain_en: Optional[str] = None
    how_to_obtain_ta: Optional[str] = None
    digital_availability: Optional[str] = "esevai"

    class Config:
        from_attributes = True

SchemeDocumentSchema = SchemeDocumentOut

class SchemeStepOut(BaseModel):
    id: Optional[int] = None
    step_number: int
    title_en: str
    title_ta: str
    description_en: str
    description_ta: str
    action_url: Optional[str] = None

    class Config:
        from_attributes = True

SchemeStepSchema = SchemeStepOut

class SchemeListOut(BaseModel):
    id: str
    slug: str
    official_name_en: str
    name_ta: str
    short_description_en: str
    short_description_ta: str
    category: str
    subcategory: Optional[str] = None
    government_level: str
    financial_benefit_amount: Optional[float] = None
    financial_benefit_currency: Optional[str] = "INR"
    benefit_frequency: Optional[str] = None
    financial_benefit_desc_en: Optional[str] = None
    financial_benefit_desc_ta: Optional[str] = None
    application_method: str
    official_application_url: Optional[str] = None
    official_portal_url: Optional[str] = None
    source_name: Optional[str] = None
    source_url: str
    last_verified_date: str
    verification_status: str
    is_active: bool

    class Config:
        from_attributes = True

SchemeListItemResponse = SchemeListOut

class DepartmentBriefOut(BaseModel):
    id: str
    code: str
    name_en: str
    name_ta: str
    phone_number: Optional[str] = None
    email: Optional[str] = None
    helpline: Optional[str] = None
    taluk: Optional[str] = None
    maps_query_url: Optional[str] = None

    class Config:
        from_attributes = True

class SchemeDetailOut(SchemeListOut):
    department_id: Optional[str] = None
    department: Optional[DepartmentBriefOut] = None
    detailed_description_en: Optional[str] = None
    detailed_description_ta: Optional[str] = None
    target_beneficiaries: Optional[str] = None
    geographic_scope: Optional[str] = "Tamil Nadu"
    non_financial_benefit_en: Optional[str] = None
    non_financial_benefit_ta: Optional[str] = None
    application_fees: Optional[str] = "Free / இலவசம்"
    opening_date: Optional[str] = None
    closing_date: Optional[str] = None
    missing_information_notes: Optional[str] = None
    created_at: Optional[datetime] = None
    eligibility_rules: List[SchemeEligibilityRuleOut] = []
    documents: List[SchemeDocumentOut] = []
    steps: List[SchemeStepOut] = []

    class Config:
        from_attributes = True

SchemeDetailResponse = SchemeDetailOut

class SchemeCreateUpdate(BaseModel):
    id: str
    slug: str
    official_name_en: str
    name_ta: str
    short_description_en: str
    short_description_ta: str
    detailed_description_en: Optional[str] = None
    detailed_description_ta: Optional[str] = None
    category: str
    subcategory: Optional[str] = None
    department_id: Optional[str] = None
    government_level: Optional[str] = "state"
    target_beneficiaries: Optional[str] = None
    geographic_scope: Optional[str] = "Tamil Nadu"
    financial_benefit_amount: Optional[float] = None
    financial_benefit_currency: Optional[str] = "INR"
    benefit_frequency: Optional[str] = None
    financial_benefit_desc_en: Optional[str] = None
    financial_benefit_desc_ta: Optional[str] = None
    non_financial_benefit_en: Optional[str] = None
    non_financial_benefit_ta: Optional[str] = None
    application_method: Optional[str] = "online"
    official_application_url: Optional[str] = None
    official_portal_url: Optional[str] = None
    application_fees: Optional[str] = "Free / இலவசம்"
    opening_date: Optional[str] = None
    closing_date: Optional[str] = None
    source_name: Optional[str] = None
    source_url: str
    last_verified_date: str
    verification_status: Optional[str] = "verified"
    is_active: Optional[bool] = True
    missing_information_notes: Optional[str] = None
    
    eligibility_rules: Optional[List[SchemeEligibilityRuleOut]] = None
    documents: Optional[List[SchemeDocumentOut]] = None
    steps: Optional[List[SchemeStepOut]] = None
