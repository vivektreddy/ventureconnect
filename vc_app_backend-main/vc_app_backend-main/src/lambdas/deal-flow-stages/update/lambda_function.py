import json
import logging
import os
from typing import Dict, Any, List
from sqlalchemy import func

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

def validate_stage_names(stages: List[Dict[str, Any]], existing_stages: List[DealFlowStage]) -> None:
    """
    Validate that stage names are unique within the organization.
    
    Args:
        stages: List of stages to validate
        existing_stages: List of existing stages
        
    Raises:
        ValueError: If duplicate stage names are found
    """
    # Get all stage names from the request
    stage_names = [stage['stage_name'] for stage in stages if 'stage_name' in stage]
    
    # Check for duplicates in the request (case-insensitive)
    lower_names = [name.lower() for name in stage_names]
    if len(lower_names) != len(set(lower_names)):
        raise ValueError("Duplicate stage names in request")
        
    # Create a map of existing names (case-insensitive)
    existing_names = {stage.stage_name.lower(): stage.id for stage in existing_stages}
    
    # Check for name clashes
    for stage in stages:
        if 'stage_name' in stage:
            lower_name = stage['stage_name'].lower()
            if lower_name in existing_names and existing_names[lower_name] != stage['id']:
                raise ValueError(f"Stage name '{stage['stage_name']}' already exists")

def validate_stage_ids(stages: List[Dict[str, Any]], existing_stages: List[DealFlowStage]) -> None:
    """
    Validate that all requested stage IDs exist and have positive display order.
    
    Args:
        stages: List of stages to validate
        existing_stages_map: Map of existing stage IDs to their objects
        
    Raises:
        ValueError: If any stage IDs don't exist or have negative display order
    """

    # Create a map of existing stage IDs and their display orders
    existing_stages_map = {stage.id: stage for stage in existing_stages}

    # Validate all requested stage IDs exist
    requested_ids = {stage['id'] for stage in stages}
    missing_ids = requested_ids - set(existing_stages_map.keys())
    if missing_ids:
        raise ValueError(f"Stages not found: {', '.join(str(id) for id in missing_ids)}")

    # Check for non-positive display orders
    invalid_stages = [
        stage_id for stage_id in requested_ids 
        if existing_stages_map[stage_id].display_order < 1
    ]
    if invalid_stages:
        raise ValueError(f"Cannot modify stages with negative display order: {', '.join(str(id) for id in invalid_stages)}")

def update_deal_flow_stages(session, organization_id: str, stages: List[Dict[str, Any]]) -> List[DealFlowStage]:
    """
    Update multiple deal flow stages.
    
    Args:
        session: Database session
        organization_id: Organization ID
        stages: List of stage updates
        
    Returns:
        List of updated stages
    """
    try:
        # Get all existing stages and sort by display order
        existing_stages = session.query(DealFlowStage)\
            .filter(DealFlowStage.organization_id == organization_id)\
            .order_by(DealFlowStage.display_order)\
            .all()
        
        # Validate stage IDs
        validate_stage_ids(stages, existing_stages)
            
        # Validate stage names using existing stages
        validate_stage_names(stages, existing_stages)
            
        # Create a map of requested updates
        requested_updates = {
            stage['id']: stage
            for stage in stages
        }
        
        # Process each existing stage
        updated_stages = []
        for current_idx, stage in enumerate(existing_stages):
            stage_update = requested_updates.get(stage.id)
            
            # Update stage name if provided
            if stage_update and 'stage_name' in stage_update:
                stage.stage_name = stage_update['stage_name']
                
            # Update display order if provided
            if stage_update and 'display_order' in stage_update:
                new_order = stage_update['display_order']
                old_order = stage.display_order
                
                if new_order != old_order:
                    # If moving to a higher position, shift intermediate stages down
                    if new_order > old_order:
                        for other_stage in existing_stages[current_idx + 1:]:
                            if other_stage.display_order <= new_order:
                                other_stage.display_order -= 1
                    # If moving to a lower position, shift intermediate stages up
                    else:
                        for other_stage in existing_stages[:current_idx]:
                            if other_stage.display_order >= new_order:
                                other_stage.display_order += 1
                                
                    # Update the display order for this stage
                    stage.display_order = new_order
                    
            updated_stages.append(stage)
            
        session.commit()
        return updated_stages
        
    except Exception as e:
        session.rollback()
        logger.error(f"Error updating deal flow stages: {str(e)}")
        raise

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Lambda handler for updating deal flow stages.
    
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
        if 'stages' not in body or not isinstance(body['stages'], list):
            return frontegg.bad_request_response("Missing or invalid stages array")
            
        # Validate each stage
        for stage in body['stages']:
            if 'id' not in stage:
                return frontegg.bad_request_response("Missing required field: id")
            if 'stage_name' not in stage and 'display_order' not in stage:
                return frontegg.bad_request_response("Must provide either stage_name or display_order")
            if 'display_order' in stage and stage['display_order'] < 0:
                return frontegg.bad_request_response("Display order must be greater than or equal to 0")
            
        # Get database session
        session = db_connector.get_session(SECRET_NAME)
        
        try:
            # Update deal flow stages
            updated_stages = update_deal_flow_stages(session, organization_id, body['stages'])
            
            # Return success response
            return frontegg.success_response(
                data=[{
                    'id': str(stage.id),
                    'stage_name': stage.stage_name,
                    'display_order': stage.display_order
                } for stage in updated_stages],
                message='Deal flow stages updated successfully'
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