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

# Constants for default values
DEFAULT_URL_EXPIRATION = 3600  # 1 hour in seconds

# Initialize AWS clients and storage
secrets_manager = SecretsManager(region_name=REGION_NAME)
db_connector = DatabaseConnector(secrets_manager, REGION_NAME)
s3_storage = S3OrganizationStorage(bucket_name=BUCKET_NAME)

def generate_download_url(key: str, expiration: int = DEFAULT_URL_EXPIRATION) -> str:
    """
    Generate a pre-signed URL for downloading a file from S3 using S3OrganizationStorage
    
    Args:
        key: S3 object key for the file
        expiration: URL expiration time in seconds (default: 1 hour)
    
    Returns:
        str: Pre-signed URL
    """
    try:
        # Use S3OrganizationStorage from common folder instead of direct boto3
        url_config = s3_storage.generate_upload_url(
            key=key,
            operation='get',
            expiration=expiration
        )
        return url_config['url']
    except Exception as e:
        logger.error(f"Error generating download URL: {str(e)}")
        raise

def get_file_download_info(file_id: UUID, organization_id: UUID) -> Dict[str, Any]:
    """
    Get file download information from the database
    
    Args:
        file_id: File ID
        organization_id: Organization ID
    
    Returns:
        dict: File download information
    """
    # Get database session
    session = db_connector.get_session(SECRET_NAME)
    
    try:
        # Query file record
        file_record = session.query(File).filter(
            File.id == file_id,
            File.organization_id == organization_id
        ).first()
        
        if not file_record:
            raise ValueError("File not found")
        
        if not file_record.filepath_original:
            raise ValueError("Original file not available")
        
        return {
            'id': str(file_record.id),
            'filepath_original': file_record.filepath_original,
            'file_type': file_record.file_type,
            'file_size': file_record.file_size,
            'created_at': file_record.created.isoformat() if file_record.created else None
        }
    except Exception as e:
        logger.error(f"Error getting file download info: {str(e)}")
        raise
    finally:
        # Close database session
        session.close()

def lambda_handler(event, context):
    """
    Lambda handler for getting file download URL
    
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
            # Get file download information (handles its own database session)
            download_info = get_file_download_info(UUID(file_id), UUID(organization_id))
            
            # Generate download URL using the filepath_original from database
            # Using S3OrganizationStorage from common folder
            download_url = generate_download_url(download_info['filepath_original'])
            
            # Return success response with download URL
            return frontegg.success_response(
                data={
                    'file_id': download_info['id'],
                    'download_url': download_url,
                    'file_type': download_info['file_type'],
                    'file_size': download_info['file_size'],
                    'created_at': download_info['created_at']
                },
                message='File download URL generated successfully'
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