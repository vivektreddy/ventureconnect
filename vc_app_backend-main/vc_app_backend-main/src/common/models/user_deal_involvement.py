from sqlalchemy import Column, String, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7

class UserDealInvolvement(Base):
    __tablename__ = "user_deal_involvement"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    deal_card_id = Column(UUID(as_uuid=True), ForeignKey("deal_card.id", ondelete="CASCADE"), nullable=False)
    involvement_role = Column(String(50))
    
    # Unique constraint for user-deal-role combination
    __table_args__ = (
        UniqueConstraint('user_id', 'deal_card_id', 'involvement_role', name='unique_user_deal_role'),
    )
    
    # Relationships
    user = relationship("User", back_populates="deal_involvements", single_parent=True)
    deal_card = relationship("DealCard", back_populates="user_involvements", foreign_keys=[deal_card_id])
    # Direct access to UserContact through the User relationship
    user_contact = relationship("UserContact", secondary="users", viewonly=True, uselist=False)