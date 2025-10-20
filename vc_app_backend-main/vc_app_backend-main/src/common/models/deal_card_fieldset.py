from sqlalchemy import Column, String, ForeignKey, Text, Enum
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7
from .enums import FieldDataType

class DealCardFieldset(Base):
    __tablename__ = "deal_card_fieldset"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    field_name = Column(String(255), nullable=False)
    field_description = Column(Text)
    data_type = Column(Enum(FieldDataType, native_enum=False), nullable=False)
    
    # Relationships
    organization = relationship("Organization", back_populates="deal_card_fieldsets")
    deal_card_custom_fields = relationship("DealCardCustomField", back_populates="fieldset", cascade="all, delete-orphan")
    dropdown_choices = relationship("DropdownChoice", back_populates="fieldset", cascade="all, delete-orphan")
    deal_card_tags = relationship("DealCardTag", back_populates="fieldset", cascade="all, delete-orphan")