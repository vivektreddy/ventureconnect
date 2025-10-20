from sqlalchemy import Column, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7

class DealCardTag(Base):
    __tablename__ = "deal_card_tags"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    deal_card_id = Column(UUID(as_uuid=True), ForeignKey("deal_card.id", ondelete="CASCADE"), nullable=False)
    tag_id = Column(UUID(as_uuid=True), ForeignKey("tags.id", ondelete="CASCADE"), nullable=False)
    fieldset_id = Column(UUID(as_uuid=True), ForeignKey("deal_card_fieldset.id", ondelete="CASCADE"), nullable=False)
    
    # Unique constraint for deal-tag-fieldset combination
    __table_args__ = (
        UniqueConstraint('deal_card_id', 'tag_id', 'fieldset_id', name='unique_deal_tag_fieldset'),
    )
    
    # Relationships
    organization = relationship("Organization", back_populates="deal_card_tags")
    deal_card = relationship("DealCard", back_populates="tags")
    tag = relationship("Tag", back_populates="deal_card_tags")
    fieldset = relationship("DealCardFieldset", back_populates="deal_card_tags", single_parent=True) 