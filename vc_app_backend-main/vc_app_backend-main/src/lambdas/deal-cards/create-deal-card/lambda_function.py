import json
import logging
import os
from uuid import UUID
from typing import Dict, Any, List, Optional, Tuple
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

# Import custom modules
from vc.utils import FronteggHandler, SecretsManager
from vc.models.enums import FieldDataType, SourceType, FundingStageType, DealStatusType
from vc.dataservices import DatabaseConnector

# Import ORM models - updated imports
from vc.models import DealFlowStage, DealCard, DealCardCustomField, DealCardFieldset, DealCardTag
from vc.models import DealFile, UserDealInvolvement, User, File, UserContact, DropdownChoice
from vc.models import Founder, DealCardFounder

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Define allowed deal sources (must match the source_type enum in the database)
ALLOWED_DEAL_SOURCES = {'email', 'platform', 'internal'}

SECRET_NAME = os.environ.get('DB_SECRET_NAME', "")
# Define region_name (using default from environment or us-east-1)
REGION_NAME = os.environ.get('AWS_REGION', 'us-east-1')

# Create an instance of the SecretsManager
secrets_manager = SecretsManager(region_name=REGION_NAME)
# Create an instance of the DatabaseConnector
db_connector = DatabaseConnector(secrets_manager, REGION_NAME)

def validate_custom_fields(session: Session, organization_id: str, custom_fields: Dict[str, Any]) -> Tuple[bool, str]:
    """
    Validate that custom fields exist in the fieldset and have the correct data type
    
    Args:
        session: Database session
        organization_id: Organization ID (UUID string)
        custom_fields: Dictionary of custom field key/value pairs
    
    Returns:
        Tuple[bool, str]: (True, "") if validation passes, (False, error_message) otherwise
    """
    if not custom_fields:
        logger.info("No custom fields to validate")
        return True, ""
    
    try:
        # Ensure organization_id is a valid UUID and convert to proper UUID type
        org_uuid = UUID(organization_id)
        logger.info(f"Validating custom fields for organization: {organization_id}")
        
        # Get all fieldset IDs from the custom fields
        fieldset_ids = [UUID(field_id) for field_id in custom_fields.keys()]
        logger.info(f"Validating fieldsets: {fieldset_ids}")
        
        # Query for fieldsets in this organization using ORM with proper UUID handling
        fieldsets = session.query(DealCardFieldset).filter(
            DealCardFieldset.organization_id == org_uuid,
            DealCardFieldset.id.in_(fieldset_ids)
        ).all()
        
        logger.info(f"Found {len(fieldsets)} fieldsets for validation")
        
        # Convert to dictionary for easier lookup
        field_definitions = {str(fs.id): (fs.data_type, fs.id) for fs in fieldsets}
        
        # Validate each custom field
        for field_id, field_value in custom_fields.items():
            logger.info(f"Validating field {field_id} with value: {field_value}")
            
            # Check if field exists
            if field_id not in field_definitions:
                error_msg = f"Custom field '{field_id}' does not exist in fieldset for organization {organization_id}"
                logger.error(error_msg)
                return False, error_msg
            
            # Get expected data type and fieldset ID
            data_type, fieldset_id = field_definitions[field_id]
            
            # Validate data type
            is_valid, validation_error = validate_data_type(data_type, field_value, session, fieldset_id)
            if not is_valid:
                error_msg = f"Invalid data type for field '{field_id}'. Expected {data_type}, got {type(field_value)}. {validation_error}"
                logger.error(error_msg)
                return False, error_msg
        
        logger.info("All custom fields validated successfully")
        return True, ""
        
    except ValueError as e:
        error_msg = f"Invalid UUID format for organization_id '{organization_id}': {str(e)}"
        logger.error(error_msg)
        return False, error_msg
    except Exception as e:
        error_msg = f"Unexpected error validating custom fields: {str(e)}"
        logger.error(error_msg)
        return False, error_msg

