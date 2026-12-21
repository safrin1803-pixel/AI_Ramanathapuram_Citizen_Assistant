from typing import Optional, List, Dict, Any
from app.models.scheme import Scheme, SchemeEligibilityRule
from app.models.user import UserProfile
from app.schemas.eligibility import SchemeEligibilityResult

RULE_FIELD_MAP = {
    "gender": "gender",
    "min_age": "age",
    "max_age": "age",
    "occupation": "occupation",
    "is_student": "is_student",
    "education_level": "education_level",
    "community": "community",
    "max_annual_income": "annual_income",
    "is_disabled": "is_disabled",
    "disability_required": "is_disabled",
    "has_patta_land": "has_patta_land",
    "is_marine_fisherman": "is_marine_fisherman",
    "has_fishing_vessel": "has_fishing_vessel",
    "vessel_type": "vessel_type",
    "has_biometric_id": "has_biometric_id",
    "marital_status": "marital_status",
    "is_women_head_of_family": "is_women_head_of_family",
    "district_required": "district",
    "area_type": "area_type"
}

def evaluate_scheme_eligibility(scheme: Scheme, profile: Optional[UserProfile]) -> SchemeEligibilityResult:
    """
    Intelligent rule-based evaluation of a citizen's profile against a scheme's statutory criteria.
    Status output is one of:
      1. 'eligible' -> Potentially eligible / பயன்பெற வாய்ப்புள்ளது
      2. 'needs_info' -> More information needed / கூடுதல் விவரங்கள் தேவை
      3. 'ineligible' -> Does not currently match / தற்போது பொருந்தவில்லை
    """
    rules = scheme.eligibility_rules
    if not rules:
        return SchemeEligibilityResult(
            scheme_id=scheme.id,
            slug=scheme.slug,
            official_name_en=scheme.official_name_en,
            name_ta=scheme.name_ta,
            category=scheme.category,
            status="eligible",
            status_label_en="Potentially eligible (Universal)",
            status_label_ta="பயன்பெற வாய்ப்புள்ளது (அனைவருக்கும் பொதுவானது)",
            match_percentage=100,
            matched_conditions=["No restrictive eligibility constraints / கட்டுப்பாடற்ற பொது நலத்திட்டம்"],
            missing_conditions=[],
            missing_fields=[],
            unmatched_conditions=[],
            next_steps_en=["Gather proof of address and identity", "Submit application on the official portal or nearest e-Sevai centre"],
            next_steps_ta=["முகவரி மற்றும் அடையாள ஆவணங்களை சேகரிக்கவும்", "அதிகாரப்பூர்வ தளம் அல்லது அருகிலுள்ள இ-சேவை மையத்தில் விண்ணப்பிக்கவும்"],
            official_application_url=scheme.official_application_url
        )
    
    matched_conditions: List[str] = []
    missing_conditions: List[str] = []
    missing_fields: List[str] = []
    unmatched_conditions: List[str] = []
    disqualified = False
    
    total_rules = len(rules)
    matched_count = 0
    
    for rule in rules:
        profile_field = RULE_FIELD_MAP.get(rule.rule_key, rule.rule_key)
        user_val = getattr(profile, profile_field, None) if profile else None
        
        # Check if user value is missing
        if user_val is None or user_val == "":
            if rule.is_mandatory:
                missing_conditions.append(f"{rule.description_en} / {rule.description_ta}")
                missing_fields.append(profile_field)
            continue
            
        is_rule_satisfied = False
        
        # Check rule operations
        if rule.operator == "eq":
            is_rule_satisfied = str(user_val).strip().lower() == str(rule.value).strip().lower()
        elif rule.operator == "gte":
            try:
                is_rule_satisfied = float(user_val) >= float(rule.value)
            except (ValueError, TypeError):
                is_rule_satisfied = False
        elif rule.operator == "lte":
            try:
                is_rule_satisfied = float(user_val) <= float(rule.value)
            except (ValueError, TypeError):
                is_rule_satisfied = False
        elif rule.operator == "bool":
            expected_bool = rule.value.lower() in ("true", "1", "yes")
            is_rule_satisfied = bool(user_val) is expected_bool
        elif rule.operator == "in":
            allowed_values = [v.strip().lower() for v in rule.value.split(",")]
            is_rule_satisfied = str(user_val).strip().lower() in allowed_values
        else:
            is_rule_satisfied = str(user_val).strip().lower() == str(rule.value).strip().lower()
            
        if is_rule_satisfied:
            matched_count += 1
            matched_conditions.append(f"{rule.description_en} / {rule.description_ta}")
        else:
            if rule.is_mandatory:
                disqualified = True
                unmatched_conditions.append(f"{rule.description_en} (Your value: {user_val}) / {rule.description_ta}")
            else:
                unmatched_conditions.append(f"Optional criteria not met: {rule.description_en}")

    # Determine final status
    if disqualified:
        status = "ineligible"
        status_label_en = "Does not currently match"
        status_label_ta = "தற்போது பொருந்தவில்லை"
        match_percentage = int((matched_count / total_rules) * 100) if total_rules > 0 else 0
        next_steps_en = [
            "Review unmatched criteria above to understand statutory restrictions.",
            "If your profile information has changed (e.g. income or occupation), update your profile."
        ]
        next_steps_ta = [
            "விதிகளுக்குப் பொருந்தாத காரணங்களை மேலே சரிபார்க்கவும்.",
            "உங்கள் தகவல்களில் மாற்றம் இருந்தால் (எ.கா. வருமானம், தொழில்) சுயவிவரத்தைப் புதுப்பிக்கவும்."
        ]
    elif len(missing_fields) > 0:
        status = "needs_info"
        status_label_en = "More information needed"
        status_label_ta = "கூடுதல் விவரங்கள் தேவை"
        match_percentage = int((matched_count / (total_rules - len(missing_fields))) * 100) if (total_rules - len(missing_fields)) > 0 else 50
        next_steps_en = [
            f"Provide missing details: {', '.join(missing_fields).replace('_', ' ')}.",
            "Update your citizen profile or provide details to get a definitive eligibility match."
        ]
        next_steps_ta = [
            f"விடுபட்ட தகவல்களைப் பூர்த்தி செய்யவும்: {', '.join(missing_fields).replace('_', ' ')}.",
            "சரியான தகுதியை அறிய சுயவிவரத்தைப் புதுப்பிக்கவும்."
        ]
    else:
        status = "eligible"
        status_label_en = "Potentially eligible"
        status_label_ta = "பயன்பெற வாய்ப்புள்ளது"
        match_percentage = 100
        next_steps_en = [
            "Prepare the required documents listed on the scheme checklist.",
            f"Apply directly through the official link ({scheme.official_application_url or 'official portal'}) or your nearest Ramanathapuram e-Sevai centre."
        ]
        next_steps_ta = [
            "திட்ட ஆவணப் பட்டியலில் உள்ள அசல் ஆவணங்களைத் தயார் செய்து கொள்ளவும்.",
            f"அதிகாரப்பூர்வ தளம் ({scheme.official_application_url or 'இணையதளம்'}) அல்லது அருகிலுள்ள இ-சேவை மையம் மூலம் விண்ணப்பிக்கவும்."
        ]

    return SchemeEligibilityResult(
        scheme_id=scheme.id,
        slug=scheme.slug,
        official_name_en=scheme.official_name_en,
        name_ta=scheme.name_ta,
        category=scheme.category,
        status=status,
        status_label_en=status_label_en,
        status_label_ta=status_label_ta,
        match_percentage=match_percentage,
        matched_conditions=matched_conditions,
        missing_conditions=missing_conditions,
        missing_fields=missing_fields,
        unmatched_conditions=unmatched_conditions,
        next_steps_en=next_steps_en,
        next_steps_ta=next_steps_ta,
        source_url=scheme.source_url,
        last_verified_date=scheme.last_verified_date,
        official_application_url=scheme.official_application_url
    )
