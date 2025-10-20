#!/bin/bash

# ECS API Gateway Stack Deployment Script
# This script deploys the CloudFormation stack for ECS cluster with HTTP API Gateway
#
# Usage with AWS SSO:
#   export AWS_PROFILE=my-sso-profile
#   aws sso login --profile my-sso-profile
#   ./deploy.sh deploy
#
# Usage with traditional credentials:
#   export AWS_PROFILE=my-profile  (optional, defaults to 'default')
#   ./deploy.sh deploy

set -e  # Exit on any error

# Configuration
STACK_NAME="venture-connect-ecs-api-dev"
TEMPLATE_FILE="ecs-api-gateway-stack.yaml"
PARAMETERS_FILE="parameters-dev.json"
REGION="us-east-1"
AWS_PROFILE="${AWS_PROFILE:-default}"  # Use AWS_PROFILE env var or 'default'

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if AWS CLI is installed and configured
check_aws_cli() {
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI is not installed. Please install it first."
        exit 1
    fi

    print_status "Using AWS profile: $AWS_PROFILE"

    # Check if AWS credentials are available
    if ! aws sts get-caller-identity --profile "$AWS_PROFILE" &> /dev/null; then
        print_error "AWS credentials not available or expired for profile '$AWS_PROFILE'."
        print_warning "If using AWS SSO:"
        print_warning "  1. Configure SSO: aws configure sso --profile $AWS_PROFILE"
        print_warning "  2. Login: aws sso login --profile $AWS_PROFILE"
        print_warning "If using traditional credentials:"
        print_warning "  1. Configure: aws configure --profile $AWS_PROFILE"
        print_warning "  2. Or set environment variables: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY"
        print_warning "  3. Or change profile: export AWS_PROFILE=your-profile-name"
        exit 1
    fi

    # Show current identity for confirmation
    local identity=$(aws sts get-caller-identity --profile "$AWS_PROFILE" --query 'Arn' --output text 2>/dev/null)
    print_status "AWS CLI authenticated as: $identity"
}

# Function to validate parameters file
validate_parameters() {
    if [[ ! -f "$PARAMETERS_FILE" ]]; then
        print_error "Parameters file '$PARAMETERS_FILE' not found!"
        print_warning "Please create the parameters file with your VPC and subnet IDs."
        exit 1
    fi

    # Check if parameters file contains placeholder values
    if grep -q "vpc-xxxxxxxxx\|subnet-xxxxxxxxx\|your-api-gateway-id\|sg-xxxxxxxxx\|sg-yyyyyyyyy\|your-task-execution-role\|your-task-role\|your-instance-role\|123456789012" "$PARAMETERS_FILE"; then
        print_error "Parameters file contains placeholder values!"
        print_warning "Please update $PARAMETERS_FILE with your actual VPC, subnet IDs, API Gateway ID, Security Group IDs, and IAM Role ARNs."
        exit 1
    fi
    
    # Note: Supabase URL and Secret ARN have defaults in the template, so no validation needed

    print_status "Parameters file validated"
}

# Function to check if stack exists
stack_exists() {
    aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" --profile "$AWS_PROFILE" &> /dev/null
}

# Function to wait for stack operation to complete
wait_for_stack() {
    local operation=$1
    print_status "Waiting for stack $operation to complete..."
    
    aws cloudformation wait "stack-${operation}-complete" \
        --stack-name "$STACK_NAME" \
        --region "$REGION" \
        --profile "$AWS_PROFILE"
    
    if [[ $? -eq 0 ]]; then
        print_status "Stack $operation completed successfully!"
    else
        print_error "Stack $operation failed!"
        # Show the events that caused the failure
        aws cloudformation describe-stack-events \
            --stack-name "$STACK_NAME" \
            --region "$REGION" \
            --profile "$AWS_PROFILE" \
            --query 'StackEvents[?ResourceStatus==`CREATE_FAILED` || ResourceStatus==`UPDATE_FAILED`].[Timestamp,ResourceType,LogicalResourceId,ResourceStatus,ResourceStatusReason]' \
            --output table
        exit 1
    fi
}

# Function to deploy the stack
deploy_stack() {
    print_status "Starting deployment of stack: $STACK_NAME"
    
    if stack_exists; then
        print_status "Stack exists, updating..."
        aws cloudformation update-stack \
            --stack-name "$STACK_NAME" \
            --template-body "file://$TEMPLATE_FILE" \
            --parameters "file://$PARAMETERS_FILE" \
            --capabilities CAPABILITY_IAM \
            --region "$REGION" \
            --profile "$AWS_PROFILE"
        
        wait_for_stack "update"
    else
        print_status "Stack does not exist, creating..."
        aws cloudformation create-stack \
            --stack-name "$STACK_NAME" \
            --template-body "file://$TEMPLATE_FILE" \
            --parameters "file://$PARAMETERS_FILE" \
            --capabilities CAPABILITY_IAM \
            --region "$REGION" \
            --profile "$AWS_PROFILE"
        
        wait_for_stack "create"
    fi
}

# Function to show stack outputs
show_outputs() {
    print_status "Stack outputs:"
    aws cloudformation describe-stacks \
        --stack-name "$STACK_NAME" \
        --region "$REGION" \
        --profile "$AWS_PROFILE" \
        --query 'Stacks[0].Outputs[*].[OutputKey,OutputValue,Description]' \
        --output table
}

# Function to validate template
validate_template() {
    print_status "Validating CloudFormation template..."
    aws cloudformation validate-template \
        --template-body "file://$TEMPLATE_FILE" \
        --region "$REGION" \
        --profile "$AWS_PROFILE" > /dev/null
    
    print_status "Template validation successful"
}

# Main execution
main() {
    print_status "Starting ECS API Gateway deployment"
    
    # Check prerequisites
    check_aws_cli
    validate_parameters
    validate_template
    
    # Deploy the stack
    deploy_stack
    
    # Show outputs
    show_outputs
    
    print_status "Deployment completed successfully!"
    print_warning "Don't forget to update your ECS task definition with the correct container image URI"
    print_warning "You can update the service using: aws ecs update-service --cluster <cluster-name> --service <service-name> --force-new-deployment"
}

# Parse command line arguments
case "${1:-deploy}" in
    deploy)
        main
        ;;
    delete)
        print_warning "This will delete the entire ECS cluster and API Gateway!"
        read -p "Are you sure? (yes/no): " -r
        if [[ $REPLY == "yes" ]]; then
            print_status "Deleting stack: $STACK_NAME"
            aws cloudformation delete-stack \
                --stack-name "$STACK_NAME" \
                --region "$REGION" \
                --profile "$AWS_PROFILE"
            wait_for_stack "delete"
            print_status "Stack deleted successfully!"
        else
            print_status "Deletion cancelled"
        fi
        ;;
    status)
        if stack_exists; then
            print_status "Stack status:"
            aws cloudformation describe-stacks \
                --stack-name "$STACK_NAME" \
                --region "$REGION" \
                --profile "$AWS_PROFILE" \
                --query 'Stacks[0].[StackName,StackStatus,CreationTime]' \
                --output table
            show_outputs
        else
            print_warning "Stack $STACK_NAME does not exist"
        fi
        ;;
    validate)
        validate_template
        ;;
    *)
        echo "Usage: $0 {deploy|delete|status|validate}"
        echo "  deploy   - Deploy or update the stack"
        echo "  delete   - Delete the stack"
        echo "  status   - Show stack status and outputs"
        echo "  validate - Validate the CloudFormation template"
        exit 1
        ;;
esac 