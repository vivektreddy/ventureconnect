import json
import email
import boto3
import base64
import os
import logging
from email.header import decode_header
from email.utils import parseaddr
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from sqlalchemy import or_

# Import models and database connector
from vc.models import User, UserContact, UserDealInvolvement, Organization, DealCard
from vc.dataservices.database import DatabaseConnector
from vc.utils.secrets import SecretsManager

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Initialize AWS clients
s3_client = boto3.client('s3')
ssm_client = boto3.client('ssm')
bedrock_client = boto3.client('bedrock-runtime')
sqs_client = boto3.client('sqs')
lambda_client = boto3.client('lambda')

# Get environment variables
BEDROCK_MODEL_ID = os.environ.get('BEDROCK_MODEL_ID', 'anthropic.claude-3-sonnet-20240229-v1:0')
SYSTEM_PROMPT_PARAM = os.environ.get('SYSTEM_PROMPT_PARAM', '/venture-connect/email/action-determiner/prompt')
SQS_QUEUE_URL = os.environ.get('SQS_QUEUE_URL')
ASYNC_LAMBDA_NAME = os.environ.get('ASYNC_LAMBDA_NAME')
REGION_NAME = os.environ.get('AWS_REGION', 'us-east-1')
DB_SECRET_NAME = os.environ.get('DB_SECRET_NAME')

# Initialize secrets manager and database connector
secrets_manager = SecretsManager(region_name=REGION_NAME)
db_connector = DatabaseConnector(secrets_manager, REGION_NAME)

def is_allowed_sender(email: str) -> Tuple[bool, Optional[str]]:
    """
    Check if the sender is allowed by checking:
    1. If they are a user in the organization
    2. If they are involved in any deal cards
    
    Returns:
        Tuple[bool, Optional[str]]: (is_allowed, reason)
            - is_allowed: True if sender is allowed, False otherwise
            - reason: Explanation for why sender is allowed/not allowed
    """
    session = db_connector.get_session(DB_SECRET_NAME)
    try:
        # Check if email belongs to a user in the organization
        user = session.query(User)\
            .join(UserContact, User.id == UserContact.id)\
            .join(Organization, User.organization_id == Organization.id)\
            .filter(UserContact.email == email)\
            .filter(User.is_enabled == True)\
            .first()
        
        if user:
            return True, f"User is a member of organization: {user.organization.org_name}"
        
        # Check if email is involved in any deal cards
        deal_involvement = session.query(UserDealInvolvement)\
            .join(User, UserDealInvolvement.user_id == User.id)\
            .join(UserContact, User.id == UserContact.id)\
            .join(DealCard, UserDealInvolvement.deal_card_id == DealCard.id)\
            .join(Organization, DealCard.organization_id == Organization.id)\
            .filter(UserContact.email == email)\
            .first()
        
        if deal_involvement:
            return True, f"User is involved in deal cards for organization: {deal_involvement.deal_card.organization.org_name}"
        
        # If we get here, the sender is not allowed
        return False, "Sender is not a member of any organization or involved in any deal cards"
    
    except Exception as e:
        logger.error(f"Error checking sender validity: {str(e)}")
        return False, f"Error checking sender validity: {str(e)}"
    
    finally:
        session.close()

def tag_email_as_junk(bucket: str, key: str):
    """Add metadata to the email object in S3 to mark it as junk."""
    try:
        # Get the current object metadata
        response = s3_client.head_object(Bucket=bucket, Key=key)
        metadata = response.get('Metadata', {})
        
        # Add junk mail metadata
        metadata['is_junk_mail'] = 'true'
        metadata['junk_mail_timestamp'] = datetime.utcnow().isoformat()
        
        # Copy the object with new metadata
        s3_client.copy_object(
            Bucket=bucket,
            Key=key,
            CopySource={'Bucket': bucket, 'Key': key},
            Metadata=metadata,
            MetadataDirective='REPLACE'
        )
        
        logger.info(f"Tagged email as junk: {key}")
    
    except Exception as e:
        logger.error(f"Error tagging email as junk: {str(e)}")
        raise

