import logging
import json
import boto3
from typing import Dict, Any
from fastapi import APIRouter, HTTPException, Depends, Request
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from core.database import get_db_session
from core.config import get_settings
from services.auth_service import get_auth_service
from vc.storage import S3OrganizationStorage
from models.organization import (
    OrganizationSignupRequest,
    OrganizationSignupResponse
)

logger = logging.getLogger(__name__)
router = APIRouter()

# Import database models from common package
from vc.models import Organization, DealFlowStage, User, UserContact



def create_organization_with_deal_flow_stages(org_obj: Dict[str, Any], user_obj: Dict[str, Any], db: Session):
    """Create a new organization record with deal flow stages, admin user, and S3 directory
    
    Note: This function does NOT commit the database transaction - the caller must handle commit/rollback.
    
    Args:
        org_obj: Organization data
        user_obj: User data  
        db: Database session
    """
    settings = get_settings()
    
    # Get the organization name and local part
    org_name = org_obj["name"]
    local_part = org_obj["localPart"]
    
    # Default stages with their display order
    default_stages = [
        {"name": "Archived", "display_order": -2},
        {"name": "Backlog", "display_order": -1},
        {"name": "Inbound", "display_order": 0},
        {"name": "Screening", "display_order": 1},
        {"name": "Diligence", "display_order": 2},
        {"name": "Term Sheets", "display_order": 3},
        {"name": "Closing", "display_order": 4}
    ]
    
    s3_prefix = None
    storage = S3OrganizationStorage(bucket_name=settings.bucket_name)  # Initialize S3 storage handler
    
    try:
        logger.info(f"Begin the creation process")
        # Begin transaction
        db.begin()
        
        # Create new organization
        new_org = Organization(
            org_name=org_name,
            entity_type=org_obj["entityType"],
            local_part=local_part,
        )
        db.add(new_org)
        # Flush to get the ID
        db.flush()
        org_id = new_org.id
        logger.info(f"Organization created: {org_id} - {org_name}")

        # Create S3 directory structure using the local_part
        s3_prefix = storage.create_organization_directory(local_part)
        
        # Create deal flow stages
        for stage in default_stages:
            deal_stage = DealFlowStage(
                organization_id=org_id,
                stage_name=stage["name"],
                display_order=stage["display_order"]
            )
            db.add(deal_stage)
        
        # First create a user_contact record
        user_contact = UserContact(
            email=user_obj["email"],
            first_name=user_obj["firstName"],
            last_name=user_obj["lastName"],
            user_type=user_obj["type"],
            avatar_image=None
        )
        db.add(user_contact)
        db.flush()  # Flush to get the id
        
        # Then create the user record that references the contact
        admin_user = User(
            id=user_contact.id,  # Use the same ID from user_contact
            organization_id=org_id,
            username=user_obj["username"],
            is_enabled=True
        )

        db.add(admin_user)
        # Flush to get the admin ID
        db.flush()
        admin_id = admin_user.id
        
        # Transaction is left uncommitted - caller must handle commit/rollback
        logger.info(f"Prepared organization {org_id} with deal flow stages, admin user {admin_id}, and S3 directory structure (not yet committed)")
        
        return org_id, admin_id, s3_prefix
    except Exception as e:
        # Rollback transaction in case of error
        db.rollback()
        logger.error(f"Failed to create organization with deal flow stages and admin: {str(e)}")
        
        # If S3 directory was created but DB transaction failed, delete the S3 directory
        if s3_prefix:
            logger.info(f"Rolling back S3 directory creation: {s3_prefix}")
            storage.delete_organization_directory(s3_prefix)
        
        raise e


