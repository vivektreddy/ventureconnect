import json
import os
import logging
from uuid import UUID
from sqlalchemy import select

# Import the models
from vc.models import DealCard, DealFlowStage, Organization
from vc.utils import FronteggHandler, SecretsManager
from vc.dataservices import DatabaseConnector


# Set up logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Secret name
SECRET_NAME = os.getenv('DB_SECRET_NAME', '')
# Define region_name (using default from environment or us-east-1)
REGION_NAME = os.environ.get('AWS_REGION', 'us-east-1')

# Create an instance of the SecretsManager
secrets_manager = SecretsManager(region_name=REGION_NAME)
# Create an instance of the DatabaseConnector
db_connector = DatabaseConnector(secrets_manager, REGION_NAME)

def get_endpoint_path(event):
    """
    Extract the endpoint path from the event
    
    Args:
        event (dict): AWS Lambda event
        
    Returns:
        str: The endpoint path
    """
    # Different ways API Gateway might provide the path
    if 'path' in event:
        return event['path']
    elif 'requestContext' in event and 'path' in event['requestContext']:
        return event['requestContext']['path']
    elif 'resource' in event:
        return event['resource']
    else:
        # Default to /board if no path found
        logger.warning("Could not determine endpoint path from event")
        return "/board"

def get_deal_flow_stages(session, organization_id, is_archive=False):
    try:
        logger.info(f"Starting get_deal_flow_stages for org ID: {organization_id}, is_archive: {is_archive}")
        
        # Build query one step at a time
        stmt = select(DealFlowStage.id, DealFlowStage.stage_name, DealFlowStage.display_order)\
            .where(
                DealFlowStage.organization_id == str(organization_id),
                DealFlowStage.display_order == -1 if is_archive else DealFlowStage.display_order >= 0
                )
        logger.info(f"Base query created: {str(stmt)}")
        
        # Execute the statement and return results
        result = session.execute(stmt)
        logger.info(f"Getting results for deal flow stages")
        # When selecting specific columns, use .all() directly - not scalars()
        rows = result.all()
        logger.info(f"Organizing results into DealFlowStage objects")
        
        # Convert rows to DealFlowStage objects
        stages = []
        for row in rows:
            stage = DealFlowStage()
            stage.id = row.id
            stage.stage_name = row.stage_name
            stage.display_order = row.display_order
            stages.append(stage)
            
        return stages
    except Exception as e:
        logger.error(f"Error retrieving deal flow stages: {str(e)}")
        raise e

def get_deal_cards_for_stages(session, organization_id, stage_ids):
    """
    Get all deal cards associated with the given stage IDs
    
    Args:
        session: SQLAlchemy session
        organization_id (UUID): Organization ID
        stage_ids (list): List of stage IDs
        
    Returns:
        dict: Dictionary mapping stage_id to list of deal cards
    """
    try:
        if not stage_ids:
            return {}
        
        logger.info(f"Getting all deal cards needed")
        # Query for deal cards in the given stages
        deals = session.query(DealCard).filter(
            DealCard.organization_id == organization_id,
            DealCard.deal_flow_stage_id.in_(stage_ids)
        ).all()
        logger.info(f"Organizing results for display")
        
        # Organize cards by stage
        result = {stage_id: [] for stage_id in stage_ids}
        
        for deal in deals:
            # Extract only the needed fields
            deal_info = {
                'id': str(deal.id),
                'title': deal.title,
                'description': deal.description
            }
            
            # Add to appropriate stage list
            if deal.deal_flow_stage_id in result:
                result[deal.deal_flow_stage_id].append(deal_info)
        
        logger.info(f"Done with organizing data")
        return result
    except Exception as e:
        logger.error(f"Error retrieving deal cards: {str(e)}")
        raise e

def lambda_handler(event, context):
    """
    Lambda function handler to populate the kanban board.
    """


    # Initialize FronteggHandler for authentication
    frontegg = FronteggHandler(event, context)
    
    # Check if user is authenticated
    if not frontegg.is_authenticated():
        logger.warning("Unauthorized access attempt")
        return frontegg.unauthorized_response("You must be authenticated to access this resource")
    
    try:
        
        # Get user and organization IDs
        user_id = frontegg.get_user()
        organization_id = frontegg.get_organization()
        
        if not organization_id:
            return frontegg.bad_request_response("Organization ID is required")
        
        org_uuid = None
        try:
            # Convert organization_id to UUID object
            org_uuid = UUID(organization_id)
        except ValueError as e:
            logger.error(f"Invalid UUID format for organization_id: {str(e)}")

        # Determine which endpoint was called
        endpoint = get_endpoint_path(event)
        is_archive = endpoint.endswith('/archive')
        
        # Create database session
        session = db_connector.get_session(SECRET_NAME)
        
        try:
            # Get appropriate deal flow stages
            stages = get_deal_flow_stages(session, org_uuid, is_archive)
            
            if not stages:
                # Return empty response if no stages found
                return frontegg.success_response({
                    'results': []
                })
            
            # Get all stage IDs
            stage_ids = [stage.id for stage in stages]
            
            # Get deal cards for these stages
            deal_cards_by_stage = get_deal_cards_for_stages(session, org_uuid, stage_ids)
            
            # Prepare the response
            stages_response = []
            for stage in stages:
                stages_response.append({
                    'id': str(stage.id),
                    'name': stage.stage_name,
                    'display_order': stage.display_order,
                    'deal_cards': deal_cards_by_stage.get(stage.id, [])
                })
            
            # Return the response
            return frontegg.success_response({
                'results': stages_response
            })
            
        finally:
            # Ensure the session is closed
            session.close()
            
    except Exception as e:
        logger.error(f"Error processing kanban board request: {str(e)}")
        return frontegg.create_response(500, {
            'message': 'Internal server error'
        })