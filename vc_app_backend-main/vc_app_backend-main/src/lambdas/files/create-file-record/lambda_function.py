import json
import logging
import os
from typing import Dict, Any, Optional
from uuid import UUID
import boto3
from botocore.exceptions import ClientError

from vc.dataservices import DatabaseConnector
from vc.models import File
from vc.storage import S3OrganizationStorage
from vc.utils import SecretsManager, constants

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Get environment variables
SECRET_NAME = os.getenv('DB_SECRET_NAME', "")
BUCKET_NAME = os.environ.get('BUCKET_NAME')
REGION_NAME = os.environ.get('REGION_NAME', 'us-east-1')
CREATE_PREVIEW_LAMBDA_NAME = os.environ.get('CREATE_PREVIEW_LAMBDA_NAME')

# Initialize AWS clients
secrets_manager = SecretsManager(region_name=REGION_NAME)
db_connector = DatabaseConnector(secrets_manager, REGION_NAME)
s3_storage = S3OrganizationStorage(bucket_name=BUCKET_NAME)
lambda_client = boto3.client('lambda')



def upsert_file_record(organization_id: str, s3_key: str) -> Dict[str, Any]:
    """
    Create a file record in the database and initiate CloudConvert import process.
    
    Args:
        organization_id: The ID of the organization
        s3_key: The S3 key of the file
        
    Returns:
        Dict containing the response
    """
    try:
        # Get file metadata
        metadata = s3_storage.get_file_metadata(s3_key)

        custom_metadata = metadata.get('custom_metadata')

        from_cloudconvert = custom_metadata.get('upload-initiator') == 'CloudConvert'
        
        file_type = metadata.get('content_type')
        
        # Get database session
        session = db_connector.get_session(SECRET_NAME)
        
        try:
            # Create file record
            if not from_cloudconvert:
                file = File(
                    filepath_original=s3_key,
                    organization_id=UUID(organization_id),
                    file_type=file_type,
                    file_size=metadata.get('size')
                )b 

                if file_type == "application/pdf":
                    file.filepath_preview = s3_key
                
                session.add(file)
                
                # Commit the transaction
                session.commit()

                file_id = file.id
            
                # Invoke the preview creation Lambda asynchronously
                if CREATE_PREVIEW_LAMBDA_NAME and file_type in constants.CONVERTIBLE_TYPES_TABLE:
                    logger.info(f"Invoking preview creation Lambda for file")
                    lambda_client.invoke(
                        FunctionName=CREATE_PREVIEW_LAMBDA_NAME,
                        InvocationType='Event',  # Asynchronous invocation
                        Payload=json.dumps({
                            'file_id': str(file_id),
                            'organization_id': organization_id,
                            's3_key': s3_key,
                            'content_type': file_type
                        })
                    )
                
                logger.info(f"Successfully created file record for file {file_id}")
            elif from_cloudconvert and "original-file-id" in custom_metadata:
                file_id = custom_metadata['original-file-id']
                file = session.query(File).filter(
                    File.id == UUID(file_id),
                    File.organization_id == UUID(organization_id)
                ).first()

                if not file:
                    logger.error(f"File record not found for file_id: {file_id}")
                    return {
                        'statusCode': 404,
                        'body': json.dumps({'error': 'File record not found'})
                    }

                file.filepath_preview = s3_key

                session.commit()

                logger.info(f"Successfully update file record for file {file_id}")
            
            
            return {
                'statusCode': 200,
                'body': json.dumps({
                    'message': 'File record upsserted',
                    'file_id': str(file_id)
                })
            }
            
        except Exception as e:
            session.rollback()
            raise
            
        finally:
            session.close()
            
    except ClientError as e:
        logger.error(f"Error creating file record: {str(e)}")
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
        Dict containing organization_id and s3_key, or None if invalid
    """
    try:
        # Check if it's an S3 event
        if 'Records' in event and len(event['Records']) > 0:
            record = event['Records'][0]
            if record['eventSource'] == 'aws:s3':
                s3_key = record['s3']['object']['key']
                # Extract organization_id from s3_key
                # Format: organizations/{org_id}/files/{file_id}
                parts = s3_key.split('/')
                if len(parts) >= 4:
                    return {
                        'organization_id': parts[1],
                        's3_key': s3_key
                    }
        # Check if it's an EventBridge event
        elif 'detail' in event:
            s3_key = None
            s3_bucket = None
            if 'object' in event['detail'] and 'key' in event['detail']['object']:
                s3_key = event['detail']['object']['key']

            if 'bucket' in event['detail'] and 'name' in event['detail']['bucket']:
                s3_bucket = event['detail']['bucket']['name']
            return {
                'organization_id': s3_key.split('/')[1],
                's3_key': s3_key,
                's3_bucket': s3_bucket
            }
        
        return None
        
    except Exception as e:
        logger.error(f"Error extracting file details: {str(e)}")
        return None

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Handle both EventBridge and S3 events for file record creation.
    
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
        
        logger.info(f"File details: {file_details}")
        return upsert_file_record(
            file_details['organization_id'],
            file_details['s3_key']
        )
        
    except Exception as e:
        logger.error(f"Error processing event: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': 'Internal server error'})
        } 