def validate_data_type(data_type: str, value: Any, session: Session, fieldset_id: UUID) -> Tuple[bool, str]:
    """
    Validate that a value matches the expected data type
    
    Args:
        data_type: Expected FieldDataType
        value: Value to validate
        session: Database session for validating dropdown choices
        fieldset_id: ID of the fieldset for validating dropdown choices
    
    Returns:
        Tuple[bool, str]: (True, "") if validation passes, (False, error_message) otherwise
    """
    try:
        data_type = data_type.value  # Updated to access the enum value correctly
        logger.info(f"Validating data type {data_type} for value: {value}")
        
        # Handle None values (allowed for all field types)
        if value is None:
            logger.info("Value is None, which is allowed for all field types")
            return True, ""
        
        if data_type == FieldDataType.text.value:
            logger.info(f"Checking that {value} is a string")
            if not isinstance(value, str):
                return False, f"Expected string, got {type(value).__name__}"
            return True, ""
            
        elif data_type == FieldDataType.number.value:
            logger.info(f"Checking that {value} is a number")
            if not isinstance(value, (int, float)):
                return False, f"Expected number, got {type(value).__name__}"
            return True, ""
            
        elif data_type == FieldDataType.boolean.value:
            logger.info(f"Checking that {value} is a boolean")
            if not isinstance(value, bool):
                return False, f"Expected boolean, got {type(value).__name__}"
            return True, ""
            
        elif data_type == FieldDataType.date.value:
            logger.info(f"Checking that {value} is a date string")
            if not isinstance(value, str):
                return False, f"Expected string for date, got {type(value).__name__}"
            try:
                datetime.fromisoformat(value)
                return True, ""
            except ValueError as e:
                return False, f"Invalid date format: {str(e)}"
                
        elif data_type == FieldDataType.url.value:
            logger.info(f"Checking that {value} is a URL string")
            if not isinstance(value, str):
                return False, f"Expected string for URL, got {type(value).__name__}"
            if not value.startswith(('http://', 'https://')):
                return False, "URL must start with http:// or https://"
            return True, ""
            
        elif data_type == FieldDataType.tag.value:
            logger.info(f"Checking that {value} is a list of tag IDs")
            if not isinstance(value, list):
                return False, f"Expected list for tags, got {type(value).__name__}"
            try:
                # Validate that all items in the list are valid UUIDs
                [UUID(tag_id) for tag_id in value]
                return True, ""
            except (ValueError, TypeError) as e:
                return False, f"Invalid tag ID format: {str(e)}"
                
        elif data_type == FieldDataType.dropdown.value:
            logger.info(f"Checking that {value} is a valid dropdown choice")
            if not isinstance(value, str):
                return False, f"Expected string for dropdown, got {type(value).__name__}"
                
            # Query for available choices for this fieldset
            choices = session.query(DropdownChoice).filter(
                DropdownChoice.fieldset_id == fieldset_id
            ).all()
            
            logger.info(f"Found {len(choices)} dropdown choices for fieldset {fieldset_id}")
            
            # Check if the value matches any of the available choices
            if not any(choice.choice_value == value for choice in choices):
                available_values = [choice.choice_value for choice in choices]
                return False, f"Value '{value}' not found in dropdown choices: {available_values}"
            return True, ""
        
        else:
            error_msg = f"Unknown data type: {data_type}"
            logger.error(error_msg)
            return False, error_msg
            
    except Exception as e:
        error_msg = f"Unexpected error validating data type {data_type}: {str(e)}"
        logger.error(error_msg)
        return False, error_msg

def find_or_create_user(
    session: Session, 
    organization_id: UUID, 
    user_data: Dict[str, Any]
) -> Tuple[Optional[UUID], Optional[UUID], str]:
    """
    Find an existing user or create a new user contact for placeholder
    
    Args:
        session: Database session
        organization_id: Organization ID (UUID)
        user_data: User data dictionary with user details
    
    Returns:
        Tuple of (user_contact_id, user_id, error_message) where user_id may be None for placeholder contacts
    """
    try:
        logger.info(f"Processing user data: {user_data}")
        
        # Case 1: User ID is provided - look up existing user
        if user_data.get('user_id'):
            try:
                user_id_uuid = UUID(user_data['user_id'])
                logger.info(f"Looking up existing user with ID: {user_id_uuid}")
                
                # Query for both user_contact and user in a single join
                result = session.query(UserContact, User).outerjoin(
                    User, User.id == UserContact.id
                ).filter(
                    UserContact.id == user_id_uuid
                ).first()
                
                if not result:
                    error_msg = f"User contact with ID {user_id_uuid} not found"
                    logger.error(error_msg)
                    return None, None, error_msg
                    
                user_contact, user = result
                logger.info(f"Found user contact: {user_contact.id}, user: {user.id if user else None}")
                
                # If this is a full user, verify organization
                if user:
                    if user_data.get('organization_id'):
                        org_id = UUID(user_data['organization_id'])
                        if user.organization_id != org_id:
                            error_msg = f"User {user_id_uuid} does not belong to organization {org_id}"
                            logger.error(error_msg)
                            return None, None, error_msg
                    else:
                        error_msg = f"Organization ID required for full user {user_id_uuid}"
                        logger.error(error_msg)
                        return None, None, error_msg
                        
                    return user_contact.id, user.id, ""
                else:
                    # This is just a placeholder contact
                    logger.info(f"Using placeholder contact: {user_contact.id}")
                    return user_contact.id, None, ""
                    
            except ValueError as e:
                error_msg = f"Invalid UUID format for user_id '{user_data['user_id']}': {str(e)}"
                logger.error(error_msg)
                return None, None, error_msg
        
        # Case 2: Email, firstname, lastname provided - look up or create placeholder user
        elif user_data.get('email') and user_data.get('first_name') and user_data.get('last_name'):
            email = user_data['email']
            first_name = user_data['first_name']
            last_name = user_data['last_name']
            user_type = user_data.get('type', 'Contact')
            avatar_image = user_data.get('avatar_image')
            
            logger.info(f"Looking up or creating placeholder user with email: {email}")
            
            # Check if a user contact with this email already exists
            existing_contact = session.query(UserContact).filter(
                UserContact.email == email
            ).first()
            
            if existing_contact:
                # User contact already exists, return its ID
                logger.info(f"Found existing contact: {existing_contact.id}")
                return existing_contact.id, None, ""
            else:
                # Create a new user contact
                logger.info(f"Creating new user contact for email: {email}")
                new_contact = UserContact(
                    email=email,
                    first_name=first_name,
                    last_name=last_name,
                    user_type=user_type,
                    avatar_image=avatar_image
                )
                
                session.add(new_contact)
                session.flush()  # Get the ID
                
                logger.info(f"Created new user contact: {new_contact.id}")
                return new_contact.id, None, ""
        
        # Case 3: Invalid user data
        else:
            error_msg = f"Invalid user data: missing required fields. Provided: {list(user_data.keys())}"
            logger.error(error_msg)
            return None, None, error_msg
            
    except Exception as e:
        error_msg = f"Unexpected error processing user data: {str(e)}"
        logger.error(error_msg)
        return None, None, error_msg

