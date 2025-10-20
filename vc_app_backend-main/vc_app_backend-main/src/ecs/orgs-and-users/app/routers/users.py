import logging
import json
from typing import Optional
from fastapi import APIRouter, HTTPException, Depends, Query, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from datetime import datetime

from core.database import get_db_session, get_db_session_sync
from core.config import get_settings
from services.auth_service import get_auth_service
#from vc.dataservices import CacheService
from models.user import (
    UserInviteRequest, 
    UserInviteResponse,
    UserActivationRequest,
    UserActivationResponse,
    UserDisableRequest,
    UserDisableResponse,
    UserDeleteRequest,
    UserDeleteResponse,
    ErrorResponse
)

logger = logging.getLogger(__name__)
router = APIRouter()

# Import database models from common package  
from vc.models import Organization, User, UserContact
from vc.models import Comment, AppointmentUser, UserDealInvolvement

@router.post("/invite", response_model=UserInviteResponse)
async def create_user_and_invite(request: UserInviteRequest, db: Session = Depends(get_db_session)):
    """
    Create a new user and send an invite email using Supabase authentication service.
    
    This endpoint:
    1. Creates user records in the database
    2. Uses Supabase to send an invitation email
    3. Provides a unified invitation experience
    """
    try:
        settings = get_settings()
        #cache = CacheService()
        auth_service = get_auth_service()
        
        logger.info(f"Creating user and sending invite: {request.email}")
        
        # Check username uniqueness in cache first
        #if cache.is_connected():
        #    username_key = f"username:{request.username}"
        #    if cache.exists(username_key):
        #        raise HTTPException(status_code=409, detail="Username already exists")
        
        # Check if organization exists
        organization = db.query(Organization).filter(
            Organization.id == request.organization_id
        ).first()
        
        if not organization:
            raise HTTPException(status_code=404, detail="Organization not found")
        
        # First create a user_contact record
        user_contact = UserContact(
            email=request.email,
            first_name=request.first_name,
            last_name=request.last_name,
            user_type=request.user_type,
            avatar_image=request.avatar_image
        )
        db.add(user_contact)
        db.flush()  # Flush to get the id
        
        # Then create the user record that references the contact
        new_user = User(
            id=user_contact.id,  # Use the same ID from user_contact
            organization_id=request.organization_id,
            username=request.username,
            is_enabled=False  # Start as disabled until they activate via email
        )
        
        db.add(new_user)
        db.commit()
        
        # Store username in cache after successful creation
        #if cache.is_connected():
        #    username_key = f"username:{request.username}"
        #    cache.set(username_key, str(new_user.id), expire_seconds=86400)  # 24h expiry
        
        # Use Supabase to send invitation email
        user_metadata = {
            "firstName": request.first_name,
            "lastName": request.last_name,
            "userType": request.user_type,
            "organizationId": str(request.organization_id),
            "userId": str(new_user.id),
            "username": request.username,
            "full_name": f"{request.first_name} {request.last_name}".strip()
        }
        
        # Send invitation using Supabase
        redirect_url = request.redirect_url or settings.default_redirect_url
        supabase_response = auth_service.invite_user_by_email(
            email=request.email,
            redirect_url=redirect_url,
            user_metadata=user_metadata
        )
        
        logger.info(f"Supabase invitation sent successfully for user: {new_user.id}")
        
        return UserInviteResponse(
            message='User created and invitation sent successfully via Supabase',
            user_id=str(new_user.id),
            message_id=supabase_response.get('user_id', 'supabase_invite_sent')
        )
        
    except IntegrityError as e:
        db.rollback()
        # Check if the error is due to duplicate username
        if 'unique constraint' in str(e).lower() and 'username' in str(e).lower():
            raise HTTPException(status_code=409, detail="Username already exists")
        raise HTTPException(status_code=400, detail=str(e))
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating user and sending invite: {str(e)}")
        raise HTTPException(status_code=500, detail=f'Error sending invitation: {str(e)}')

@router.get("/activate")
async def complete_user_invite(token: str = Query(..., description="Invitation token")):
    """
    Process user activation from Supabase invite link.
    
    This endpoint handles the activation flow for users who click the Supabase invitation link.
    Note: Supabase handles most of the invitation flow client-side, so this endpoint
    primarily handles enabling the user in our database after successful Supabase activation.
    """
    try:
        settings = get_settings()
        auth_service = get_auth_service()
        
        logger.info(f"Processing user activation with Supabase token: {token[:8]}...")
        
        # Note: With Supabase, the token verification and user activation
        # typically happens client-side. This endpoint serves as a fallback
        # or additional verification step.
        
        # For now, we'll redirect to the frontend with the token
        # The frontend should handle the Supabase auth flow
        redirect_url = f"{settings.default_redirect_url}?token={token}&status=pending"
        
        return RedirectResponse(url=redirect_url, status_code=302)
        
    except Exception as e:
        logger.error(f"Error processing user activation: {str(e)}")
        return _redirect_with_error(str(e))

