import json
import boto3
import os
import logging
from datetime import datetime
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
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

def get_db_engine():
    """Create a database engine using SQLAlchemy with PostgreSQL."""
    try:
        logger.info("Starting to get DB connection")
        # Get credentials from Secrets Manager using the class
        secret = secrets_manager.get_secret(SECRET_NAME)
        
        # Extract connection parameters from secret
        db_host = secret.get('host', os.environ.get('DB_PROXY_ENDPOINT'))
        db_user = secret.get('username')
        db_password = secret.get('password')
        db_name = secret.get('dbname', os.environ.get('DB_NAME'))
        db_port = secret.get('port', 5432)
        
        # Create connection string for PostgreSQL
        connection_string = f"postgresql+psycopg://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}"
        
        # Create engine
        return create_engine(connection_string)
    except Exception as e:
        logger.error(f"ERROR: Could not create PostgreSQL engine: {str(e)}")
        raise e

def lambda_handler(event, context):
    """
    Main Lambda handler function to get fieldsets for an organization
    
    Args:
        event: Lambda event object
        context: Lambda context object
    
    Returns:
        dict: API Gateway response with list of fieldsets
    """
    try:
        
        # Initialize the Frontegg handler
        auth = FronteggHandler(event, context)
        
        # Check authentication
        if not auth.is_authenticated():
            return auth.unauthorized_response("Missing user or organization information")
        
        # Check if user has permission (can be less restrictive for read operations)
        if not auth.check_permission(['admin', 'editor', 'viewer']):
            return auth.forbidden_response("You do not have permission to view fieldsets")
        
        # Get organization ID from the authenticated user
        organization_id = auth.get_organization()
        
        try:
            # Create database session
            session = db_connector.get_session(SECRET_NAME)
            
            try:
                # Query all fieldsets for the organization
                fieldsets = session.query(DealCardFieldset).filter(
                    DealCardFieldset.organization_id == UUID(organization_id)
                ).all()
                
                # Format the response
                fieldset_list = []
                for fieldset in fieldsets:
                    fieldset_data = {
                        'id': str(fieldset.id),
                        'created': fieldset.created.isoformat() if hasattr(fieldset, 'created') else None,
                        'organization_id': str(fieldset.organization_id),
                        'name': fieldset.field_name,
                        'description': fieldset.field_description,
                        'data_type': fieldset.data_type.name if fieldset.data_type else None
                    }
                    
                    # If this is a dropdown fieldset, include the choices
                    if fieldset.data_type == FieldDataType.dropdown:
                        choices = session.query(DropdownChoice).filter(
                            DropdownChoice.fieldset_id == fieldset.id
                        ).order_by(DropdownChoice.display_order).all()
                        
                        fieldset_data['choices'] = [
                            {
                                'value': choice.choice_value,
                                'label': choice.choice_label,
                                'display_order': choice.display_order
                            }
                            for choice in choices
                        ]
                    
                    fieldset_list.append(fieldset_data)
                
                return auth.success_response(
                    data=fieldset_list,
                    message=f"Retrieved {len(fieldset_list)} fieldsets",
                    status_code=200
                )
                
            except Exception as e:
                logger.error(f"Database query error: {str(e)}")
                raise e
            finally:
                session.close()
                
        except Exception as e:
            logger.error(f"Database connection error: {str(e)}")
            raise e
            
    except Exception as e:
        logger.error(f"Error retrieving fieldsets: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'message': 'An error occurred while retrieving fieldsets',
                'error': str(e)
            })
        }