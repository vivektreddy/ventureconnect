#!/bin/bash

# Resource Validation Script
# This script helps validate that your existing security groups and IAM roles are configured correctly

set -e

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

# Function to check if AWS CLI is available
check_aws_cli() {
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI is not installed. Please install it first."
        exit 1
    fi

    if ! aws sts get-caller-identity &> /dev/null; then
        print_error "AWS CLI is not configured. Please run 'aws configure' first."
        exit 1
    fi
}

# Function to validate security group rules
validate_security_group() {
    local sg_id=$1
    local sg_name=$2
    
    print_status "Validating $sg_name ($sg_id)..."
    
    # Get security group details
    local sg_details=$(aws ec2 describe-security-groups --group-ids $sg_id --query 'SecurityGroups[0]' 2>/dev/null)
    
    if [ $? -ne 0 ]; then
        print_error "Security group $sg_id not found!"
        return 1
    fi
    
    echo "$sg_details" | jq .
    return 0
}

# Function to validate IAM role
validate_iam_role() {
    local role_arn=$1
    local role_name=$2
    
    print_status "Validating $role_name ($role_arn)..."
    
    # Extract role name from ARN
    local role_name_only=$(echo $role_arn | awk -F'/' '{print $NF}')
    
    # Get role details
    local role_details=$(aws iam get-role --role-name $role_name_only --query 'Role' 2>/dev/null)
    
    if [ $? -ne 0 ]; then
        print_error "IAM role $role_arn not found!"
        return 1
    fi
    
    echo "$role_details" | jq .
    return 0
}

# Function to validate Secrets Manager secret
validate_secret() {
    local secret_arn=$1
    
    print_status "Validating Secrets Manager secret ($secret_arn)..."
    
    # Try to describe the secret (without getting the value)
    local secret_details=$(aws secretsmanager describe-secret --secret-id $secret_arn --query 'Name,Description,LastChangedDate' 2>/dev/null)
    
    if [ $? -ne 0 ]; then
        print_error "Secrets Manager secret $secret_arn not found or not accessible!"
        return 1
    fi
    
    print_status "Secret found and accessible"
    echo "$secret_details" | jq .
    return 0
}

# Main function
main() {
    echo "=== Resource Validation for ECS/VPC Link Integration ==="
    echo
    
    # Check prerequisites
    check_aws_cli
    
    # Check if jq is available for JSON parsing
    if ! command -v jq &> /dev/null; then
        print_warning "jq is not installed. Install it for better output formatting."
        print_warning "On macOS: brew install jq"
        print_warning "On Ubuntu: sudo apt-get install jq"
    fi
    
    # Get parameters from user
    echo "=== Security Groups ==="
    read -p "Enter your ECS Security Group ID: " ECS_SG_ID
    read -p "Enter your VPC Link Security Group ID: " VPCLINK_SG_ID
    
    echo
    echo "=== IAM Roles ==="
    read -p "Enter your ECS Task Execution Role ARN: " TASK_EXECUTION_ROLE_ARN
    read -p "Enter your ECS Task Role ARN: " TASK_ROLE_ARN
    read -p "Enter your ECS Instance Role ARN: " INSTANCE_ROLE_ARN
    
    echo
    echo "=== Secrets Manager ==="
    read -p "Enter your Supabase API Key Secret ARN: " SUPABASE_SECRET_ARN
    
    echo
    print_status "Validating security group configuration..."
    echo
    
    # Validate ECS Security Group
    if ! validate_security_group "$ECS_SG_ID" "ECS Security Group"; then
        exit 1
    fi
    
    echo
    
    # Validate VPC Link Security Group
    if ! validate_security_group "$VPCLINK_SG_ID" "VPC Link Security Group"; then
        exit 1
    fi
    
    echo
    print_status "Validating IAM roles..."
    echo
    
    # Validate ECS Task Execution Role
    if ! validate_iam_role "$TASK_EXECUTION_ROLE_ARN" "ECS Task Execution Role"; then
        exit 1
    fi
    
    echo
    
    # Validate ECS Task Role
    if ! validate_iam_role "$TASK_ROLE_ARN" "ECS Task Role"; then
        exit 1
    fi
    
    echo
    
    # Validate ECS Instance Role
    if ! validate_iam_role "$INSTANCE_ROLE_ARN" "ECS Instance Role"; then
        exit 1
    fi
    
    echo
    print_status "Validating Secrets Manager secret..."
    echo
    
    # Validate Supabase secret
    if ! validate_secret "$SUPABASE_SECRET_ARN"; then
        exit 1
    fi
    
    echo
    print_status "Resource validation completed!"
    echo
    print_warning "Manual checks needed:"
    echo "Security Groups:"
    echo "1. ECS SG should allow inbound port 8000 from VPC Link SG"
    echo "2. ECS SG should allow outbound HTTPS (443) for ECR/AWS APIs"
    echo "3. VPC Link SG should allow outbound port 8000 to ECS SG"
    echo "4. Optionally, ECS SG can allow inbound SSH (22) from your management IPs"
    echo
    echo "IAM Roles:"
    echo "1. Task Execution Role should have AmazonECSTaskExecutionRolePolicy"
    echo "2. Task Execution Role should have SecretsManager access to the Supabase secret"
    echo "3. Task Role should have application-specific permissions (S3, SES, etc.)"
    echo "4. Instance Role should have AmazonEC2ContainerServiceforEC2Role"
    echo
    echo "Secrets Manager:"
    echo "1. Supabase API key secret should be accessible by the Task Execution Role"
    echo "2. Secret should contain a valid Supabase API key"
    echo "3. Secret should be in the same region as your ECS cluster"
}

# Parse command line arguments
case "${1:-validate}" in
    validate)
        main
        ;;
    help|--help|-h)
        echo "Usage: $0 [validate|help]"
        echo "  validate - Validate existing security groups (default)"
        echo "  help     - Show this help message"
        ;;
    *)
        echo "Usage: $0 [validate|help]"
        exit 1
        ;;
esac 