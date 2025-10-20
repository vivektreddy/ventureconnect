from sqlalchemy import Column, String, Text, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7


class Founder(Base):
    __tablename__ = "founders"

    # Fields
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255))
    linkedin_url = Column(Text)
    bio = Column(Text)
    role_at_company = Column(String(100))

    __table_args__ = (
        UniqueConstraint('organization_id', 'email', name='unique_org_founder_email'),
    )

    # Relationships
    organization = relationship("Organization", back_populates="founders")
    deal_links = relationship("DealCardFounder", back_populates="founder", cascade="all, delete-orphan")


