from sqlalchemy import Column, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7

class DealCardCustomField(Base):
    __tablename__ = "deal_card_custom_field"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    deal_card_id = Column(UUID(as_uuid=True), ForeignKey("deal_card.id", ondelete="CASCADE"), nullable=False)
    deal_card_fieldset_id = Column(UUID(as_uuid=True), ForeignKey("deal_card_fieldset.id", ondelete="CASCADE"), nullable=False)
    field_value = Column(Text)
    
    # Relationships
    organization = relationship("Organization", back_populates="deal_card_custom_fields")
    deal_card = relationship("DealCard", back_populates="custom_fields")
    fieldset = relationship("DealCardFieldset", back_populates="deal_card_custom_fields")