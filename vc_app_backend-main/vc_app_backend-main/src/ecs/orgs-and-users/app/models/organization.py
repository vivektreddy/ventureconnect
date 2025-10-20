from typing import Optional, Dict, Any
from pydantic import BaseModel, Field, EmailStr
from datetime import datetime

class OrganizationCreate(BaseModel):
    """Request model for creating an organization"""
    name: str = Field(..., description="Organization name")
    entity_type: str = Field(..., description="Type of organization (corporation, llc, etc.)")
    local_part: str = Field(..., description="URL-safe organization identifier")

class UserCreate(BaseModel):
    """Request model for creating a user"""
    first_name: str = Field(..., alias="firstName")
    last_name: str = Field(..., alias="lastName")
    username: str = Field(...)
    email: EmailStr = Field(...)
    user_type: str = Field(default="Admin", alias="type")



class OrganizationSignupRequest(BaseModel):
    """Request model for complete organization signup with admin account creation"""
    # Organization details
    name: str = Field(..., description="Organization name", alias="companyName")
    entity_type: str = Field(..., alias="entityType")
    local_part: str = Field(..., alias="localPart")
    
    # Admin user details
    first_name: str = Field(..., alias="firstName")
    last_name: str = Field(..., alias="lastName")
    username: str
    email: EmailStr
    password: str
    phone_number: Optional[str] = Field(default="", alias="phoneNumber")

class OrganizationSignupResponse(BaseModel):
    """Response model for complete organization signup"""
    success: bool
    message: str
    organization_id: str = Field(alias="organizationId")
    admin_user_id: str = Field(alias="adminUserId")
    s3_base_path: str = Field(alias="s3BasePath")
    supabase_account: Dict[str, Any]
    metadata: Dict[str, Any] 