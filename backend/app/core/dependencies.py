from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.core.security import decode_access_token
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

def get_current_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """Dependency to retrieve the authenticated user from the Bearer token."""
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required / உள்நுழைவு தேவை",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session / தவறான அல்லது காலாவதியான அமர்வு",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id = payload.get("user_id")
    sub = payload.get("sub")
    
    user = None
    if user_id:
        user = db.query(User).filter(User.id == int(user_id)).first()
    elif sub:
        if "@" in str(sub):
            user = db.query(User).filter(User.email == str(sub)).first()
        elif str(sub).isdigit():
            user = db.query(User).filter(User.id == int(sub)).first()
            
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found or deactivated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user

def get_optional_current_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Optional[User]:
    """Dependency for endpoints accessible by both visitors and logged-in users."""
    if not token:
        return None
    try:
        payload = decode_access_token(token)
        if not payload:
            return None
        user_id = payload.get("user_id")
        sub = payload.get("sub")
        if user_id:
            return db.query(User).filter(User.id == int(user_id)).first()
        elif sub:
            if "@" in str(sub):
                return db.query(User).filter(User.email == str(sub)).first()
            elif str(sub).isdigit():
                return db.query(User).filter(User.id == int(sub)).first()
        return None
    except Exception:
        return None

def get_current_admin_user(current_user: User = Depends(get_current_user)) -> User:
    """Dependency ensuring the user possesses the 'admin' role."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required / நிர்வாகி அனுமதி தேவை"
        )
    return current_user
