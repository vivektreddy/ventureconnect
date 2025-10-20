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

def generate_preview_url(key: str, expiration: int = DEFAULT_URL_EXPIRATION) -> str:
    """
    Generate a pre-signed URL for viewing a preview file in S3 using S3OrganizationStorage
    
    Args:
        key: S3 object key for the preview file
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
        logger.error(f"Error generating preview URL: {str(e)}")
        raise

def get_file_preview_info(session, file_id: UUID, organization_id: UUID) -> Dict[str, Any]:
    """
    Get file preview information from the database
    
    Args:
        session: Database session
        file_id: File ID
        organization_id: Organization ID
    
    Returns:
        dict: File preview information
    """
    try:
        # Query file record
        file_record = session.query(File).filter(
            File.id == file_id,
            File.organization_id == organization_id
        ).first()
        
        if not file_record:
            raise ValueError("File not found")
        
        if not file_record.filepath_preview:
            raise ValueError("Preview not available for this file")
        
        # Determine preview file type from original file type using constants
        original_file_type = file_record.file_type
        preview_file_type = None
        
        if original_file_type in constants.CONVERTIBLE_TYPES_TABLE:
            # Get the preview format (e.g., 'pdf') from the convertible types table
            preview_format = constants.CONVERTIBLE_TYPES_TABLE[original_file_type]
            # Get the MIME type for the preview format
            preview_file_type = constants.FILE_TYPE_TO_MIME_TYPE_TABLE.get(preview_format, preview_format)
        else:
            # If not in convertible types, the preview might be the same as original
            # This could happen for images or PDFs that don't need conversion
            preview_file_type = original_file_type
        
        return {
            'id': str(file_record.id),
            'filepath_preview': file_record.filepath_preview,
            'file_type': preview_file_type,  # Now returns preview file type, not original
            'created_at': file_record.created.isoformat() if file_record.created else None
        }
    except Exception as e:
        logger.error(f"Error getting file preview info: {str(e)}")
        raise

def lambda_handler(event, context):
    """
    Lambda handler for getting file preview URL
    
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
        
        # Get database session
        session = db_connector.get_session(SECRET_NAME)
        
        try:
            # Get file preview information
            preview_info = get_file_preview_info(session, UUID(file_id), UUID(organization_id))
            
            # Generate preview URL using the filepath_preview from database
            # Now using S3OrganizationStorage from common folder
            preview_url = generate_preview_url(preview_info['filepath_preview'])
            
            # Return success response with preview URL
            return frontegg.success_response(
                data={
                    'file_id': preview_info['id'],
                    'preview_url': preview_url,
                    'file_type': preview_info['file_type'],
                    'created_at': preview_info['created_at']
                },
                message='File preview URL generated successfully'
            )
            
        except ValueError as e:
            logger.error(f"File or preview not found: {str(e)}")
            return frontegg.not_found_response(str(e))
            
        except Exception as e:
            logger.error(f"Error processing request: {str(e)}")
            return frontegg.create_response(500, {'message': f'Internal server error: {str(e)}'})
        
        finally:
            # Close database session
            session.close()
            
    except Exception as e:
        logger.error(f"Unexpected error in lambda_handler: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Internal server error'})
        } 