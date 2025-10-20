import json
import logging
import os
from typing import Dict, Any, List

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

def get_deal_flow_stages(session, organization_id: str) -> List[DealFlowStage]:
    """
    Get all deal flow stages for an organization with non-negative display orders.
    
    Args:
        session: Database session
        organization_id: Organization ID
        
    Returns:
        List of deal flow stages
    """
    try:
        return session.query(DealFlowStage)\
            .filter(DealFlowStage.organization_id == organization_id)\
            .filter(DealFlowStage.display_order >= 0)\
            .order_by(DealFlowStage.display_order)\
            .all()
            
    except Exception as e:
        logger.error(f"Error getting deal flow stages: {str(e)}")
        raise

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Lambda handler for getting deal flow stages.
    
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
        
        # Get database session
        session = db_connector.get_session(SECRET_NAME)
        
        try:
            # Get deal flow stages
            stages = get_deal_flow_stages(session, organization_id)
            
            # Return success response
            return frontegg.success_response(
                data=[{
                    'id': str(stage.id),
                    'stage_name': stage.stage_name,
                    'display_order': stage.display_order
                } for stage in stages],
                message='Deal flow stages retrieved successfully'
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