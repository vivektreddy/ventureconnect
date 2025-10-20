import json
import os
import boto3
import email
from email import policy
from io import BytesIO
import urllib.parse
import logging
from typing import List, Dict, Any, Optional
from sqlalchemy import text
from vc.dataservices import DatabaseConnector
from vc.models import Organization
from vc.utils import SecretsManager

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Initialize AWS clients
s3 = boto3.client('s3')
# Create an instance of the SecretsManager
SECRET_NAME = os.getenv('DB_SECRET_NAME', "")
# Define region_name (using default from environment or us-east-1)
REGION_NAME = os.environ.get('AWS_REGION', 'us-east-1')

secrets_manager = SecretsManager(region_name=REGION_NAME)

# Create an instance of the DatabaseConnector
db_connector = DatabaseConnector(secrets_manager, REGION_NAME)

def lambda_handler(event, context):
    """
    Main Lambda handler function - triggered by EventBridge event
    """
    logger.info(f'Processing event: {json.dumps(event)}')

    try:
        # Process each record in the S3 event
        if 'detail' in event:
            # Bucket name
            bucket = event['detail']['bucket']['name']
            # URL decode the key
            key = event['detail']['object']['key']
            process_email_object(bucket, key)

            # Delete the original email
            s3.delete_object(
                Bucket=bucket,
                Key=key
            )
            logger.info(f'Deleted original email from {bucket}/{key}')
        else:
            logger.error(f'No detail found in event: {event}')
            raise Exception('No detail found in event')
        
        return {
            'statusCode': 200,
            'body': json.dumps({'message': 'Email processing completed successfully'})
        }
    except Exception as e:
        logger.error(f'Error processing email: {str(e)}')
        raise e

def process_email_object(bucket: str, key: str) -> None:
    """
    Process a single email object from EventBridge
    
    Args:
        bucket (str): S3 bucket name
        key (str): S3 key
    """
    logger.info(f'Processing email from {bucket}/{key}')

    # Get the email object from S3
    response = s3.get_object(Bucket=bucket, Key=key)
    email_content = response['Body'].read()
    
    # Parse the email content
    msg = email.message_from_bytes(email_content, policy=policy.default)
    
    # Get all recipients
    recipients = get_recipients(msg)
    if not recipients:
        logger.error("No recipients found in the email!")
        return
    
    # Filter and process venture-connector.com recipients
    venture_recipients = [r for r in recipients if r.endswith('@venture-connector.com')]
    if not venture_recipients:
        logger.info("No venture-connector.com recipients found")
        return
    
    # Get organization IDs for valid recipients
    org_ids = get_organization_ids(venture_recipients)
    if not org_ids:
        logger.info("No valid organizations found for recipients")
        return
    
    logger.info(f"Now copying the email to organizations.")
    # Process each valid organization
    for org_id in org_ids:
        # Calculate new key for organization's email folder
        filename = key.split('/')[-1]
        new_key = f'organizations/{org_id}/email/{filename}'
        
        # Copy email to organization's folder
        s3.copy_object(
            Bucket=bucket,
            CopySource=f'{bucket}/{key}',
            Key=new_key
        )
        logger.info(f'Copied email to {bucket}/{new_key}')

def get_recipients(email_message: email.message.Message) -> List[str]:
    """
    Extract all recipient email addresses from an email message
    
    Args:
        email_message: Parsed email message object
        
    Returns:
        list of str: List of recipient email addresses
    """
    all_recipients = []
    
    for header in ['To', 'Cc', 'Bcc']:
        if header in email_message:
            header_value = email_message[header]
            if header_value:
                # Parse the header to extract email addresses
                addresses = email.utils.getaddresses([header_value])
                all_recipients.extend([addr[1].lower() for addr in addresses if addr[1]])
    
    return all_recipients

def get_organization_ids(recipients: List[str]) -> List[str]:
    """
    Get organization IDs for valid venture-connector.com recipients
    
    Args:
        recipients: List of email addresses ending with @venture-connector.com
        
    Returns:
        list of str: List of organization IDs
    """
    # Extract local parts from email addresses
    local_parts = ["".join(r.split('@')[:-1]) for r in recipients]
    logger.info(f"Local parts to search for: {local_parts}")
    
    # Get database session
    session = db_connector.get_session(SECRET_NAME)
    
    try:
        # Query organizations using SQLAlchemy ORM
        organizations = session.query(Organization.id).filter(
            Organization.local_part.in_(local_parts)
        ).all()
        
        org_ids = [str(org.id) for org in organizations]
        logger.info(f"Found organization IDs: {org_ids}")
        
        return org_ids
    finally:
        session.close()