def lambda_handler(event, context):
    """
    Lambda handler to process emails and determine required actions using AWS Bedrock.
    
    Args:
        event: EventBridge event containing S3 location of the email
        context: Lambda context object
    """
    try:
        logger.debug("Received event:", json.dumps(event, indent=2))
        
        # Get email location from EventBridge
        bucket = event['detail']['bucket']['name']
        key = event['detail']['object']['key']
        
        # Load email from S3
        email_content = load_email_from_s3(bucket, key)
        parsed_email = parse_email(email_content)
        
        # Validate sender
        sender_email = parsed_email['from']
        is_allowed, reason = is_allowed_sender(sender_email)
        
        if not is_allowed:
            logger.error(f"Email from unauthorized sender: {sender_email} - {reason}")
            # Tag the email as junk
            tag_email_as_junk(bucket, key)
            return {
                'statusCode': 403,
                'body': json.dumps({
                    'error': 'Unauthorized sender',
                    'reason': reason
                })
            }
        
        logger.info(f"Email from authorized sender: {sender_email} - {reason}")
        
        # Prepare email content for Bedrock
        email_context = prepare_email_context(parsed_email)

        logger.info(f"Got the email context")
        logger.info(f"Email context: {email_context}")

        # Get system prompt from SSM
        system_prompt = get_system_prompt()

        logger.info(f"Got the system prompt")
        logger.info(f"System prompt: {system_prompt}")
        
        # Get actions from Bedrock
        actions = get_actions_from_bedrock(system_prompt, email_context)

        logger.info(f"Got the actions")
        logger.info(f"Actions: {actions}")
        
        # Process actions
        #process_actions(actions, parsed_email)
        
        return {
            'statusCode': 200,
            'body': json.dumps('Email processed successfully')
        }
    
    except Exception as e:
        logger.error(f"Error processing email: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps(f'Error: {str(e)}')
        }

def load_email_from_s3(bucket: str, key: str) -> str:
    """Load email content from S3."""
    response = s3_client.get_object(Bucket=bucket, Key=key)
    return response['Body'].read().decode('utf-8')

def get_system_prompt() -> str:
    """Retrieve the system prompt from SSM Parameter Store."""
    response = ssm_client.get_parameter(
        Name=SYSTEM_PROMPT_PARAM,
        WithDecryption=True
    )
    return response['Parameter']['Value']

def prepare_email_context(parsed_email: Dict) -> Dict:
    """Prepare email context for Bedrock."""
    return {
        'subject': parsed_email['subject'],
        'from': parsed_email['from'],
        'to': parsed_email['to'],
        'cc': parsed_email['cc'],
        'date': parsed_email['date'],
        'body': {
            'text': parsed_email['body']['plain'],
            'html': parsed_email['body']['html']
        },
        'attachments': [
            {
                'filename': att['filename'],
                'content_type': att['content_type']
            }
            for att in parsed_email['attachments']
        ]
    }

def get_actions_from_bedrock(system_prompt: str, email_context: Dict) -> List[Dict]:
    """Get actions from AWS Bedrock based on email content."""
    prompt = f"""
System: {system_prompt}

Email Context:
{json.dumps(email_context, indent=2)}

Based on this email, what actions should be taken? Respond in JSON format with the following structure:
{{
    "actions": [
        {{
            "type": "async_lambda" | "sqs_message",
            "action": "string describing the action",
            "parameters": {{
                // Action-specific parameters
            }}
        }}
    ]
}}
"""
    
    response = bedrock_client.invoke_model(
        modelId=BEDROCK_MODEL_ID,
        body=json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 1000,
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        })
    )
    
    response_body = json.loads(response['body'].read())
    actions = json.loads(response_body['content'][0]['text'])
    return actions['actions']

# def process_actions(actions: List[Dict], parsed_email: Dict):
#     """Process the actions determined by Bedrock."""
#     for action in actions:
#         if action['type'] == 'async_lambda':
#             invoke_async_lambda(action, parsed_email)
#         elif action['type'] == 'sqs_message':
#             send_sqs_message(action, parsed_email)

# def invoke_async_lambda(action: Dict, parsed_email: Dict):
#     """Invoke an async Lambda function."""
#     if not ASYNC_LAMBDA_NAME:
#         raise ValueError("ASYNC_LAMBDA_NAME environment variable not set")
    