def validate_users(session: Session, users: List[Dict[str, Any]]) -> Tuple[bool, str]:
    """
    Validate users data structure - basic format validation
    
    Args:
        session: Database session
        users: List of user objects
    
    Returns:
        Tuple[bool, str]: (True, "") if validation passes, (False, error_message) otherwise
    """
    if not users:
        logger.info("No users to validate")
        return True, ""
    
    try:
        logger.info(f"Validating {len(users)} users")
        
        # Separate users with user_id and those without
        users_with_id = []
        users_without_id = []
        
        for user_data in users:
            if user_data.get('user_id'):
                users_with_id.append(user_data)
            else:
                users_without_id.append(user_data)
        
        logger.info(f"Found {len(users_with_id)} users with ID, {len(users_without_id)} users without ID")
        
        # Validate users with user_id in a single query
        if users_with_id:
            # Collect all user IDs and organization IDs
            user_ids = []
            org_ids = []
            for user_data in users_with_id:
                try:
                    user_ids.append(UUID(user_data['user_id']))
                    if user_data.get('organization_id'):
                        org_ids.append(UUID(user_data['organization_id']))
                except ValueError as e:
                    error_msg = f"Invalid UUID format in user data: {user_data}. Error: {str(e)}"
                    logger.error(error_msg)
                    return False, error_msg
            
            logger.info(f"Validating user IDs: {user_ids}")
            
            # Query for all users in a single database call
            existing_users = session.query(User).filter(
                User.id.in_(user_ids)
            ).all()
            
            logger.info(f"Found {len(existing_users)} existing users")
            
            # Create a set of found user IDs for quick lookup
            found_user_ids = {str(u.id) for u in existing_users}
            
            # Check if all users exist
            for user_data in users_with_id:
                if user_data['user_id'] not in found_user_ids:
                    error_msg = f"User {user_data['user_id']} not found in database"
                    logger.error(error_msg)
                    return False, error_msg
        
        # Validate users without user_id (placeholder users)
        for i, user_data in enumerate(users_without_id):
            logger.info(f"Validating placeholder user {i+1}: {user_data.get('email', 'NO_EMAIL')}")
            
            if not (user_data.get('email') and user_data.get('first_name') and user_data.get('last_name')):
                error_msg = f"Missing required fields for placeholder user {i+1}. Required: email, first_name, last_name. Provided: {list(user_data.keys())}"
                logger.error(error_msg)
                return False, error_msg
            
            # Check for unexpected fields
            allowed_fields = {'email', 'first_name', 'last_name', 'avatar_image', 'type', 'involvement_role'}
            extra_fields = set(user_data.keys()) - allowed_fields
            if extra_fields:
                error_msg = f"Unexpected fields in placeholder user data: {extra_fields}. Allowed: {allowed_fields}"
                logger.error(error_msg)
                return False, error_msg
        
        logger.info("All users validated successfully")
        return True, ""
        
    except Exception as e:
        error_msg = f"Unexpected error validating users: {str(e)}"
        logger.error(error_msg)
        return False, error_msg

