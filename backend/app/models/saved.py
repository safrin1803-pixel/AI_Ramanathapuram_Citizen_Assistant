from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class SavedScheme(Base):
    __tablename__ = "saved_schemes"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    scheme_id = Column(String(100), ForeignKey("schemes.id", ondelete="CASCADE"), nullable=False)
    
    saved_at = Column(DateTime, default=datetime.utcnow)
    notes = Column(Text, nullable=True)
    
    user = relationship("User", back_populates="saved_schemes")
    scheme = relationship("Scheme", back_populates="saved_by")


class UserActionChecklist(Base):
    __tablename__ = "user_action_checklists"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    scheme_id = Column(String(100), ForeignKey("schemes.id", ondelete="CASCADE"), nullable=False)
    
    item_type = Column(String(50), default="document")  # "document" or "step" or "custom"
    item_identifier = Column(String(255), nullable=False)  # e.g. document name or step number
    item_title_en = Column(String(255), nullable=False)
    item_title_ta = Column(String(255), nullable=False)
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    
    user = relationship("User", back_populates="checklist_items")
