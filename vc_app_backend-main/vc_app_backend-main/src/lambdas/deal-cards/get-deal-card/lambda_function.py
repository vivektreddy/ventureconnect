import json
import logging
import os
from uuid import UUID
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

# Import custom modules
from vc.utils import FronteggHandler, SecretsManager
from vc.dataservices import DatabaseConnector


# Import ORM models - updated imports
from vc.models import DealCard, DealCardCustomField, DealCardFieldset, DealFile
from vc.models import UserDealInvolvement, User, UserContact, File, Comment

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

SECRET_NAME = os.getenv('DB_SECRET_NAME', '')
# Define region_name (using default from environment or us-east-1)
REGION_NAME = os.environ.get('AWS_REGION', 'us-east-1')

# Create an instance of the SecretsManager
secrets_manager = SecretsManager(region_name=REGION_NAME)
# Create an instance of the DatabaseConnector
db_connector = DatabaseConnector(secrets_manager, REGION_NAME)

def get_deal_card_data(session: Session, deal_card_id: str, organization_id: str) -> Optional[Dict[str, Any]]:
    """
    Get a deal card and all related information
    
    Args:
        session: Database session
        deal_card_id: Deal card ID (UUID string)
        organization_id: Organization ID (UUID string)
    
    Returns:
        dict: Deal card data if successful, None otherwise
    """
    try:
        # Convert deal_card_id and organization_id to UUID objects
        deal_uuid = UUID(deal_card_id)
        org_uuid = UUID(organization_id)
        
        # Query the deal card using ORM
        deal_card = session.query(DealCard).filter(
            DealCard.id == deal_uuid,
            DealCard.organization_id == org_uuid
        ).first()
        
        # If deal card not found, return None
        if not deal_card:
            logger.error(f"Deal card {deal_card_id} not found for organization {organization_id}")
            return None
        
        # Build the base response - expanded
        result = {
            "id": str(deal_card.id),
            "created": deal_card.created.isoformat() if deal_card.created else None,
            "name": deal_card.title,
            "description": deal_card.description,
            "industry": deal_card.industry,
            "location": deal_card.location,
            "website": deal_card.website,
            "funding_stage": deal_card.funding_stage.value if deal_card.funding_stage else None,
            "last_updated": deal_card.last_updated.isoformat() if deal_card.last_updated else None,
            "one_liner": deal_card.one_liner,
            "status": deal_card.status.value if deal_card.status else None,
            "business_model": deal_card.business_model,
            "traction_highlights": deal_card.traction_highlights,
            "next_steps": deal_card.next_steps,
            "last_action": deal_card.last_action,
            "deal_source": deal_card.deal_source.value if deal_card.deal_source else None,
            "user_source": {
                "id": str(deal_card.source_user.id) if deal_card.source_user else None,
                "name": f"{deal_card.source_user.first_name} {deal_card.source_user.last_name}" if deal_card.source_user else None,
                "email": deal_card.source_user.email if deal_card.source_user else None
            } if deal_card.source_user else None,
            "deal_flow_stage": {
                "id": str(deal_card.deal_flow_stage.id) if deal_card.deal_flow_stage else None,
                "name": deal_card.deal_flow_stage.stage_name if deal_card.deal_flow_stage else None
            },
            "custom_fields": {},
            "users": []
        }
        
        # Add custom fields
        for custom_field in deal_card.custom_fields:
            fieldset = custom_field.fieldset
            # Convert stored string value to appropriate type based on fieldset data_type
            field_value = custom_field.field_value
            if fieldset.data_type.value == 'boolean':
                field_value = field_value.lower() == 'true' if field_value else None
            elif fieldset.data_type.value == 'number':
                try:
                    if field_value and '.' in field_value:
                        field_value = float(field_value)
                    elif field_value:
                        field_value = int(field_value)
                except ValueError:
                    pass
            
            result["custom_fields"][fieldset.field_name] = field_value
        
        # Add tag fields
        for tag in deal_card.tags:
            fieldset = tag.fieldset
            if fieldset.field_name not in result["custom_fields"]:
                result["custom_fields"][fieldset.field_name] = []
            result["custom_fields"][fieldset.field_name].append(str(tag.tag_id))
        
        # Add users - updated to handle the new UserContact and User relationship
        for involvement in deal_card.user_involvements:
            # The user_contact is already available through the relationship
            user_contact = involvement.user_contact

            result["users"].append({
                "id": str(user_contact.id),
                "name": f"{user_contact.first_name} {user_contact.last_name}",
                "email": user_contact.email,
                "type": user_contact.user_type,
                "role": involvement.involvement_role,
                "avatar": user_contact.avatar_image,
            })
        
        return result
        
    except ValueError as e:
        logger.error(f"Invalid UUID format: {str(e)}")
        return None
    except SQLAlchemyError as e:
        logger.error(f"Database error retrieving deal card: {str(e)}")
        return None
    except Exception as e:
        logger.error(f"Error retrieving deal card: {str(e)}")
        return None

def lambda_handler(event, context):
    """
    Main Lambda handler function
    
    Args:
        event: Lambda event
        context: Lambda context
    
    Returns:
        dict: API Gateway response
    """

    # Create FronteggHandler instance for auth
    frontegg = FronteggHandler(event, context)
    
    # Validate authentication
    if not frontegg.is_authenticated():
        return frontegg.unauthorized_response("User is not authenticated")
    
    # Get user and organization IDs
    organization_id = frontegg.get_organization()
    
    # Extract deal card ID from path parameters
    path_parameters = event.get('pathParameters', {})
    if not path_parameters or 'id' not in path_parameters:
        return frontegg.bad_request_response("Deal card ID is required")
    
    deal_card_id = path_parameters.get('id')
    
    # Get database session
    session = db_connector.get_session(SECRET_NAME)
    
    try:
        # Get deal card data
        deal_card_data = get_deal_card_data(session, deal_card_id, organization_id)
        
        if not deal_card_data:
            return frontegg.not_found_response("Deal card not found")
        
        # Return success response
        return frontegg.success_response(
            data=deal_card_data,
            message='Deal card retrieved successfully'
        )
        
    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        return frontegg.create_response(500, {'message': f'Internal server error: {str(e)}'})
    
    finally:
        # Close database session
        session.close()