def validate_files(session: Session, organization_id: str, files: List[str]) -> Tuple[bool, str]:
    """
    Validate that files exist and belong to the organization
    
    Args:
        session: Database session
        organization_id: Organization ID (UUID string)
        files: List of file IDs
    
    Returns:
        Tuple[bool, str]: (True, "") if validation passes, (False, error_message) otherwise
    """
    if not files:
        logger.info("No files to validate")
        return True, ""
    
    try:
        logger.info(f"Validating {len(files)} files for organization: {organization_id}")
        
        # Convert organization_id to UUID object
        org_uuid = UUID(organization_id)
        
        # Convert all file IDs to UUID objects
        file_uuids = [UUID(file_id) for file_id in files]
        logger.info(f"File UUIDs to validate: {file_uuids}")
        
        # Query for all files in a single database call
        existing_files = session.query(File).filter(
            File.organization_id == org_uuid,
            File.id.in_(file_uuids)
        ).all()
        
        logger.info(f"Found {len(existing_files)} existing files")
        
        # Create a set of found file IDs for quick lookup
        found_file_ids = {str(f.id) for f in existing_files}
        
        # Check if all requested files exist
        for file_id in files:
            if file_id not in found_file_ids:
                error_msg = f"File {file_id} does not exist or does not belong to organization {organization_id}"
                logger.error(error_msg)
                return False, error_msg
        
        logger.info("All files validated successfully")
        return True, ""
        
    except ValueError as e:
        error_msg = f"Invalid UUID format in file validation: {str(e)}"
        logger.error(error_msg)
        return False, error_msg
    except Exception as e:
        error_msg = f"Unexpected error validating files: {str(e)}"
        logger.error(error_msg)
        return False, error_msg

def validate_deal_source(deal_source: str) -> Tuple[Optional[SourceType], str]:
    """
    Validate that the deal source is one of the allowed values and return the corresponding enum
    
    Args:
        deal_source: The deal source to validate
    
    Returns:
        Tuple[Optional[SourceType], str]: (SourceType enum, "") if validation passes, (None, error_message) otherwise
    """
    if not deal_source:
        logger.info("No deal source provided, defaulting to internal")
        return SourceType.internal, ""
    
    try:
        logger.info(f"Validating deal source: {deal_source}")
        
        # Convert the string to the corresponding enum value
        source_type = SourceType[deal_source.lower()]
        logger.info(f"Valid deal source: {source_type}")
        return source_type, ""
        
    except KeyError:
        error_msg = f"Invalid deal source: {deal_source}. Must be one of: {', '.join(e.name for e in SourceType)}"
        logger.error(error_msg)
        return None, error_msg
    except Exception as e:
        error_msg = f"Unexpected error validating deal source: {str(e)}"
        logger.error(error_msg)
        return None, error_msg

def validate_funding_stage(funding_stage: str) -> Tuple[Optional[FundingStageType], str]:
    """
    Validate that the funding stage is one of the allowed values and return the corresponding enum
    
    Args:
        funding_stage: The funding stage to validate
    
    Returns:
        Tuple[Optional[FundingStageType], str]: (FundingStageType enum, "") if validation passes, (None, error_message) otherwise
    """
    if not funding_stage:
        logger.info("No funding stage provided, will be set to NULL")
        return None, ""
    
    try:
        logger.info(f"Validating funding stage: {funding_stage}")
        
        # Map string values to enum values
        stage_mapping = {
            'pre-seed': FundingStageType.pre_seed,
            'seed': FundingStageType.seed,
            'series a': FundingStageType.series_a,
            'series A': FundingStageType.series_a,
            'series b': FundingStageType.series_b,
            'series B': FundingStageType.series_b,
            'series c+': FundingStageType.series_c_plus,
            'series C+': FundingStageType.series_c_plus,
            'ipo': FundingStageType.ipo,
            'IPO': FundingStageType.ipo,
            'other': FundingStageType.other
        }
        
        if funding_stage in stage_mapping:
            stage_type = stage_mapping[funding_stage]
            logger.info(f"Valid funding stage: {stage_type}")
            return stage_type, ""
        else:
            error_msg = f"Invalid funding stage: {funding_stage}. Must be one of: {', '.join(stage_mapping.keys())}"
            logger.error(error_msg)
            return None, error_msg
        
    except Exception as e:
        error_msg = f"Unexpected error validating funding stage: {str(e)}"
        logger.error(error_msg)
        return None, error_msg

def validate_deal_status(status: str) -> Tuple[Optional[DealStatusType], str]:
    """
    Validate that the deal status is one of the allowed values and return the corresponding enum
    
    Args:
        status: The deal status to validate
    
    Returns:
        Tuple[Optional[DealStatusType], str]: (DealStatusType enum, "") if validation passes, (None, error_message) otherwise
    """
    if not status:
        logger.info("No status provided, defaulting to active")
        return DealStatusType.active, ""
    
    try:
        logger.info(f"Validating deal status: {status}")
        
        # Convert the string to the corresponding enum value
        status_type = DealStatusType[status.lower()]
        logger.info(f"Valid deal status: {status_type}")
        return status_type, ""
        
    except KeyError:
        error_msg = f"Invalid deal status: {status}. Must be one of: {', '.join(e.name for e in DealStatusType)}"
        logger.error(error_msg)
        return None, error_msg
    except Exception as e:
        error_msg = f"Unexpected error validating deal status: {str(e)}"
        logger.error(error_msg)
        return None, error_msg

