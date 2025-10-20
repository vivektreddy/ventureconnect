# CloudFormation Infrastructure

This directory contains CloudFormation templates and deployment scripts for the Venture Connect application infrastructure on AWS.

## Directory Structure

### `organizations-and-users-server/`
Contains the CloudFormation infrastructure for the Organizations and Users ECS service:
- **ECS on EC2 Setup**: Cost-effective development environment using t3.micro instances
- **API Gateway Integration**: Connects to existing HTTP API Gateway
- **Service-Specific Routes**: Handles `/api/v1/organizations` and `/api/v1/users` endpoints
- **Complete Deployment**: Includes deployment scripts, parameters, and validation tools

**Key Files:**
- `ecs-api-gateway-stack.yaml` - Main CloudFormation template
- `parameters-dev.json` - Development environment parameters
- `parameters-dev.json.template` - Template for parameters file
- `deploy.sh` - Deployment script
- `validate-resources.sh` - Resource validation script
- `README.md` - Detailed setup and usage instructions

### `iam-policies/`
Contains IAM policies and roles configuration:
- **ECS Task Roles**: Permissions for ECS containers
- **Instance Roles**: EC2 instance permissions
- **Trust Policies**: Role assumption policies
- **Setup Scripts**: Automated IAM configuration

## Getting Started

1. **Organizations and Users Service**: Navigate to `organizations-and-users-server/` and follow the README instructions for ECS deployment
2. **IAM Setup**: Configure required IAM roles and policies using the `iam-policies/` directory

## Architecture Overview

The infrastructure follows a microservices architecture with:
- **ECS Services**: Containerized applications running on EC2 instances
- **API Gateway**: Centralized routing and API management
- **Service Discovery**: AWS Cloud Map for internal service communication
- **Security**: VPC isolation and security groups

## Environment Support

- **Development**: Cost-optimized setup with t3.micro instances
- **Staging**: Scalable configuration for testing
- **Production**: High-availability, multi-AZ deployment

## Prerequisites

- AWS CLI configured with appropriate permissions
- Valid AWS account with ECS, EC2, and API Gateway access
- Existing VPC and subnet infrastructure
- ECR repositories for container images

## Support

For deployment issues or questions, refer to the specific README files in each subdirectory or contact the development team. 