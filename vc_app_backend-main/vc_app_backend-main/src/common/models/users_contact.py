from sqlalchemy import Column, String, Text
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base, uuid_generate_v7

class UserContact(Base):
    __tablename__ = "users_contact"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=uuid_generate_v7)
    created = Column(TIMESTAMP(timezone=True), server_default=func.now())
    email = Column(String(255), nullable=False, unique=True)
    first_name = Column(String(30), nullable=False)
    last_name = Column(String(30), nullable=False)
    avatar_image = Column(Text)
    user_type = Column(String(30))
    
    # Relationships
    user = relationship("User", back_populates="contact", uselist=False)
