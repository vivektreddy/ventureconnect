from sqlalchemy import Column, String
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7

class Organization(Base):
    __tablename__ = "organization"
    
    # Fields
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    org_name = Column(String(255), nullable=False)
    entity_type = Column(String(30))
    local_part = Column(String(64), nullable=False, unique=True)
    
    # Relationships
    users = relationship("User", back_populates="organization", cascade="all, delete-orphan")
    deal_flow_stages = relationship("DealFlowStage", back_populates="organization", cascade="all, delete-orphan")
    deal_cards = relationship("DealCard", back_populates="organization", cascade="all, delete-orphan")
    deal_card_fieldsets = relationship("DealCardFieldset", back_populates="organization", cascade="all, delete-orphan")
    deal_card_custom_fields = relationship("DealCardCustomField", back_populates="organization", cascade="all, delete-orphan")
    deal_files = relationship("DealFile", back_populates="organization", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="organization", cascade="all, delete-orphan")
    files = relationship("File", back_populates="organization", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="organization", cascade="all, delete-orphan")
    user_invitations = relationship("UserInvitation", back_populates="organization", cascade="all, delete-orphan")
    tags = relationship("Tag", back_populates="organization", cascade="all, delete-orphan")
    dropdown_choices = relationship("DropdownChoice", back_populates="organization", cascade="all, delete-orphan")
    deal_card_tags = relationship("DealCardTag", back_populates="organization", cascade="all, delete-orphan")
    founders = relationship("Founder", back_populates="organization", cascade="all, delete-orphan")