def validate_deal_flow_stage(session: Session, organization_id: str, stage_id: str) -> Tuple[Optional[UUID], str]:
    """
    Validate that the deal flow stage exists and belongs to the organization
    
    Args:
        session: Database session
        organization_id: Organization ID (UUID string)
        stage_id: Deal flow stage ID to validate
    
    Returns:
        Tuple[Optional[UUID], str]: (stage_id UUID, "") if validation passes, (None, error_message) otherwise
    """
    if not stage_id:
        logger.info("No deal flow stage provided, will use inbound stage")
        return None, ""
    
    try:
        logger.info(f"Validating deal flow stage: {stage_id}")
        
        # Convert to UUID objects
        org_uuid = UUID(organization_id)
        stage_uuid = UUID(stage_id)
        
        # Query for the stage
        stage = session.query(DealFlowStage).filter(
            DealFlowStage.organization_id == org_uuid,
            DealFlowStage.id == stage_uuid
        ).first()
        
        if not stage:
            error_msg = f"Deal flow stage {stage_id} does not exist or does not belong to organization {organization_id}"
            logger.error(error_msg)
            return None, error_msg
        
        logger.info(f"Valid deal flow stage: {stage.stage_name}")
        return stage_uuid, ""
        
    except ValueError as e:
        error_msg = f"Invalid UUID format for deal flow stage: {str(e)}"
        logger.error(error_msg)
        return None, error_msg
    except Exception as e:
        error_msg = f"Unexpected error validating deal flow stage: {str(e)}"
        logger.error(error_msg)
        return None, error_msg

def validate_and_create_founders(session: Session, organization_id: str, founders_data: List[Dict[str, Any]]) -> Tuple[List[UUID], str]:
    """
    Validate and create founders for the deal card
    
    Args:
        session: Database session
        organization_id: Organization ID (UUID string)
        founders_data: List of founder data dictionaries
    
    Returns:
        Tuple[List[UUID], str]: (list of founder IDs, "") if successful, ([], error_message) otherwise
    """
    if not founders_data:
        logger.info("No founders to process")
        return [], ""
    
    try:
        logger.info(f"Processing {len(founders_data)} founders")
        org_uuid = UUID(organization_id)
        founder_ids = []
        
        for i, founder_data in enumerate(founders_data):
            logger.info(f"Processing founder {i+1}: {founder_data}")
            
            # Validate required fields
            required_fields = {'first_name', 'last_name'}
            missing_fields = required_fields - set(founder_data.keys())
            if missing_fields:
                error_msg = f"Missing required fields for founder {i+1}: {', '.join(missing_fields)}"
                logger.error(error_msg)
                return [], error_msg
            
            # Check if founder already exists by email (if provided)
            existing_founder = None
            if founder_data.get('email'):
                existing_founder = session.query(Founder).filter(
                    Founder.organization_id == org_uuid,
                    Founder.email == founder_data['email']
                ).first()
            
            if existing_founder:
                logger.info(f"Using existing founder: {existing_founder.id}")
                founder_ids.append(existing_founder.id)
            else:
                # Create new founder
                logger.info(f"Creating new founder: {founder_data['first_name']} {founder_data['last_name']}")
                new_founder = Founder(
                    organization_id=org_uuid,
                    first_name=founder_data['first_name'],
                    last_name=founder_data['last_name'],
                    email=founder_data.get('email'),
                    linkedin_url=founder_data.get('linkedin_url'),
                    bio=founder_data.get('bio'),
                    role_at_company=founder_data.get('role_at_company')
                )
                
                session.add(new_founder)
                session.flush()  # Get the ID
                
                logger.info(f"Created new founder: {new_founder.id}")
                founder_ids.append(new_founder.id)
        
        logger.info(f"Successfully processed {len(founder_ids)} founders")
        return founder_ids, ""
        
    except ValueError as e:
        error_msg = f"Invalid UUID format in founder processing: {str(e)}"
        logger.error(error_msg)
        return [], error_msg
    except Exception as e:
        error_msg = f"Unexpected error processing founders: {str(e)}"
        logger.error(error_msg)
        return [], error_msg

