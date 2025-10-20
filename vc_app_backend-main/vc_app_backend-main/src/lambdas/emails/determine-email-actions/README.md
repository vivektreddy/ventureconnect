# Email Action Determiner Lambda

This Lambda function processes incoming emails and determines what actions should be taken based on their content using AWS Bedrock.

## Overview

The function:
1. Receives an EventBridge event containing the S3 location of an email
2. Loads and parses the email from S3
3. Validates the sender's email address
4. Retrieves a system prompt from AWS Systems Manager Parameter Store
5. Uses AWS Bedrock to analyze the email content and determine required actions
6. Executes the determined actions (async Lambda invocations or SQS messages)

## Prerequisites

- AWS Bedrock access with appropriate model permissions
- S3 bucket for storing emails
- Systems Manager Parameter Store parameter for the system prompt
- Optional: SQS queue for message processing
- Optional: Async Lambda function for action processing

## Environment Variables

- `BEDROCK_MODEL_ID`: The Bedrock model ID to use (default: anthropic.claude-3-sonnet-20240229-v1:0)
- `SYSTEM_PROMPT_PARAM`: SSM parameter name for the system prompt (default: /venture-connect/email/action-determiner/prompt)
- `SQS_QUEUE_URL`: URL of the SQS queue for message processing (optional)
- `ASYNC_LAMBDA_NAME`: Name of the async Lambda function for action processing (optional)

## Input Event Format

The Lambda expects an EventBridge event with the following structure:
```json
{
    "detail": {
        "bucket": {
            "name": "your-bucket-name"
        },
        "object": {
            "key": "path/to/email"
        }
    }
}
```

## Output Format

The Lambda returns a 200 status code on success, or an error status code with details on failure.

## Action Types

The function supports two types of actions:

1. **Async Lambda Invocation**
   ```json
   {
       "type": "async_lambda",
       "action": "action_description",
       "parameters": {
           // Action-specific parameters
       }
   }
   ```

2. **SQS Message**
   ```json
   {
       "type": "sqs_message",
       "action": "action_description",
       "parameters": {
           // Action-specific parameters
       }
   }
   ```

## Sender Validation

The function validates senders by checking if they are:
1. Users in the organization
2. Placeholder emails in deal cards
3. Placeholder emails in appointments

## Error Handling

The function includes comprehensive error handling for:
- Invalid event format
- S3 access issues
- Email parsing errors
- Bedrock API errors
- Action processing failures

## Security

- Uses IAM roles for AWS service access
- Validates sender email addresses
- Encrypts sensitive data in transit
- Uses SSM Parameter Store for secure prompt storage

## Monitoring

The function logs:
- Email processing start and completion
- Sender validation results
- Bedrock API responses
- Action execution results
- Any errors that occur

## Testing

To test locally:
1. Set up AWS credentials
2. Create a test event with S3 bucket and key
3. Run the Lambda function with the test event

Example test event:
```json
{
    "detail": {
        "bucket": {
            "name": "your-test-bucket"
        },
        "object": {
            "key": "test-email.eml"
        }
    }
}
```

## Deployment

1. Package the Lambda function with its dependencies
2. Create or update the Lambda function in AWS
3. Set up the required environment variables
4. Configure the EventBridge rule to trigger the Lambda
5. Set up the necessary IAM permissions

## IAM Permissions

The Lambda function requires permissions for:
- S3: GetObject
- SSM: GetParameter
- Bedrock: InvokeModel
- SQS: SendMessage (if using SQS)
- Lambda: InvokeFunction (if using async Lambda)