def rollback_organization_creation(org_id: int, s3_path: str, db: Session):
    """Rollback organization creation by deleting database records and S3 directory
    
    Note: This function should only be called while the db session is still active
    (i.e., within the endpoint function, not after it returns).
    """
    settings = get_settings()
    
    try:
        logger.info(f"Rolling back organization creation for org_id: {org_id}")
        
        # Check if we have an active transaction to rollback
        # SQLAlchemy sessions have an in_transaction() method
        try:
            if db.in_transaction():
                db.rollback()
                logger.info("Database transaction rolled back")
                return  # Don't need to manually delete if we rolled back
        except AttributeError:
            # Fallback for older SQLAlchemy versions
            logger.info("Cannot check transaction state, proceeding with manual cleanup")
        except Exception as trans_error:
            logger.warning(f"Error checking transaction state: {str(trans_error)}")
        
        # Manual cleanup if no active transaction or rollback failed
        # If transaction was already committed, manually delete the records
        logger.info("No active transaction, manually cleaning up database records")
        
        try:
            # Delete in reverse order of creation to respect foreign keys
            # First delete deal flow stages
            deleted_stages = db.query(DealFlowStage).filter(DealFlowStage.organization_id == org_id).delete()
            logger.info(f"Deleted {deleted_stages} deal flow stages")
            
            # Then delete users (which will also delete user_contacts via cascade)
            deleted_users = db.query(User).filter(User.organization_id == org_id).delete()
            logger.info(f"Deleted {deleted_users} users")
            
            # Finally delete organization
            deleted_orgs = db.query(Organization).filter(Organization.id == org_id).delete()
            logger.info(f"Deleted {deleted_orgs} organizations")
            
            db.commit()
            logger.info("Database records cleaned up successfully")
            
        except Exception as db_error:
            logger.error(f"Error cleaning up database records: {str(db_error)}")
            db.rollback()
        
        # Delete S3 directory
        if s3_path:
            try:
                storage = S3OrganizationStorage(bucket_name=settings.bucket_name)
                storage.delete_organization_directory(s3_path)
                logger.info(f"S3 directory deleted: {s3_path}")
            except Exception as s3_error:
                logger.error(f"Error deleting S3 directory: {str(s3_error)}")
            
    except Exception as e:
        logger.error(f"Error during rollback: {str(e)}")
        # Continue with the rollback even if some steps fail


@router.post("/signup", response_model=OrganizationSignupResponse)
async def organization_signup(request: OrganizationSignupRequest, db: Session = Depends(get_db_session)):
    """
    Complete organization signup process - creates organization, admin account, and Supabase account.
    
    This endpoint provides atomic signup with proper rollback handling:
    - Creates organization with deal flow stages and S3 directory (uncommitted)
    - Creates admin user in the database (uncommitted)
    - Creates Supabase authentication account
    - Only commits database if Supabase succeeds
    - Rolls back everything if any step fails
    
    Note: The db session is managed by FastAPI's dependency injection and will be
    automatically closed after this function returns. All rollback operations must
    be completed within this function.
    """
    org_id = None
    admin_id = None
    s3_path = None
    
    try:
        logger.info(f"Processing signup for: {request.email}")
        
        # Extract organization details
        org_obj = {
            "name": request.name,
            "entityType": request.entity_type,
            "localPart": request.local_part
        }

        user_obj = {
            "firstName": request.first_name,
            "lastName": request.last_name,
            "username": request.username,
            "email": request.email,
            "type": "Admin"
        }
        
        # Step 1: Create organization, deal flow stages, admin user, and S3 directory
        # Function does not commit - transaction remains open for rollback if needed
        org_id, admin_id, s3_path = create_organization_with_deal_flow_stages(
            org_obj, user_obj, db
        )
        logger.info(f"Organization prepared (uncommitted): {org_id}")
        
        # Step 2: Create Supabase admin account (this is the critical external call)
        auth_service = get_auth_service()
        
        # Create Supabase account with organization and admin user IDs
        user_data = {
            "email": request.email,
            "password": request.password,
            "firstName": request.first_name,
            "lastName": request.last_name,
            "companyName": request.name,
            "phoneNumber": request.phone_number,
            "organizationId": str(org_id),
            "adminUserId": str(admin_id),
            "metadata": {
                "organizationId": str(org_id),
                "adminUserId": str(admin_id)
            }
        }
        
        # This is the critical point - if this fails, we need to rollback everything
        supabase_account = auth_service.create_user(user_data)
        logger.info(f"Supabase account created successfully for: {request.email}")
        
        # Step 3: If Supabase succeeded, NOW commit the database transaction
        db.commit()
        logger.info(f"Database transaction committed for organization: {org_id}")
        
        return OrganizationSignupResponse(
            success=True,
            message=f'Organization {request.name} created successfully with admin account',
            organizationId=str(org_id),
            adminUserId=str(admin_id),
            s3BasePath=s3_path,
            supabase_account=supabase_account,
            metadata=user_data["metadata"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Signup error: {str(e)}")
        
        # If we have org_id and s3_path, attempt rollback
        if org_id and s3_path:
            logger.info("Attempting to rollback organization creation due to error")
            rollback_organization_creation(org_id, s3_path, db)
        else:
            # Rollback any pending database transaction
            try:
                if db.in_transaction():
                    db.rollback()
                    logger.info("Database transaction rolled back")
            except (AttributeError, Exception) as trans_error:
                logger.warning(f"Could not check or rollback transaction: {str(trans_error)}")
        
        raise HTTPException(status_code=500, detail=f'Failed to complete signup: {str(e)}') 