@router.post("/activate-complete", response_model=UserActivationResponse)
async def complete_user_activation(request: UserActivationRequest, db: Session = Depends(get_db_session)):
    """
    Complete user activation after Supabase authentication.
    
    This endpoint is called by the frontend after the user has successfully
    completed the Supabase invitation flow and set their password.
    """
    try:
        auth_service = get_auth_service()
        
        logger.info(f"Completing user activation for user ID: {request.user_id}")
        
        # Verify the user exists in our database
        user = db.query(User).filter(User.id == request.user_id).first()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Verify the user exists in Supabase
        supabase_user = auth_service.get_user(request.user_id)
        
        if not supabase_user:
            raise HTTPException(status_code=404, detail="User not found in Supabase")
        
        # Enable the user in our database
        if not user.is_enabled:
            user.is_enabled = True
            db.commit()
            logger.info(f"Enabled user: {user.id}")
        
        return UserActivationResponse(
            success=True,
            message="User activated successfully",
            user_id=str(user.id)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error completing user activation: {str(e)}")
        raise HTTPException(status_code=500, detail=f'Error activating user: {str(e)}')


@router.post("/disable", response_model=UserDisableResponse)
async def disable_user(request: UserDisableRequest, db: Session = Depends(get_db_session)):
    """
    Disable a user account.
    
    This endpoint:
    1. Verifies the user exists in both database and Supabase
    2. Disables the user in our database (sets is_enabled = False)
    3. Optionally disables the user in Supabase
    4. Logs the action for audit purposes
    """
    try:
        auth_service = get_auth_service()
        
        logger.info(f"Disabling user account: {request.user_id}")
        
        # Verify the user exists in our database
        user = db.query(User).filter(User.id == request.user_id).first()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Verify the user exists in Supabase
        supabase_user = auth_service.get_user(request.user_id)
        
        if not supabase_user:
            raise HTTPException(status_code=404, detail="User not found in Supabase")
        
        # Check if user is already disabled
        if not user.is_enabled:
            return UserDisableResponse(
                success=True,
                message="User is already disabled",
                user_id=str(user.id),
                disabled_at=None
            )
        
        # Disable the user in our database
        user.is_enabled = False
        db.commit()
        
        # Optionally disable the user in Supabase
        # Note: Supabase doesn't have a direct "disable" method, but we can update user metadata
        try:
            auth_service.update_user(request.user_id, {
                "user_metadata": {
                    **supabase_user.get("user_metadata", {}),
                    "disabled": True,
                    "disabled_at": datetime.now().isoformat(),
                    "disabled_reason": request.reason
                }
            })
            logger.info(f"Updated Supabase user metadata for disabled user: {user.id}")
        except Exception as supabase_error:
            logger.warning(f"Failed to update Supabase user metadata: {str(supabase_error)}")
            # Continue with the operation even if Supabase update fails
        
        logger.info(f"Successfully disabled user: {user.id} (Reason: {request.reason or 'No reason provided'})")
        
        return UserDisableResponse(
            success=True,
            message="User account disabled successfully",
            user_id=str(user.id),
            disabled_at=datetime.now()
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error disabling user {request.user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f'Error disabling user: {str(e)}')


@router.delete("/delete", response_model=UserDeleteResponse)
async def delete_user(request: UserDeleteRequest, db: Session = Depends(get_db_session)):
    """
    Delete a user account.
    
    This endpoint:
    1. Verifies the user exists in both database and Supabase
    2. Checks for associated data (comments, appointments, etc.)
    3. Deletes the user from Supabase first
    4. Deletes the user from our database (cascades to user_contact)
    5. Logs the action for audit purposes
    
    Note: Due to foreign key constraints, deleting a user will also delete:
    - UserContact record (cascade)
    - User comments
    - User appointments
    - User deal involvements
    """
    try:
        auth_service = get_auth_service()
        
        logger.info(f"Deleting user account: {request.user_id} (Force: {request.force})")
        
        # Verify the user exists in our database
        user = db.query(User).filter(User.id == request.user_id).first()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Verify the user exists in Supabase
        supabase_user = auth_service.get_user(request.user_id)
        
        if not supabase_user:
            raise HTTPException(status_code=404, detail="User not found in Supabase")
        
        # Check for associated data if not forcing deletion
        if not request.force:
            # Check for comments
            comment_count = db.query(Comment).filter(Comment.user_id == request.user_id).count()
            if comment_count > 0:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Cannot delete user: {comment_count} comments found. Use force=true to override."
                )
            
            # Check for appointments
            appointment_count = db.query(AppointmentUser).filter(AppointmentUser.user_id == request.user_id).count()
            if appointment_count > 0:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Cannot delete user: {appointment_count} appointments found. Use force=true to override."
                )
            
            # Check for deal involvements
            involvement_count = db.query(UserDealInvolvement).filter(UserDealInvolvement.user_id == request.user_id).count()
            if involvement_count > 0:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Cannot delete user: {involvement_count} deal involvements found. Use force=true to override."
                )
        
        # Delete from Supabase first
        try:
            auth_service.delete_user(request.user_id)
            logger.info(f"Successfully deleted user from Supabase: {user.id}")
        except Exception as supabase_error:
            logger.error(f"Failed to delete user from Supabase: {str(supabase_error)}")
            if not request.force:
                raise HTTPException(
                    status_code=500, 
                    detail=f"Failed to delete user from Supabase: {str(supabase_error)}"
                )
        
        # Delete from our database (this will cascade to user_contact)
        db.delete(user)
        db.commit()
        
        logger.info(f"Successfully deleted user: {user.id} (Reason: {request.reason or 'No reason provided'})")
        
        return UserDeleteResponse(
            success=True,
            message="User account deleted successfully",
            user_id=str(user.id),
            deleted_at=datetime.now(),
            associated_data_removed=True
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting user {request.user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f'Error deleting user: {str(e)}')


def _redirect_with_error(error_message: str):
    """Helper function to redirect with error message"""
    settings = get_settings()
    redirect_url = f"{settings.default_redirect_url}?status=error&message={error_message}"
    return RedirectResponse(url=redirect_url, status_code=302) 