from sqlalchemy import Column, String, ForeignKey, Text, Enum
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func, text
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7
from .enums import SourceType
from .enums import FieldDataType  # kept for type hints elsewhere
from .enums import ViewModeType  # kept for type hints elsewhere
from .enums import FundingStageType, DealStatusType

class DealCard(Base):
    __tablename__ = "deal_card"
    
    # Fields
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    title = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    deal_flow_stage_id = Column(UUID(as_uuid=True), ForeignKey("deal_flow_stage.id", ondelete="SET NULL"))
    deal_source = Column(Enum(SourceType, native_enum=False), nullable=False, default=SourceType.internal)
    user_source_id = Column(UUID(as_uuid=True), ForeignKey("users_contact.id", ondelete="SET NULL"))
    industry = Column(Text)
    location = Column(Text)
    website = Column(Text)
    funding_stage = Column(Enum(FundingStageType, native_enum=False))
    last_updated = Column(TIMESTAMP(timezone=True), server_default=func.now(), nullable=False)
    one_liner = Column(Text)
    status = Column(Enum(DealStatusType, native_enum=False), nullable=False, default=DealStatusType.active)
    business_model = Column(Text)
    traction_highlights = Column(Text)
    next_steps = Column(Text)
    last_action = Column(Text)
    
    # Relationships
    organization = relationship("Organization", back_populates="deal_cards")
    deal_flow_stage = relationship("DealFlowStage", back_populates="deal_cards")
    deal_card_custom_fields = relationship("DealCardCustomField", back_populates="deal_card")
    custom_fields = relationship("DealCardCustomField", back_populates="deal_card")  # Alias for backward compatibility
    deal_files = relationship("DealFile", back_populates="deal_card")
    user_involvements = relationship("UserDealInvolvement", back_populates="deal_card")
    comments = relationship("Comment", back_populates="deal_card")
    appointments = relationship("Appointment", back_populates="deal_card")
    tags = relationship("DealCardTag", back_populates="deal_card")
    founders = relationship("DealCardFounder", back_populates="deal_card", cascade="all, delete-orphan")
    source_user = relationship("UserContact", foreign_keys=[user_source_id])