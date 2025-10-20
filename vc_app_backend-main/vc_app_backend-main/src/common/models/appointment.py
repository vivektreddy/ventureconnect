from sqlalchemy import Column, String, Text, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7
from .enums import ViewModeType

class Appointment(Base):
    __tablename__ = "appointment"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), nullable=False)
    appointment_name = Column(String(255), nullable=False)
    date_time = Column(TIMESTAMP(timezone=True), nullable=False)
    appointment_description = Column(Text)
    meeting_type = Column(String(50), nullable=False)
    deal_card_id = Column(UUID(as_uuid=True), ForeignKey("deal_card.id", ondelete="CASCADE"))
    view_mode = Column(Enum(ViewModeType, native_enum=False), nullable=False)
    
    # Relationships
    organization = relationship("Organization", back_populates="appointments")
    deal_card = relationship("DealCard", back_populates="appointments")
    appointment_users = relationship("AppointmentUser", back_populates="appointment")
    # Add overlaps parameter to specify the relationship it overlaps with
    users = relationship("User", secondary="appointment_user", viewonly=True, overlaps="appointment_users")