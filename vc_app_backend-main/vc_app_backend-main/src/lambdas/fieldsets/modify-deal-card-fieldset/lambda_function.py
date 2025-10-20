import json
import boto3
import os
import logging
from datetime import datetime
from uuid import UUID

from vc.models import DealCardFieldset, DropdownChoice
from vc.models.enums import FieldDataType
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
    Main Lambda handler function
    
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
            return auth.forbidden_response("You do not have permission to create fieldsets")
        
        # Get request body
        body = auth.get_body()
        fieldReference = None
        fieldset = None
        
        # Check for fieldset value
        if 'fieldset' in body:
            fieldset = body['fieldset']
            if not isinstance(fieldset, dict):
                return auth.bad_request_response("'fieldset' must be an object")
            elif not ('name' in fieldset and 'description' in fieldset):
                return auth.bad_request_response("No valid fields ['name', 'description'] provided.")
        else:
            return auth.bad_request_response("Missing required fields: 'fieldset'")
        
        if not ('pathParameters' in event and 'id' in event['pathParameters']):
            return auth.bad_request_response("Missing required id")
        
        try:
            session = db_connector.get_session(SECRET_NAME)

            fieldReference = event['pathParameters']['id']

            # Look up the existing fieldset by UUID
            existing_fieldset = session.query(DealCardFieldset).filter_by(
                organization_id=UUID(auth.get_organization()),
                id=UUID(fieldReference)  # Use the UUID as reference
            ).first()
            
            if not existing_fieldset:
                return auth.not_found_response(f"Fieldset with ID '{fieldReference}' not found")
            
            # Update the field name
            if 'name' in fieldset:
                existing_fieldset.field_name = fieldset['name']
            if 'description' in fieldset:
                existing_fieldset.field_description = fieldset['description']
            
            # If this is a dropdown fieldset and choices are provided, update them
            if existing_fieldset.data_type == FieldDataType.dropdown and 'choices' in fieldset:
                if not isinstance(fieldset['choices'], list):
                    return auth.bad_request_response("'choices' must be a list for dropdown fieldsets")
                
                # Delete existing choices
                session.query(DropdownChoice).filter(
                    DropdownChoice.fieldset_id == existing_fieldset.id
                ).delete(synchronize_session=False)
                
                # Create new choices
                for i, choice in enumerate(fieldset['choices']):
                    if not isinstance(choice, dict):
                        return auth.bad_request_response("Each choice must be an object")
                    if 'value' not in choice or 'label' not in choice:
                        return auth.bad_request_response("Each choice must have 'value' and 'label' fields")
                    
                    new_choice = DropdownChoice(
                        organization_id=UUID(auth.get_organization()),
                        fieldset_id=existing_fieldset.id,
                        choice_value=choice['value'],
                        choice_label=choice['label'],
                        display_order=i
                    )
                    session.add(new_choice)
            
            # The session automatically tracks the change
            session.commit()
            
            # Format response
            response_data = {
                'id': str(existing_fieldset.id),
                'created': existing_fieldset.created.isoformat() if hasattr(existing_fieldset, 'created') else None,
                'organization_id': str(existing_fieldset.organization_id),
                'name': existing_fieldset.field_name,
                'description': existing_fieldset.field_description,
                'data_type': existing_fieldset.data_type.name
            }
            
            # If this is a dropdown fieldset, include the choices in the response
            if existing_fieldset.data_type == FieldDataType.dropdown:
                choices = session.query(DropdownChoice).filter(
                    DropdownChoice.fieldset_id == existing_fieldset.id
                ).order_by(DropdownChoice.display_order).all()
                
                response_data['choices'] = [
                    {
                        'value': choice.choice_value,
                        'label': choice.choice_label,
                        'display_order': choice.display_order
                    }
                    for choice in choices
                ]
            
            return auth.success_response(
                data=response_data,
                message="Fieldset updated successfully",
                status_code=200
            )
            
        except Exception as e:
            session.rollback()
            logger.error(f"Database error: {str(e)}")
            raise e
        finally:
            session.close()
            
    except Exception as e:
        logger.error(f"Error creating fieldset: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'message': 'An error occurred while creating the fieldset',
                'error': str(e)
            })
        }