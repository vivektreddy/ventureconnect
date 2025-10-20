import json
import logging
import os
from uuid import UUID
from typing import Dict, Any, Optional

import boto3
import requests
from botocore.exceptions import ClientError

import cloudconvert
from vc.models import File
from vc.storage import S3OrganizationStorage
from vc.utils import SecretsManager, constants

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Get environment variables
BUCKET_NAME = os.environ.get('BUCKET_NAME')
REGION_NAME = os.environ.get('REGION_NAME', 'us-east-1')
EXPIRATION_TIME_IN_SECONDS = int(os.environ.get('EXPIRATION_TIME_IN_SECONDS', 300))
CLOUD_CONVERT_API_KEY = os.environ.get('CLOUD_CONVERT_API_KEY')
CLOUD_CONVERT_SANDBOX_MODE = bool(os.environ.get('CLOUD_CONVERT_SANDBOX_MODE', False))

# Initialize AWS clients
secrets_manager = SecretsManager(region_name=REGION_NAME)
s3_storage = S3OrganizationStorage(BUCKET_NAME, enable_signing=True)

# Initialize CloudConvert
cloudconvert.configure(
    api_key=CLOUD_CONVERT_API_KEY,
    sandbox=CLOUD_CONVERT_SANDBOX_MODE
)

def create_cloudconvert_job(file_id: str, original_file_id: str, preview_file_id: str, content_type: str) -> Dict[str, Any]:
    """
    Create a CloudConvert job for file conversion.
    
    Args:
        file_id: The ID of the file
        s3_key: The S3 key of the file
        content_type: The content type of the file
        
    Returns:
        Dict containing the job details
    """
    try:
        logger.info(f"Generating pre-signed URLs")
        # Generate pre-signed URL for S3 object using S3OrganizationStorage
        logger.info(f"Generating pre-signed URL for original file {original_file_id}")
        s3_get_url = s3_storage.generate_upload_url(
            key=original_file_id,
            operation='get',
            expiration=EXPIRATION_TIME_IN_SECONDS  # URL expires in 5 minutes
        )

        logger.info(f"Generating pre-signed URL for preview file {preview_file_id}")
        mime_type = constants.FILE_TYPE_TO_MIME_TYPE_TABLE[constants.CONVERTIBLE_TYPES_TABLE[content_type]]
        s3_put_file = s3_storage.generate_upload_url(
            key=preview_file_id,
            operation='put',
            expiration=EXPIRATION_TIME_IN_SECONDS,
            content_type=mime_type,
            metadata={
                'upload-initiator': 'CloudConvert',
                'upload-source': 'Web',
                'original-file-id': file_id
            }
        )
        
        logger.info(f"Creating CloudConvert job for generating preview file")
        # Create the job with all tasks
        job = cloudconvert.Job.create({
            'tasks': {
                'import-original': {
                    'operation': 'import/url',
                    'url': s3_get_url['url']
                },
                'convert-to-pdf': {
                    'operation': 'convert',
                    'input': 'import-original',
                    'output_format': constants.CONVERTIBLE_TYPES_TABLE[content_type]
                },
                'export-preview': {
                    'operation': 'export/upload',
                    'input': 'convert-to-pdf',
                    "url": s3_put_file['url'],
                    "headers": {
                        "Content-Type": mime_type,
                        'x-amz-meta-upload-initiator': 'CloudConvert',
                        'x-amz-meta-upload-source': 'Web',
                        'x-amz-meta-original-file-id': file_id
                    }
                }
            }
        })
        
        return job
        
    except Exception as e:
        logger.error(f"Error creating CloudConvert job: {str(e)}")
        raise

def create_preview_file_path(s3_key: str, prefix: str) -> str:
    """
    Create a preview file name from the original file name.
    """
    lastSlashIndex = s3_key.rfind('/')
    s3_path = s3_key[:lastSlashIndex]
    filename = s3_key[lastSlashIndex+1:]
    filename_without_extension = filename.split('.')[0]
    return f"{s3_path}/{filename_without_extension}.{prefix}"

def needs_conversion(content_type: str) -> bool:
    """
    Check if the file needs to be converted to PDF.
    """
    return content_type in constants.CONVERTIBLE_TYPES_TABLE

def upload_file_record_and_initiate_import(request: Dict[str, Any]) -> Dict[str, Any]:
    """
    Update the file record with preview path and initiate CloudConvert import process.
    
    Args:
        file_id: The ID of the file
        organization_id: The ID of the organization
        s3_key: The S3 key of the file
        content_type: The content type of the file
        
    Returns:
        Dict containing the response
    """
    try:
        file_id = request.get('file_id')
        organization_id = request.get('organization_id')
        s3_key = request.get('s3_key')
        content_type = request.get('content_type')
        preview_key = None

        if not needs_conversion(content_type):
            logger.info(f"File is not eligible for conversion")
            return {
                'statusCode': 200,
                'body': json.dumps({'message': 'File is not eligible for conversion'})
            }
        preview_key = create_preview_file_path(s3_key, constants.CONVERTIBLE_TYPES_TABLE[content_type])
        
        # Create CloudConvert job
        job = create_cloudconvert_job(
            file_id=file_id,
            original_file_id=s3_key,
            preview_file_id=preview_key,
            content_type=content_type
        )
        
        
        logger.info(f"Initiated conversion job {job} for file {file_id}")
        return {
            'statusCode': 200,
            'body': json.dumps({
                'message': 'File record updated and conversion initiated',
                'file_id': file_id,
                'job_id': job,
                'conversion_status': 'pending'
            })
        }
            
    except ClientError as e:
        logger.error(f"Error updating file record: {str(e)}")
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

def extract_file_details_from_event(event: Dict[str, Any]) -> Optional[Dict[str, str]]:
    """
    Extract file details from either EventBridge or S3 event.
    
    Args:
        event: The Lambda event
        
    Returns:
        Dict containing file_id, organization_id, and s3_key, or None if invalid
    """
    try:
        if 'file_id' in event:
            metadata = {
                'file_id': event['file_id'],
            }

            if 's3_key' in event:
                metadata['s3_key'] = event['s3_key']
                metadata['organization_id'] = event['s3_key'].split('/')[1]
            else:
                return None

            if 'content_type' in event:
                metadata['content_type'] = event['content_type']
            else:
                return None
            
            return metadata
        return None
        
    except Exception as e:
        logger.error(f"Error extracting file details: {str(e)}")
        return None

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Handle both EventBridge and S3 events for file record creation and import initiation.
    
    Args:
        event: Lambda event (either EventBridge or S3)
        context: Lambda context
        
    Returns:
        Dict containing response
    """
    try:
        # Log the incoming event
        logger.info(f"Received event: {json.dumps(event)}")
        
        # Extract file details from event
        file_details = extract_file_details_from_event(event)
        if not file_details:
            logger.error("Invalid event structure: Could not extract file details")
            return {
                'statusCode': 400,
                'body': json.dumps({'error': 'Invalid event structure'})
            }
        
        return upload_file_record_and_initiate_import(file_details)
        
    except Exception as e:
        logger.error(f"Error processing event: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': 'Internal server error'})
        } 