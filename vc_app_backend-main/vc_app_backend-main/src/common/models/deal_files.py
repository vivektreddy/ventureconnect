from sqlalchemy import Column, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7

class DealFile(Base):
    __tablename__ = "deal_files"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    deal_card_id = Column(UUID(as_uuid=True), ForeignKey("deal_card.id", ondelete="CASCADE"), nullable=False)
    file_id = Column(UUID(as_uuid=True), ForeignKey("files.id", ondelete="CASCADE"), nullable=False)
    
    # Relationships
    organization = relationship("Organization", back_populates="deal_files", single_parent=True)
    deal_card = relationship("DealCard", back_populates="deal_files")
    file = relationship("File", back_populates="deal_files", single_parent=True)