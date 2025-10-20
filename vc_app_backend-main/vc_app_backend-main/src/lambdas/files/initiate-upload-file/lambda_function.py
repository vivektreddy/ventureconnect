import json
import logging
import os
from typing import Dict, Any
from uuid import uuid4
import boto3
from botocore.exceptions import ClientError

from vc.storage.s3 import S3OrganizationStorage
from vc.utils import FronteggHandler


# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Get environment variables
BUCKET_NAME = os.environ.get('BUCKET_NAME', '')

# Initialize S3 storage
s3_storage = S3OrganizationStorage(bucket_name=BUCKET_NAME)

def create_pre_signed_url(organization_id: str, request: Dict[str, Any]) -> Dict[str, Any]:
    """
    Create a pre-signed URL for S3 operations.
    
    Args:
        event: Lambda event containing:
            - operation: The operation type ('get', 'put', or 'multipart')
            - key: The S3 object key
            - expiration: URL expiration time in seconds (optional)
            - content_type: The content type of the file (optional)
            - file_size: The size of the file in bytes (optional)
            - metadata: Additional metadata to store with the file (optional)
        context: Lambda context
        
    Returns:
        Dict containing the pre-signed URL configuration
    """
    try:
        filename = request.get('filename')
        if not filename:
            logger.error("Missing required parameter: filename")
            return {
                'statusCode': 400,
                'body': json.dumps({'error': 'Missing required parameter: filename'})
            }
        
        key = f"organizations/{organization_id}/files/{uuid4()}/{request.get('filename')}"
        # Generate the URL configuration
        url_config = s3_storage.generate_upload_url(
            key=key,
            operation='put',
            expiration=request.get('expiration'),
            content_type=request.get('content_type'),
            file_size=request.get('file_size'),
            metadata={
                'upload-initiator': 'User',
                'upload-source': 'Web'
            }
        )
        
        logger.info(f"Successfully generated URL for key: {key}")
        return {
            'statusCode': 200,
            'body': json.dumps(url_config)
        }
        
    except ValueError as e:
        logger.error(f"Invalid request: {str(e)}")
        return {
            'statusCode': 400,
            'body': json.dumps({'error': str(e)})
        }
    except ClientError as e:
        logger.error(f"Error creating pre-signed URL: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': 'Internal server error'})
        }
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': 'Internal server error'})
        }

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Handle requests for pre-signed URL creation.
    
    Args:
        event: Lambda event
        context: Lambda context
        
    Returns:
        Dict containing response
    """
    try:
        # Log the incoming event
        logger.info(f"Received event: {json.dumps(event)}")
        

        # Initialize Frontegg handler for authentication
        frontegg = FronteggHandler(event, context)
        
        # Validate authentication
        if not frontegg.is_authenticated():
            return frontegg.unauthorized_response("User is not authenticated")

        # Get organization ID
        user_id = frontegg.get_user()
        organization_id = frontegg.get_organization()
        
        # Parse request body
        body = frontegg.get_body()

        request = {
            'filename': body.get('filename'),
            'expiration': body.get('expiration', 300),
            'content_type': body.get('content_type', 'application/octet-stream'),
            'file_size': body.get('file_size')
        }
        
        return create_pre_signed_url(organization_id, request)
        
    except Exception as e:
        logger.error(f"Error processing event: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': 'Internal server error'})
        } 