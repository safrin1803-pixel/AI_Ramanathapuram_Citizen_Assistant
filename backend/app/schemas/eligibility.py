from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any, Union

class RuleMatchEvaluation(BaseModel):
    rule_key: str
    description_en: str
    description_ta: str
    status: str = "matched"  # "matched", "unmatched", "missing_info"
    required_value: str = ""
    user_value: Optional[Any] = None
    reason_en: str = ""
    reason_ta: str = ""

class SchemeEligibilityResult(BaseModel):
    scheme_id: str
    slug: Optional[str] = ""
    official_name_en: str
    name_ta: str
    category: str
    status: str  # "eligible" | "needs_info" | "ineligible"
    status_label_en: str = "Potentially eligible"
    status_label_ta: str = "பயன்பெற வாய்ப்புள்ளது"
    match_percentage: int = 100
    matched_conditions: List[Union[RuleMatchEvaluation, str]] = []
    missing_conditions: List[Union[RuleMatchEvaluation, str]] = []
    missing_fields: List[str] = []
    unmatched_conditions: List[Union[RuleMatchEvaluation, str]] = []
    why_recommended_en: Optional[str] = ""
    why_recommended_ta: Optional[str] = ""
    next_step_en: Optional[str] = ""
    next_step_ta: Optional[str] = ""
    next_steps_en: List[str] = []
    next_steps_ta: List[str] = []
    source_url: Optional[str] = ""
    last_verified_date: Optional[str] = ""
    official_application_url: Optional[str] = None
    official_disclaimer_en: str = "Final eligibility, sanction, and fund disbursements are determined solely by the responsible Government Department after statutory verification of original records."
    official_disclaimer_ta: str = "இறுதித் தகுதி, அனுமதி மற்றும் நிதி வழங்குதல் ஆகியவை உரிய அரசுத் துறையினரால் அசல் ஆவணங்களை ஆய்வு செய்த பிறகே முடிவு செய்யப்படும்."

class EligibilityCheckRequest(BaseModel):
    scheme_id: Optional[str] = None
    category: Optional[str] = None
    user_profile: Optional[Dict[str, Any]] = None

class BatchEligibilityResponse(BaseModel):
    total_evaluated: int = 0
    eligible_count: int = 0
    needs_info_count: int = 0
    ineligible_count: int = 0
    results: List[SchemeEligibilityResult] = []

# Aliases
SchemeEligibilityEvaluation = SchemeEligibilityResult
EligibilityRuleMatch = RuleMatchEvaluation
EligibilitySummaryResponse = BatchEligibilityResponse
