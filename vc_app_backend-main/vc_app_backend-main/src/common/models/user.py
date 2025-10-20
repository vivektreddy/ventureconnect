from sqlalchemy import Column, String, Boolean, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7
from .users_contact import UserContact

class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), ForeignKey("users_contact.id", ondelete="CASCADE"), primary_key=True)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    username = Column(String(50), nullable=False)
    is_enabled = Column(Boolean, default=False)
    
    # Organization-scoped username uniqueness
    __table_args__ = (
        UniqueConstraint('organization_id', 'username', name='unique_username_per_organization'),
    )
    
    # Relationships
    organization = relationship("Organization", back_populates="users")
    contact = relationship("UserContact", back_populates="user", uselist=False)
    comments = relationship("Comment", back_populates="user", cascade="all, delete-orphan")
    appointments = relationship("AppointmentUser", back_populates="user", cascade="all, delete-orphan")
    user_invitations = relationship("UserInvitation", back_populates="user", cascade="all, delete-orphan")
    deal_involvements = relationship("UserDealInvolvement", back_populates="user", cascade="all, delete-orphan")