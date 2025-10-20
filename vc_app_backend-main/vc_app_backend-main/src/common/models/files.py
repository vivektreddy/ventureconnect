from sqlalchemy import Column, String, BigInteger, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7

class File(Base):
    __tablename__ = "files"
    
    # Fields
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    filepath_original = Column(String(1024), nullable=False)
    filepath_preview = Column(String(1024))
    file_type = Column(Text)
    file_size = Column(BigInteger)
    
    # Relationships
    organization = relationship("Organization", back_populates="files")
    deal_files = relationship("DealFile", back_populates="file", cascade="all, delete-orphan")