from sqlalchemy import Column, String, Integer, ForeignKey, DateTime, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from . import Base

class DropdownChoice(Base):
    __tablename__ = 'dropdown_choices'

    # Fields
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=func.uuid_generate_v7())
    created = Column(DateTime(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey('organization.id', ondelete='CASCADE'), nullable=False)
    fieldset_id = Column(UUID(as_uuid=True), ForeignKey('deal_card_fieldset.id', ondelete='CASCADE'), nullable=False)
    choice_value = Column(String(255), nullable=False)
    choice_label = Column(String(255), nullable=False)
    display_order = Column(Integer, nullable=False, default=0)

    # Relationships
    organization = relationship('Organization', back_populates='dropdown_choices')
    fieldset = relationship('DealCardFieldset', back_populates='dropdown_choices')

    __table_args__ = (
        UniqueConstraint('fieldset_id', 'choice_value', name='unique_fieldset_choice'),
    ) 