from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models.scheme import Scheme
from app.models.user import User, UserProfile
from app.core.dependencies import get_optional_current_user
from app.schemas.eligibility import SchemeEligibilityResult, BatchEligibilityResponse
from app.schemas.user import UserProfileBase
from app.services.eligibility_engine import evaluate_scheme_eligibility

router = APIRouter(prefix="/eligibility", tags=["Eligibility Engine"])

@router.post("/check-all", response_model=BatchEligibilityResponse)
def check_all_schemes_eligibility(
    custom_profile: Optional[UserProfileBase] = None,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """
    Evaluate citizen eligibility across all active schemes.
    Uses logged-in user profile or optional custom visitor profile payload.
    Exploration is permitted without registration or a completed profile.
    """
    profile_to_use: Optional[UserProfile] = None
    
    if custom_profile:
        # Preserve None for unset fields so optional booleans return 'needs_info' instead of false 'ineligible'
        profile_to_use = UserProfile(**custom_profile.model_dump(exclude_unset=True))
    elif current_user and current_user.profile:
        profile_to_use = current_user.profile
        
    schemes = db.query(Scheme).filter(Scheme.is_active == True).all()
    results: List[SchemeEligibilityResult] = []
    
    eligible_count = 0
    needs_info_count = 0
    ineligible_count = 0
    
    for s in schemes:
        res = evaluate_scheme_eligibility(s, profile_to_use)
        if res.status == "eligible":
            eligible_count += 1
        elif res.status == "needs_info":
            needs_info_count += 1
        else:
            ineligible_count += 1
        results.append(res)
        
    # Order results: eligible first, then needs_info, then ineligible
    order_map = {"eligible": 0, "needs_info": 1, "ineligible": 2}
    results.sort(key=lambda r: (order_map.get(r.status, 3), -r.match_percentage))
    
    return BatchEligibilityResponse(
        total_evaluated=len(schemes),
        eligible_count=eligible_count,
        needs_info_count=needs_info_count,
        ineligible_count=ineligible_count,
        results=results
    )

@router.post("/check/{scheme_id}", response_model=SchemeEligibilityResult)
def check_single_scheme_eligibility(
    scheme_id: str,
    custom_profile: Optional[UserProfileBase] = None,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """Check eligibility for a specific individual scheme."""
    scheme = db.query(Scheme).filter((Scheme.id == scheme_id) | (Scheme.slug == scheme_id)).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
        
    profile_to_use = None
    if custom_profile:
        profile_to_use = UserProfile(**custom_profile.model_dump(exclude_unset=True))
    elif current_user and current_user.profile:
        profile_to_use = current_user.profile
        
    return evaluate_scheme_eligibility(scheme, profile_to_use)
