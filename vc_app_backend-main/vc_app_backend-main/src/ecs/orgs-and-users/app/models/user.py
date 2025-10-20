from typing import Optional
from pydantic import BaseModel, Field, EmailStr
from datetime import datetime

class UserInviteRequest(BaseModel):
    """Request model for creating a user and sending an invite"""
    organization_id: str
    first_name: str
    last_name: str
    username: str
    email: EmailStr
    avatar_image: Optional[str] = None
    user_type: Optional[str] = "Member"
    redirect_url: Optional[str] = None

class UserInviteResponse(BaseModel):
    """Response model for user invite creation"""
    message: str
    user_id: str
    message_id: str

class UserActivationRequest(BaseModel):
    """Request model for completing user activation after Supabase authentication"""
    user_id: str

class UserActivationResponse(BaseModel):
    """Response model for user activation"""
    success: bool
    message: str
    user_id: str

class UserDisableRequest(BaseModel):
    """Request model for disabling a user account"""
    user_id: str
    reason: Optional[str] = None

class UserDisableResponse(BaseModel):
    """Response model for user disable operation"""
    success: bool
    message: str
    user_id: str
    disabled_at: Optional[datetime] = None

class UserDeleteRequest(BaseModel):
    """Request model for deleting a user account"""
    user_id: str
    reason: Optional[str] = None
    force: bool = False  # Force deletion even if user has associated data

class UserDeleteResponse(BaseModel):
    """Response model for user delete operation"""
    success: bool
    message: str
    user_id: str
    deleted_at: Optional[datetime] = None
    associated_data_removed: Optional[bool] = None

class ErrorResponse(BaseModel):
    """Standard error response model"""
    error: str
    detail: Optional[str] = None 