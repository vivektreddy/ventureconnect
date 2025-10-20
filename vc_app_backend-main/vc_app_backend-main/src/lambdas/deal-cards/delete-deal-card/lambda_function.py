import json
import logging
import os
from uuid import UUID
from typing import Dict, Any, List, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

# Import custom modules
from vc.utils import FronteggHandler, SecretsManager
from vc.dataservices import DatabaseConnector
from vc.models.enums import FieldDataType


# Import ORM models - updated imports
from vc.models import DealFlowStage, DealCard, DealCardCustomField, DealCardFieldset
from vc.models import DealFile, UserDealInvolvement, User, UserContact, File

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

def delete_deal_card(session: Session, organization_id: str, deal_card_id: str) -> bool:
    """
    Delete a deal card - associated entities will be cascade deleted
    """
    try:
        # Convert organization_id and deal_card_id to UUID objects
        org_uuid = UUID(organization_id)
        deal_uuid = UUID(deal_card_id)
        
        # Verify the deal card exists and belongs to the organization
        deal_card = session.query(DealCard).filter(
            DealCard.id == deal_uuid,
            DealCard.organization_id == org_uuid
        ).first()
        
        if not deal_card:
            logger.error(f"Deal card {deal_card_id} does not exist or does not belong to organization {organization_id}")
            return False
        
        # Delete the deal card - cascading deletes will handle related records
        session.delete(deal_card)
        
        # Commit the transaction
        session.commit()
        
        return True
        
    except Exception as e:
        # Rollback in case of error
        session.rollback()
        logger.error(f"Error deleting deal card: {str(e)}")
        return False

def lambda_handler(event, context):
    """
    Main Lambda handler function for deleting a deal card
    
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
    user_id = frontegg.get_user()
    organization_id = frontegg.get_organization()
    
    # Get deal card ID from path parameters
    path_parameters = event.get('pathParameters', {}) or {}
    deal_card_id = path_parameters.get('id')
    
    # Validate that deal card ID was provided and is not empty
    if not deal_card_id or deal_card_id.strip() == '':
        return frontegg.bad_request_response("Deal card ID is required")
        
    # Basic UUID format validation
    try:
        UUID(deal_card_id)
    except ValueError:
        return frontegg.bad_request_response("Invalid deal card ID format")
    
    try:
        UUID(organization_id)
    except ValueError:
        return frontegg.bad_request_response("Invalid organization ID format")
    
    # Get database session
    session = db_connector.get_session(SECRET_NAME)
    
    try:
        # Delete the deal card
        success = delete_deal_card(session, organization_id, deal_card_id)
        
        if not success:
            return frontegg.create_response(404, {'message': 'Deal card not found or could not be deleted'})
        
        # Return success response
        return frontegg.no_content_response()
        
    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        return frontegg.create_response(500, {'message': f'Internal server error: {str(e)}'})
    
    finally:
        # Close database session
        session.close()