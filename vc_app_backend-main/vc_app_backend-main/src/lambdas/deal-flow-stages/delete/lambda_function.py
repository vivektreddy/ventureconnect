import json
import logging
import os
from typing import Dict, Any

from vc.models import DealFlowStage, DealCard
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

def move_deal_cards_to_backlog(session, stage_id: str) -> None:
    """
    Move all deal cards from a stage to the backlog.
    
    Args:
        session: Database session
        stage_id: ID of the stage to move cards from
    """
    try:
        # Find the backlog stage (display_order = -1)
        backlog_stage = session.query(DealFlowStage)\
            .filter(DealFlowStage.display_order == -1)\
            .first()
            
        if not backlog_stage:
            raise ValueError("Backlog stage not found")
            
        # Update all deal cards in the stage to point to the backlog stage
        session.query(DealCard)\
            .filter(DealCard.deal_flow_stage_id == stage_id)\
            .update({'deal_flow_stage_id': backlog_stage.id})
            
    except Exception as e:
        logger.error(f"Error moving deal cards to backlog: {str(e)}")
        raise

def shift_display_orders(session, organization_id: str, deleted_order: int) -> None:
    """
    Shift back display orders of stages that come after the deleted stage.
    
    Args:
        session: Database session
        organization_id: Organization ID
        deleted_order: Display order of the deleted stage
    """
    try:
        # Update all stages with display order greater than the deleted stage
        session.query(DealFlowStage)\
            .filter(DealFlowStage.organization_id == organization_id)\
            .filter(DealFlowStage.display_order > deleted_order)\
            .update({'display_order': DealFlowStage.display_order - 1})
            
    except Exception as e:
        logger.error(f"Error shifting display orders: {str(e)}")
        raise

def delete_deal_flow_stage(session, organization_id: str, stage_id: str) -> None:
    """
    Delete a deal flow stage and move its deal cards to backlog.
    
    Args:
        session: Database session
        organization_id: Organization ID
        stage_id: Stage ID to delete
        
    Raises:
        ValueError: If stage not found or display order is 0
    """
    try:
        
        # Get the stage
        stage = session.query(DealFlowStage)\
            .filter(DealFlowStage.id == stage_id)\
            .filter(DealFlowStage.organization_id == organization_id)\
            .first()
            
        if not stage:
            raise ValueError(f"Stage with ID {stage_id} not found")
            
        # Validate display order
        if stage.display_order <= 0:
            raise ValueError("Cannot delete a stage with display order 0 or less")
            
        # Store the display order before deletion
        deleted_order = stage.display_order
        
        # Move deal cards to backlog
        move_deal_cards_to_backlog(session, stage_id)
        
        # Delete the stage
        session.delete(stage)
        
        # Shift back display orders of subsequent stages
        shift_display_orders(session, organization_id, deleted_order)
        
        # Commit all operations together
        session.commit()
        
    except Exception as e:
        session.rollback()
        logger.error(f"Error deleting deal flow stage: {str(e)}")
        raise

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Lambda handler for deleting a deal flow stage.
    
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
        
        # Get stage ID from path parameters
        stage_id = event.get('pathParameters', {}).get('id')
        if not stage_id:
            return frontegg.bad_request_response("Missing stage ID")
            
        # Get database session
        session = db_connector.get_session(SECRET_NAME)
        
        try:
            # Delete deal flow stage
            delete_deal_flow_stage(session, organization_id, stage_id)
            
            # Return success response
            return frontegg.success_response(
                message='Deal flow stage deleted successfully'
            )
            
        finally:
            session.close()
            
    except ValueError as e:
        logger.error(f"Validation error in lambda_handler: {str(e)}")
        return frontegg.bad_request_response(str(e))
            
    except Exception as e:
        logger.error(f"Error in lambda_handler: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'message': 'Internal server error',
                'error': str(e)
            })
        } 