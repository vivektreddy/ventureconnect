from sqlalchemy import Column, String, Text, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from . import Base

class Tag(Base):
    __tablename__ = 'tags'

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=func.uuid_generate_v7())
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey('organization.id', ondelete='CASCADE'), nullable=False)
    tag_name = Column(String(255), nullable=False)
    tag_description = Column(Text)
    color = Column(String(7))  # Hex color code

    # Relationships
    organization = relationship('Organization', back_populates='tags')
    deal_card_tags = relationship('DealCardTag', back_populates='tag', cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint('organization_id', 'tag_name', name='unique_org_tag_name'),
    ) 