#     payload = {
#         'action': action['action'],
#         'parameters': action['parameters'],
#         'email': parsed_email
#     }
    
#     lambda_client.invoke(
#         FunctionName=ASYNC_LAMBDA_NAME,
#         InvocationType='Event',  # Asynchronous invocation
#         Payload=json.dumps(payload)
#     )

# def send_sqs_message(action: Dict, parsed_email: Dict):
#     """Send a message to SQS."""
#     if not SQS_QUEUE_URL:
#         raise ValueError("SQS_QUEUE_URL environment variable not set")
    
#     message = {
#         'action': action['action'],
#         'parameters': action['parameters'],
#         'email': parsed_email,
#         'timestamp': datetime.utcnow().isoformat()
#     }
    
#     sqs_client.send_message(
#         QueueUrl=SQS_QUEUE_URL,
#         MessageBody=json.dumps(message)
#     )

# Helper functions from original code
def parse_email(email_content: str) -> Dict:
    """Parse an email string into its components."""
    try:
        msg = email.message_from_string(email_content)
        
        # Extract basic headers
        subject = decode_email_header(msg.get('Subject', ''))
        from_address = parseaddr(msg.get('From', ''))[1]
        to_addresses = [parseaddr(addr)[1] for addr in msg.get_all('To', [])]
        cc_addresses = [parseaddr(addr)[1] for addr in msg.get_all('Cc', [])]
        date = msg.get('Date', '')
        
        # Extract email body
        body = {
            'plain': '',
            'html': ''
        }
        
        # Extract attachments
        attachments = []
        
        # Process all parts of the email
        for part in msg.walk():
            content_type = part.get_content_type()
            content_disposition = part.get('Content-Disposition', '')
            
            # Skip multipart containers
            if content_type.startswith('multipart'):
                continue
            
            # Get the payload
            payload = part.get_payload(decode=True)
            if payload is None:
                continue
            
            # Check if this is an attachment
            if 'attachment' in content_disposition or 'inline' in content_disposition:
                filename = decode_email_header(part.get_filename(''))
                if filename:
                    attachments.append({
                        'filename': filename,
                        'content_type': content_type,
                        'content': base64.b64encode(payload).decode('utf-8')
                    })
            else:
                # This is likely email body content
                charset = part.get_content_charset('utf-8')
                try:
                    decoded_payload = payload.decode(charset)
                except UnicodeDecodeError:
                    decoded_payload = payload.decode('utf-8', errors='replace')
                
                if content_type == 'text/plain':
                    body['plain'] += decoded_payload
                elif content_type == 'text/html':
                    body['html'] += decoded_payload
        
        return {
            'subject': subject,
            'from': from_address,
            'to': to_addresses,
            'cc': cc_addresses,
            'date': date,
            'body': body,
            'attachments': attachments,
            'raw_headers': dict(msg.items())
        }
    
    except Exception as e:
        print(f"Error parsing email: {str(e)}")
        raise

def decode_email_header(header: str) -> str:
    """Decode email headers that may contain encoded words."""
    if not header:
        return ''
    
    decoded_parts = []
    for part, encoding in decode_header(header):
        if isinstance(part, bytes):
            if encoding:
                try:
                    decoded_parts.append(part.decode(encoding))
                except UnicodeDecodeError:
                    decoded_parts.append(part.decode('utf-8', errors='replace'))
            else:
                decoded_parts.append(part.decode('utf-8', errors='replace'))
        else:
            decoded_parts.append(part)
    
    return ''.join(decoded_parts)

# To test locally
if __name__ == "__main__":
    # Create a test event that mimics an SES S3 notification
    test_event = {
        "Records": [
            {
                "eventSource": "aws:s3",
                "s3": {
                    "bucket": {
                        "name": "your-bucket-name"
                    },
                    "object": {
                        "key": "your-email-key"
                    }
                }
            }
        ]
    }
    
    # Test the handler
    # Note: This will fail if running locally without proper AWS credentials
    # result = lambda_handler(test_event, None)
    # print(result)
