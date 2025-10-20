from sqlalchemy import Column, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7


class DealCardFounder(Base):
    __tablename__ = "deal_card_founders"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    deal_card_id = Column(UUID(as_uuid=True), ForeignKey("deal_card.id", ondelete="CASCADE"), nullable=False)
    founder_id = Column(UUID(as_uuid=True), ForeignKey("founders.id", ondelete="CASCADE"), nullable=False)

    __table_args__ = (
        UniqueConstraint('deal_card_id', 'founder_id', name='unique_deal_founder'),
    )

    # Relationships
    deal_card = relationship("DealCard", back_populates="founders")
    founder = relationship("Founder", back_populates="deal_links")


