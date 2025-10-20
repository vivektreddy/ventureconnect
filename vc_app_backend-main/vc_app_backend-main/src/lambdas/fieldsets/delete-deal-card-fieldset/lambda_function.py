import json
import os
import logging
from datetime import datetime
from uuid import UUID

from vc.models import DealCardFieldset, DealCardCustomField, DealCardTag
from vc.utils import FronteggHandler, SecretsManager
from vc.dataservices import DatabaseConnector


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

def lambda_handler(event, context):
    """
    Lambda handler function for deleting a fieldset and associated custom field values
    
    Args:
        event: Lambda event object
        context: Lambda context object
    
    Returns:
        dict: API Gateway response
    """
    try:
        
        # Initialize the Frontegg handler
        auth = FronteggHandler(event, context)
        
        # Check authentication
        if not auth.is_authenticated():
            return auth.unauthorized_response("Missing user or organization information")
        
        # Check if user has permission (defaults to ['admin', 'editor'])
        if not auth.check_permission():
            return auth.forbidden_response("You do not have permission to delete fieldsets")
        
        # Check for id provided in the path parameters
        if not ('pathParameters' in event and 'id' in event['pathParameters']):
            return auth.bad_request_response("Missing required id")
        
        fieldset_id = event['pathParameters']['id']

        # Validate UUID format
        try:
            fieldset_uuid = UUID(fieldset_id)
        except ValueError:
            return auth.bad_request_response("Invalid UUID format for given id")

        organization_id = auth.get_organization()
        
        # Create session for database operations
        try:
            session = db_connector.get_session(SECRET_NAME)

            # First, check if the fieldset exists and belongs to the organization
            fieldset = session.query(DealCardFieldset).filter(
                DealCardFieldset.id == fieldset_uuid,
                DealCardFieldset.organization_id == UUID(organization_id)
            ).first()
            
            if not fieldset:
                return auth.not_found_response(f"Fieldset with ID {fieldset_id} not found in your organization")
            
            # Delete all custom field values associated with this fieldset
            deleted_custom_fields_count = session.query(DealCardCustomField).filter(
                DealCardCustomField.deal_card_fieldset_id == fieldset_uuid,
                DealCardCustomField.organization_id == UUID(organization_id)
            ).delete(synchronize_session=False)
            
            # Delete all tag associations for this fieldset
            deleted_tag_count = session.query(DealCardTag).filter(
                DealCardTag.fieldset_id == fieldset_uuid,
                DealCardTag.organization_id == UUID(organization_id)
            ).delete(synchronize_session=False)
            
            # Now delete the fieldset itself
            session.delete(fieldset)
            
            # Commit the transaction
            session.commit()
            
            return auth.no_content_response()
            
        except Exception as e:
            session.rollback()
            logger.error(f"Database error: {str(e)}")
            raise e
        finally:
            session.close()
            
    except Exception as e:
        logger.error(f"Error deleting fieldset: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'message': 'An error occurred while deleting the fieldset',
                'error': str(e)
            })
        }