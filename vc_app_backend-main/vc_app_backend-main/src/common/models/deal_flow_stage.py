from sqlalchemy import Column, String, Integer, ForeignKey, CheckConstraint
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7

class DealFlowStage(Base):
    __tablename__ = "deal_flow_stage"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    stage_name = Column(String(255), nullable=False)
    display_order = Column(Integer, nullable=False, default=0)
    
    # Relationships
    organization = relationship("Organization", back_populates="deal_flow_stages")
    deal_cards = relationship("DealCard", back_populates="deal_flow_stage")
    
    __table_args__ = (
        CheckConstraint('organization_id IS NOT NULL', name='check_organization_not_null'),
    )