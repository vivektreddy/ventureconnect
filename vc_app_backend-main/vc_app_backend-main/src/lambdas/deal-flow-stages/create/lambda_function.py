import json
import logging
import os
from typing import Dict, Any
from uuid import uuid4

from vc.models import DealFlowStage
from vc.utils import FronteggHandler, SecretsManager
from vc.dataservices import DatabaseConnector


# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Secret name
SECRET_NAME = os.getenv('DB_SECRET_NAME', "")
# Define region_name (using default from environment or us-east-1)
REGION_NAME = os.environ.get('AWS_REGION', 'us-east-1')

# Create an instance of the SecretsManager
secrets_manager = SecretsManager(region_name=REGION_NAME)

# Create an instance of the DatabaseConnector
db_connector = DatabaseConnector(secrets_manager, REGION_NAME)

def get_next_display_order(session, organization_id: str) -> int:
    """
    Get the next display order for a new stage.
    
    Args:
        session: Database session
        organization_id: Organization ID
        
    Returns:
        int: Next display order
    """
    # Get the maximum display order for the organization
    max_order = session.query(DealFlowStage.display_order)\
        .filter(DealFlowStage.organization_id == organization_id)\
        .order_by(DealFlowStage.display_order.desc())\
        .first()
    
    # If no stages exist, start at 0
    if max_order is None:
        return 0
        
    return max_order[0] + 1

def create_deal_flow_stage(session, organization_id: str, stage_name: str) -> DealFlowStage:
    """
    Create a new deal flow stage.
    
    Args:
        session: Database session
        organization_id: Organization ID
        stage_name: Name of the stage
        
    Returns:
        DealFlowStage: Created stage
    """
    try:
        # Get next display order
        display_order = get_next_display_order(session, organization_id)
        
        # Create new stage
        stage = DealFlowStage(
            id=str(uuid4()),
            organization_id=organization_id,
            stage_name=stage_name,
            display_order=display_order
        )
        
        session.add(stage)
        session.commit()
        
        return stage
        
    except Exception as e:
        session.rollback()
        logger.error(f"Error creating deal flow stage: {str(e)}")
        raise

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Lambda handler for creating a new deal flow stage.
    
    Args:
        event: Lambda event containing request data
        context: Lambda context
        
    Returns:
        Dict containing response
    """
    try:
        
        # Initialize Frontegg handler for authentication
        frontegg = FronteggHandler(event, context)
        
        # Validate authentication
        if not frontegg.is_authenticated():
            return frontegg.unauthorized_response("User is not authenticated")
        
        # Get organization ID
        organization_id = frontegg.get_organization()
        
        # Parse request body
        body = frontegg.get_body()
        
        # Validate required fields
        if 'stage_name' not in body:
            return frontegg.bad_request_response("Missing required field: stage_name")
            
        # Get database session
        session = db_connector.get_session(SECRET_NAME)
        
        try:
            # Create deal flow stage
            stage = create_deal_flow_stage(session, organization_id, body['stage_name'])
            
            # Return success response
            return frontegg.success_response(
                data={
                    'id': str(stage.id),
                    'stage_name': stage.stage_name,
                    'display_order': stage.display_order
                },
                message='Deal flow stage created successfully'
            )
            
        finally:
            session.close()
            
    except Exception as e:
        logger.error(f"Error in lambda_handler: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'message': 'Internal server error',
                'error': str(e)
            })
        } 