import json
import logging
import os
from typing import Dict, Any
from uuid import UUID

# Import custom modules
from vc.utils import FronteggHandler, SecretsManager, constants
from vc.dataservices import DatabaseConnector
from vc.models import File
from vc.storage import S3OrganizationStorage

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Get environment variables
BUCKET_NAME = os.environ.get('BUCKET_NAME', '')
REGION_NAME = os.environ.get('AWS_REGION', 'us-east-1')
SECRET_NAME = os.environ.get('DB_SECRET_NAME', "")

# Initialize AWS clients and storage
secrets_manager = SecretsManager(region_name=REGION_NAME)
db_connector = DatabaseConnector(secrets_manager, REGION_NAME)
s3_storage = S3OrganizationStorage(bucket_name=BUCKET_NAME)

def delete_file_folder(organization_id: str, file_id: str) -> bool:
    """
    Delete the entire file folder (UUID directory) from S3 using S3OrganizationStorage
    
    Args:
        organization_id: Organization ID
        file_id: File ID (UUID) - this is the folder to delete
    
    Returns:
        bool: True if deletion was successful, False otherwise
    """
    try:
        # Construct the folder prefix for the file
        folder_prefix = f"organizations/{organization_id}/files/{file_id}/"
        
        logger.info(f"Deleting file folder: {folder_prefix}")
        
        # Use S3OrganizationStorage from common folder to delete the entire directory
        success = s3_storage.delete_organization_directory(folder_prefix)
        
        if success:
            logger.info(f"Successfully deleted file folder: {folder_prefix}")
        else:
            logger.error(f"Failed to delete file folder: {folder_prefix}")
            
        return success
        
    except Exception as e:
        logger.error(f"Error deleting file folder: {str(e)}")
        return False

def delete_file_record_and_folder(file_id: UUID, organization_id: UUID) -> Dict[str, Any]:
    """
    Delete file record from database and remove file folder from S3
    
    Args:
        file_id: File ID
        organization_id: Organization ID
    
    Returns:
        dict: Result of deletion operation
    """
    # Get database session
    session = db_connector.get_session(SECRET_NAME)
    
    try:
        # Query file record to ensure it exists and belongs to the organization
        file_record = session.query(File).filter(
            File.id == file_id,
            File.organization_id == organization_id
        ).first()
        
        if not file_record:
            raise ValueError("File not found")
        
        # Store file info for logging
        file_info = {
            'id': str(file_record.id),
            'filepath_original': file_record.filepath_original,
            'filepath_preview': file_record.filepath_preview,
            'file_type': file_record.file_type,
            'file_size': file_record.file_size
        }
        
        # Delete the file folder from S3 first
        s3_success = delete_file_folder(str(organization_id), str(file_id))
        
        if not s3_success:
            logger.warning(f"S3 deletion failed for file {file_id}, but continuing with database deletion")
        
        # Delete the database record
        session.delete(file_record)
        session.commit()
        
        logger.info(f"Successfully deleted file record and folder for file {file_id}")
        
        return {
            'id': file_info['id'],
            'deleted_from_s3': s3_success,
            'deleted_from_database': True,
            'file_info': file_info
        }
        
    except Exception as e:
        session.rollback()
        logger.error(f"Error deleting file: {str(e)}")
        raise
    finally:
        # Close database session
        session.close()

def lambda_handler(event, context):
    """
    Lambda handler for deleting files
    
    Args:
        event: Lambda event containing request data
        context: Lambda context
    
    Returns:
        dict: API Gateway response
    """
    try:
        # Initialize Frontegg handler for authentication
        frontegg = FronteggHandler(event, context)
        
        # Validate authentication
        if not frontegg.is_authenticated():
            return frontegg.unauthorized_response("User is not authenticated")
        
        # Get user and organization IDs
        user_id = frontegg.get_user()
        organization_id = frontegg.get_organization()
        
        # Get file ID from path parameters
        file_id = event.get('pathParameters', {}).get('fileId')
        if not file_id:
            return frontegg.bad_request_response("File ID is required")
        
        try:
            # Delete file record and folder (handles its own database session)
            deletion_result = delete_file_record_and_folder(UUID(file_id), UUID(organization_id))
            
            # Return success response
            return frontegg.success_response(
                data={
                    'file_id': deletion_result['id'],
                    'deleted': True,
                    's3_deletion_success': deletion_result['deleted_from_s3'],
                    'database_deletion_success': deletion_result['deleted_from_database']
                },
                message='File deleted successfully'
            )
            
        except ValueError as e:
            logger.error(f"File not found: {str(e)}")
            return frontegg.not_found_response(str(e))
            
        except Exception as e:
            logger.error(f"Error processing request: {str(e)}")
            return frontegg.create_response(500, {'message': f'Internal server error: {str(e)}'})
            
    except Exception as e:
        logger.error(f"Unexpected error in lambda_handler: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Internal server error'})
        } 