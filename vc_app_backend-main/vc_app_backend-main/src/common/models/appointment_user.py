from sqlalchemy import Column, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7

class AppointmentUser(Base):
    __tablename__ = "appointment_user"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    appointment_id = Column(UUID(as_uuid=True), ForeignKey("appointment.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    is_organizer = Column(Boolean, default=False)
    
    # Relationships
    # Add overlaps parameter here
    appointment = relationship("Appointment", back_populates="appointment_users", overlaps="users")
    user = relationship("User", back_populates="appointments")