def create_deal_card(session: Session, organization_id: str, data: Dict[str, Any]) -> Tuple[Optional[str], str]:
    """
    Create a new deal card with associated custom fields, files, and user involvements
    
    Args:
        session: Database session
        organization_id: Organization ID (UUID string)
        data: Dictionary containing deal card data
    
    Returns:
        Tuple[Optional[str], str]: (deal_card_id, "") if successful, (None, error_message) otherwise
    """
    try:
        logger.info(f"Creating deal card for organization: {organization_id}")
        logger.info(f"Deal card data: {data}")
        
        # Validate organization_id is a valid UUID
        org_uuid = UUID(organization_id)
        
        # Validate deal source if provided
        deal_source = data.get('deal_source', 'internal')
        source_type, error_msg = validate_deal_source(deal_source)
        if not source_type:
            return None, error_msg

        logger.info(f"Using deal source: {source_type}")
        
        # Validate funding stage if provided
        funding_stage_type = None
        if 'funding_stage' in data:
            funding_stage_type, error_msg = validate_funding_stage(data['funding_stage'])
            if error_msg:
                return None, error_msg
            logger.info(f"Using funding stage: {funding_stage_type}")
        
        # Validate deal status if provided
        status_type = DealStatusType.active  # default
        if 'status' in data:
            status_type, error_msg = validate_deal_status(data['status'])
            if not status_type:
                return None, error_msg
            logger.info(f"Using deal status: {status_type}")
        
        # Validate deal flow stage if provided, otherwise use inbound stage
        deal_flow_stage_id = None
        if 'deal_flow_stage_id' in data:
            deal_flow_stage_id, error_msg = validate_deal_flow_stage(session, organization_id, data['deal_flow_stage_id'])
            if error_msg:
                return None, error_msg
            logger.info(f"Using specified deal flow stage: {deal_flow_stage_id}")
        
        if not deal_flow_stage_id:
            # Find the inbound deal flow stage (display_order = 1)
            logger.info("Finding inbound deal flow stage")
            inbound_stage = session.query(DealFlowStage).filter(
                DealFlowStage.organization_id == org_uuid,
                DealFlowStage.display_order == 1
            ).first()
            
            if not inbound_stage:
                error_msg = f"Inbound stage not found for organization {organization_id}"
                logger.error(error_msg)
                return None, error_msg
            
            deal_flow_stage_id = inbound_stage.id
            logger.info(f"Found inbound stage: {inbound_stage.id}")
        
        # Process founders if provided
        founder_ids = []
        if 'founders' in data:
            founder_ids, error_msg = validate_and_create_founders(session, organization_id, data['founders'])
            if error_msg:
                return None, error_msg
        
        # Create deal card
        logger.info("Creating deal card record")
        deal_card = DealCard(
            organization_id=org_uuid,
            title=data['title'],
            description=data.get('description', ''),
            deal_source=source_type,
            user_source_id=UUID(data['user_source_id']) if data.get('user_source_id') else None,
            deal_flow_stage_id=deal_flow_stage_id,
            industry=data.get('industry'),
            location=data.get('location'),
            website=data.get('website'),
            funding_stage=funding_stage_type,
            one_liner=data.get('one_liner'),
            status=status_type,
            business_model=data.get('business_model'),
            traction_highlights=data.get('traction_highlights'),
            next_steps=data.get('next_steps'),
            last_action=data.get('last_action')
        )
        
        session.add(deal_card)
        session.flush()  # Get the deal_card.id
        
        logger.info(f"Created deal card with ID: {deal_card.id}")
        
        # Create custom fields if provided
        if 'custom' in data:
            logger.info("Processing custom fields")
            custom_fields = data['custom']
            
            # Get all fieldset IDs from the custom fields
            fieldset_ids = [UUID(field_id) for field_id in custom_fields.keys()]
            logger.info(f"Fieldset IDs: {fieldset_ids}")
            
            # Fetch all fieldsets in a single query
            fieldsets = session.query(DealCardFieldset).filter(
                DealCardFieldset.organization_id == org_uuid,
                DealCardFieldset.id.in_(fieldset_ids)
            ).all()
            
            logger.info(f"Found {len(fieldsets)} fieldsets")
            
            # Create a dictionary for quick lookup
            fieldset_dict = {str(fs.id): fs for fs in fieldsets}
            
            # Process each custom field
            for field_id, field_value in custom_fields.items():
                logger.info(f"Processing custom field {field_id} with value: {field_value}")
                
                fieldset = fieldset_dict.get(field_id)
                if not fieldset:
                    error_msg = f"Fieldset {field_id} not found for organization {organization_id}"
                    logger.error(error_msg)
                    return None, error_msg
                
                if fieldset.data_type == FieldDataType.tag:
                    # For tag fields, create DealCardTag entries
                    logger.info(f"Creating tag entries for field {field_id}")
                    if isinstance(field_value, list):
                        for tag_id in field_value:
                            deal_card_tag = DealCardTag(
                                organization_id=org_uuid,
                                deal_card_id=deal_card.id,
                                tag_id=UUID(tag_id),
                                fieldset_id=fieldset.id
                            )
                            session.add(deal_card_tag)
                            logger.info(f"Added tag {tag_id} to deal card")
                    else:
                        error_msg = f"Tag field {field_id} requires a list of tag IDs, got {type(field_value)}"
                        logger.error(error_msg)
                        return None, error_msg
                else:
                    # For other field types, create DealCardCustomField
                    logger.info(f"Creating custom field entry for {field_id}")
                    custom_field = DealCardCustomField(
                        organization_id=org_uuid,
                        deal_card_id=deal_card.id,
                        deal_card_fieldset_id=fieldset.id,
                        field_value=str(field_value) if field_value is not None else None
                    )
                    session.add(custom_field)
                    logger.info(f"Added custom field {field_id} to deal card")
        
        # Create file associations if provided
        if 'files' in data:
            logger.info(f"Processing {len(data['files'])} file associations")
            for file_id in data['files']:
                logger.info(f"Associating file {file_id} with deal card")
                deal_file = DealFile(
                    organization_id=org_uuid,
                    deal_card_id=deal_card.id,
                    file_id=UUID(file_id)
                )
                session.add(deal_file)
        
        # Create user involvements if provided
        if 'users' in data:
            logger.info(f"Processing {len(data['users'])} user involvements")
            for i, user_data in enumerate(data['users']):
                logger.info(f"Processing user {i+1}: {user_data}")
                
                user_contact_id, user_id, error_msg = find_or_create_user(session, org_uuid, user_data)
                if not user_contact_id:
                    logger.error(f"Failed to find or create user for data: {user_data}. Error: {error_msg}")
                    return None, f"User processing failed: {error_msg}"
                
                # Use user_id if available, otherwise use user_contact_id
                involvement_user_id = user_id if user_id else user_contact_id
                
                logger.info(f"Creating user involvement for user: {involvement_user_id}")
                involvement = UserDealInvolvement(
                    user_id=involvement_user_id,
                    deal_card_id=deal_card.id,
                    involvement_role=user_data.get('involvement_role')
                )
                session.add(involvement)
        
        # Create founder associations if provided
        if founder_ids:
            logger.info(f"Creating {len(founder_ids)} founder associations")
            for founder_id in founder_ids:
                logger.info(f"Associating founder {founder_id} with deal card")
                deal_card_founder = DealCardFounder(
                    deal_card_id=deal_card.id,
                    founder_id=founder_id
                )
                session.add(deal_card_founder)
        
        logger.info("Committing transaction")
        session.commit()
        
        logger.info(f"Successfully created deal card: {deal_card.id}")
        return str(deal_card.id), ""
        
    except SQLAlchemyError as e:
        error_msg = f"Database error creating deal card: {str(e)}"
        logger.error(error_msg)
        session.rollback()
        return None, error_msg
    except ValueError as e:
        error_msg = f"Invalid data format creating deal card: {str(e)}"
        logger.error(error_msg)
        session.rollback()
        return None, error_msg
    except Exception as e:
        error_msg = f"Unexpected error creating deal card: {str(e)}"
        logger.error(error_msg)
        session.rollback()
        return None, error_msg

