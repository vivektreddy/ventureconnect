from sqlalchemy import Column, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, gen_random_uuid

class UserInvitation(Base):
    __tablename__ = "user_invitations"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=gen_random_uuid)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    invitation_expiry = Column(TIMESTAMP(timezone=True), nullable=False)
    
    # Relationships
    organization = relationship("Organization", back_populates="user_invitations")
    user = relationship("User", back_populates="user_invitations")