def lambda_handler(event, context):
    """
    Lambda handler for creating a new deal card
    
    Args:
        event: Lambda event containing request data
        context: Lambda context
    
    Returns:
        dict: API Gateway response
    """
    logger.info("Starting lambda_handler for create-deal-card")
    logger.info(f"Event: {json.dumps(event, default=str)}")
    
    try:
        # Initialize Frontegg handler for authentication
        logger.info("Initializing Frontegg handler")
        frontegg = FronteggHandler(event, context)
        
        # Validate authentication
        logger.info("Validating authentication")
        if not frontegg.is_authenticated():
            logger.error("User is not authenticated")
            return frontegg.unauthorized_response("User is not authenticated")
        
        # Get user and organization IDs
        user_id = frontegg.get_user()
        organization_id = frontegg.get_organization()
        
        logger.info(f"Authenticated user: {user_id}")
        logger.info(f"Organization: {organization_id}")
        
        # Parse request body
        logger.info("Parsing request body")
        body = frontegg.get_body()
        logger.info(f"Request body: {json.dumps(body, default=str)}")
        
        # Validate required fields
        required_fields = {'title'}
        missing_fields = required_fields - set(body.keys())
        logger.info(f"Checking required fields. Missing: {missing_fields}")
        
        if missing_fields:
            error_msg = f"Missing these required fields: {', '.join(missing_fields)}"
            logger.error(error_msg)
            return frontegg.bad_request_response(error_msg)
        
        # Get database session
        logger.info("Getting database session")
        session = db_connector.get_session(SECRET_NAME)
        
        try:
            # Validate custom fields if present
            custom_fields = body.get('custom', {})
            if custom_fields:
                logger.info("Validating custom fields")
                is_valid, error_msg = validate_custom_fields(session, organization_id, custom_fields)
                if not is_valid:
                    logger.error(f"Custom field validation failed: {error_msg}")
                    return frontegg.bad_request_response(f"Invalid custom fields: {error_msg}")
            
            # Validate users if present
            users = body.get('users', [])
            if users:
                logger.info("Validating users")
                is_valid, error_msg = validate_users(session, users)
                if not is_valid:
                    logger.error(f"User validation failed: {error_msg}")
                    return frontegg.bad_request_response(f"Invalid users: {error_msg}")
            
            # Validate files if present
            files = body.get('files', [])
            if files:
                logger.info("Validating files")
                is_valid, error_msg = validate_files(session, organization_id, files)
                if not is_valid:
                    logger.error(f"File validation failed: {error_msg}")
                    return frontegg.bad_request_response(f"Invalid files: {error_msg}")
            
            # Validate funding stage if present
            if 'funding_stage' in body:
                logger.info("Validating funding stage")
                _, error_msg = validate_funding_stage(body['funding_stage'])
                if error_msg:
                    logger.error(f"Funding stage validation failed: {error_msg}")
                    return frontegg.bad_request_response(f"Invalid funding stage: {error_msg}")
            
            # Validate deal status if present
            if 'status' in body:
                logger.info("Validating deal status")
                _, error_msg = validate_deal_status(body['status'])
                if error_msg:
                    logger.error(f"Deal status validation failed: {error_msg}")
                    return frontegg.bad_request_response(f"Invalid deal status: {error_msg}")
            
            # Validate deal flow stage if present
            if 'deal_flow_stage_id' in body:
                logger.info("Validating deal flow stage")
                _, error_msg = validate_deal_flow_stage(session, organization_id, body['deal_flow_stage_id'])
                if error_msg:
                    logger.error(f"Deal flow stage validation failed: {error_msg}")
                    return frontegg.bad_request_response(f"Invalid deal flow stage: {error_msg}")
            
            # Validate user_source_id if present
            if body.get('user_source_id'):
                try:
                    UUID(body['user_source_id'])
                except ValueError:
                    error_msg = f"Invalid UUID format for user_source_id: {body['user_source_id']}"
                    logger.error(error_msg)
                    return frontegg.bad_request_response(error_msg)
            
            # Validate website URL format if present
            if body.get('website'):
                website = body['website']
                if not website.startswith(('http://', 'https://')):
                    error_msg = "Website URL must start with http:// or https://"
                    logger.error(error_msg)
                    return frontegg.bad_request_response(error_msg)
            
            # Validate founders if present
            founders = body.get('founders', [])
            if founders:
                logger.info("Validating founders")
                if not isinstance(founders, list):
                    error_msg = "Founders must be a list"
                    logger.error(error_msg)
                    return frontegg.bad_request_response(error_msg)
                
                for i, founder in enumerate(founders):
                    if not isinstance(founder, dict):
                        error_msg = f"Founder {i+1} must be a dictionary"
                        logger.error(error_msg)
                        return frontegg.bad_request_response(error_msg)
                    
                    required_founder_fields = {'first_name', 'last_name'}
                    missing_founder_fields = required_founder_fields - set(founder.keys())
                    if missing_founder_fields:
                        error_msg = f"Missing required fields for founder {i+1}: {', '.join(missing_founder_fields)}"
                        logger.error(error_msg)
                        return frontegg.bad_request_response(error_msg)
            
            # Create the deal card
            logger.info("Creating deal card")
            deal_card_id, error_msg = create_deal_card(session, organization_id, body)
            
            if not deal_card_id:
                logger.error(f"Failed to create deal card: {error_msg}")
                return frontegg.create_response(500, {'message': f'Error creating deal card: {error_msg}'})
            
            # Return success response
            logger.info(f"Successfully created deal card: {deal_card_id}")
            return frontegg.success_response(
                data={'id': deal_card_id},
                message='Deal card created successfully',
                status_code=201
            )
            
        except SQLAlchemyError as e:
            error_msg = f"Database error: {str(e)}"
            logger.error(error_msg)
            return frontegg.create_response(500, {'message': error_msg})
        except Exception as e:
            error_msg = f"Error processing request: {str(e)}"
            logger.error(error_msg)
            return frontegg.create_response(500, {'message': error_msg})
        
        finally:
            # Close database session
            logger.info("Closing database session")
            session.close()
            
    except Exception as e:
        error_msg = f"Unexpected error in lambda_handler: {str(e)}"
        logger.error(error_msg)
        return {
            'statusCode': 500,
            'body': json.dumps({'message': error_msg})
        }