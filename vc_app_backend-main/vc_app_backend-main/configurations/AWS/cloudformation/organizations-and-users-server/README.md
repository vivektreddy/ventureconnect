# ECS on EC2 Integration with HTTP API Gateway - Development Setup

This CloudFormation stack creates a cost-effective ECS cluster using **EC2 t3.micro instances** (free tier eligible) and integrates it with your existing HTTP API Gateway. It directly routes specific endpoints to ECS without a load balancer, perfect for development environments.

## Architecture

```
Internet → Existing API Gateway → VPC Link (private subnets) → ECS Service (public subnets)
```

### Networking Design
- **ECS Instances**: Deployed in **public subnets** to access internet (pull ECR images, AWS APIs)
- **VPC Link**: Created in **private subnets** for security (isolates API Gateway integration)
- **Security Groups**: Control traffic flow between components

**Key Features:**
- ✅ **Cost-optimized**: Uses t3.micro instances (free tier eligible)
- ✅ **No load balancer**: Direct API Gateway to ECS integration saves costs
- ✅ **Existing API Gateway**: Integrates with your current HTTP API Gateway
- ✅ **Route-specific**: Only routes specified endpoints to ECS (e.g., `/api/v1/organizations`)
- ✅ **Development-focused**: Single instance with minimal redundancy
- ✅ **Service Discovery**: Uses AWS Cloud Map for internal service resolution
- ✅ **Security**: Proper security groups and IAM roles

## What Gets Created

### Core Infrastructure
- **ECS Cluster**: Container orchestration cluster
- **AutoScaling Group**: Manages t3.micro EC2 instances
- **ECS Service**: Runs your FastAPI application containers
- **Task Definition**: Defines how containers should run

### Networking
- **VPC Link**: Connects API Gateway to VPC resources (uses public subnets for simplicity)
- **Service Discovery**: Private DNS namespace for service resolution
- **Uses Existing Security Groups**: References your existing ECS and VPC Link security groups
- **Simplified Architecture**: Both ECS instances and VPC Link use public subnets (optimal for development)

### IAM & Security
- **Uses Existing IAM Roles**: References your existing ECS task execution, task, and instance roles
- **Instance Profile**: Creates only the instance profile needed to attach your existing instance role to EC2

### API Gateway Integration
- **VPC Link**: Connects your existing HTTP API Gateway to ECS
- **Routes**: Adds specific routes to your existing API Gateway for ECS endpoints
- **Integration**: Direct connection to ECS via VPC Link

### IAM Roles
- **Task Execution Role**: Allows ECS to pull images and write logs
- **Task Role**: Permissions for your application (S3, SES, Secrets Manager)
- **Instance Role**: Allows EC2 instances to join ECS cluster

## Prerequisites

1. **AWS CLI** installed and configured
2. **Existing HTTP API Gateway** with stages configured
3. **VPC with public and private subnets**
4. **Existing Security Groups** for ECS and VPC Link
5. **Existing IAM Roles** for ECS tasks and instances
6. **EC2 Key Pair** for SSH access (optional)
7. **Container image** pushed to ECR
8. **Supabase API key stored in AWS Secrets Manager**

### VPC Requirements
You need:
- 1 VPC with internet gateway
- 2+ public subnets (for ECS instances and VPC Link - simplified architecture for development)

### Security Group Requirements
You need existing security groups with proper rules:

**ECS Security Group** should allow:
- Inbound TCP port 8000 from VPC Link Security Group
- Inbound TCP port 22 from your management IPs (optional, for SSH)
- Outbound HTTPS (443) for ECR and AWS API access

**VPC Link Security Group** should allow:
- Outbound TCP port 8000 to ECS Security Group

If you don't have these, you can create them:
```bash
# Get your VPC ID
VPC_ID="vpc-1234567890abcdef0"

# Create ECS Security Group
aws ec2 create-security-group \
  --group-name venture-connect-ecs-sg \
  --description "Security group for ECS instances" \
  --vpc-id $VPC_ID

# Create VPC Link Security Group  
aws ec2 create-security-group \
  --group-name venture-connect-vpclink-sg \
  --description "Security group for VPC Link" \
  --vpc-id $VPC_ID
```

### IAM Role Requirements
You need existing IAM roles with proper permissions:

**ECS Task Execution Role** should have:
- `AmazonECSTaskExecutionRolePolicy` managed policy
- SecretsManager access to read the Supabase API key secret
- ECR access for pulling container images

**Required for Supabase secrets access:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "secretsmanager:GetSecretValue",
      "Resource": "arn:aws:secretsmanager:us-east-1:888577037764:secret:Dev/Supabase/API-Key-j3yipF"
    }
  ]
}
```

**ECS Task Role** should have:
- Application-specific permissions (S3, SES, RDS, etc.)
- CloudWatch Logs access
- Any secrets or parameter store access your application needs

**ECS Instance Role** should have:
- `AmazonEC2ContainerServiceforEC2Role` managed policy
- CloudWatch agent permissions if using monitoring

If you don't have these roles, you can create them:
```bash
# Create ECS Task Execution Role
aws iam create-role \
  --role-name venture-connect-task-execution-role \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {"Service": "ecs-tasks.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }]
  }'

aws iam attach-role-policy \
  --role-name venture-connect-task-execution-role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy

# Create ECS Task Role  
aws iam create-role \
  --role-name venture-connect-task-role \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {"Service": "ecs-tasks.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }]
  }'

# Create ECS Instance Role
aws iam create-role \
  --role-name venture-connect-instance-role \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {"Service": "ec2.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }]
  }'

aws iam attach-role-policy \
  --role-name venture-connect-instance-role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonEC2ContainerServiceforEC2Role
```

### Application Configuration
The template configures your ECS container with the following environment variables and secrets:

**Environment Variables:**
- `ENVIRONMENT` - Deployment environment (from parameter)
- `AWS_REGION` - AWS region where the service is deployed
- `SUPABASE_URL` - Supabase project URL (configurable via parameter)

**Secrets from AWS Secrets Manager:**
- `SUPABASE_KEY` - Supabase API key (retrieved securely from Secrets Manager)

The Supabase configuration can be customized by updating the `SupabaseUrl` and `SupabaseKeySecretArn` parameters in your parameters file.

## Setup Instructions

### 1. Prepare Your Container Image

First, build and push your container image to ECR:

```bash
# Create ECR repository if it doesn't exist
aws ecr create-repository --repository-name organizations-and-users

# Get login command
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <your-account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and push
docker build -t organizations-and-users ./src/ecs/orgs-and-users/
docker tag organizations-and-users:latest <your-account-id>.dkr.ecr.us-east-1.amazonaws.com/organizations-and-users:latest
docker push <your-account-id>.dkr.ecr.us-east-1.amazonaws.com/organizations-and-users:latest
```

### 2. Validate Your Existing Resources (Optional)

Use the provided script to check your existing security groups and IAM roles:

```bash
# Validate security groups and IAM roles
chmod +x validate-resources.sh
./validate-resources.sh
```

This script will help you verify that your existing resources have the correct configuration and permissions.

### 3. Configure Parameters

Edit `parameters-dev.json` with your actual values:

```json
[
  {
    "ParameterKey": "VpcId",
    "ParameterValue": "vpc-1234567890abcdef0"
  },
  {
    "ParameterKey": "PublicSubnetIds", 
    "ParameterValue": "subnet-abcdef01,subnet-fedcba10"
  },
  {
    "ParameterKey": "KeyPairName",
    "ParameterValue": "my-key-pair"
  },
  {
    "ParameterKey": "ContainerImage",
    "ParameterValue": "123456789012.dkr.ecr.us-east-1.amazonaws.com/organizations-and-users:latest"
  },
  {
    "ParameterKey": "ExistingApiGatewayId",
    "ParameterValue": "abcd123456"
  },
  {
    "ParameterKey": "ApiGatewayStage",
    "ParameterValue": "development"
  },
  {
    "ParameterKey": "EcsRoutePrefix",
    "ParameterValue": "/api/v1/organizations"
  },
  {
    "ParameterKey": "ExistingECSSecurityGroupId",
    "ParameterValue": "sg-0123456789abcdef0"
  },
  {
    "ParameterKey": "ExistingVPCLinkSecurityGroupId",
    "ParameterValue": "sg-fedcba9876543210"
  },
  {
    "ParameterKey": "ExistingECSTaskExecutionRoleArn",
    "ParameterValue": "arn:aws:iam::123456789012:role/venture-connect-task-execution-role"
  },
  {
    "ParameterKey": "ExistingECSTaskRoleArn",
    "ParameterValue": "arn:aws:iam::123456789012:role/venture-connect-task-role"
  },
  {
    "ParameterKey": "ExistingECSInstanceRoleArn",
    "ParameterValue": "arn:aws:iam::123456789012:role/venture-connect-instance-role"
  },
  {
    "ParameterKey": "SupabaseUrl",
    "ParameterValue": "https://isxcxjajsqqmtrijshoj.supabase.co"
  },
  {
    "ParameterKey": "SupabaseKeySecretArn",
    "ParameterValue": "arn:aws:secretsmanager:us-east-1:888577037764:secret:Dev/Supabase/API-Key-j3yipF"
  }
]
```

### 4. Deploy the Stack

```bash
# Make the script executable
chmod +x deploy.sh

# Deploy the stack
./deploy.sh deploy

# Check status
./deploy.sh status
```

### 5. Test Your API

Once deployed, test your ECS endpoints through your existing API Gateway:

```bash
# Get your existing API Gateway URL and the ECS endpoint path
EXISTING_API_URL="https://your-api-gateway-id.execute-api.us-east-1.amazonaws.com/development"
ECS_ROUTE_PREFIX="/api/v1/organizations"

# Test the ECS API
curl $EXISTING_API_URL$ECS_ROUTE_PREFIX/docs  # Should show FastAPI docs for organizations service

# Or get the full URL from stack outputs
ECS_ENDPOINT_URL=$(aws cloudformation describe-stacks \
  --stack-name venture-connect-ecs-api-dev \
  --query 'Stacks[0].Outputs[?OutputKey==`EcsEndpointUrl`].OutputValue' \
  --output text)

curl $ECS_ENDPOINT_URL/docs
```

### 6. Find Your Existing Resource IDs

**Find your API Gateway ID:**
```bash
# List all HTTP APIs
aws apigatewayv2 get-apis --query 'Items[*].[Name,ApiId,ProtocolType]' --output table
```

**Find your Security Group IDs:**
```bash
# List security groups with their names and IDs
aws ec2 describe-security-groups \
  --query 'SecurityGroups[*].[GroupName,GroupId,Description]' \
  --output table

# Or filter by VPC
aws ec2 describe-security-groups \
  --filters "Name=vpc-id,Values=vpc-1234567890abcdef0" \
  --query 'SecurityGroups[*].[GroupName,GroupId,Description]' \
  --output table
```

**Find your IAM Role ARNs:**
```bash
# List all IAM roles with their names and ARNs
aws iam list-roles \
  --query 'Roles[*].[RoleName,Arn]' \
  --output table

# Or search for specific ECS-related roles
aws iam list-roles \
  --query 'Roles[?contains(RoleName, `ecs`) || contains(RoleName, `ECS`)][RoleName,Arn]' \
  --output table

# Get specific role ARN
aws iam get-role --role-name your-role-name --query 'Role.Arn' --output text
```

## Managing the Stack

### Deployment Commands

```bash
# Deploy or update
./deploy.sh deploy

# Check status and outputs
./deploy.sh status

# Validate template
./deploy.sh validate

# Delete everything
./deploy.sh delete
```

### Updating Your Application

When you have new code:

```bash
# 1. Build and push new image
docker build -t organizations-and-users ./src/ecs/orgs-and-users/
docker tag organizations-and-users:latest <ecr-uri>:latest
docker push <ecr-uri>:latest

# 2. Force ECS to pull new image
aws ecs update-service \
  --cluster venture-connect-development-cluster \
  --service venture-connect-development-api-service \
  --force-new-deployment
```

## Cost Optimization

This setup is designed for cost-effectiveness using **ECS on EC2**:

- **t3.micro instances**: Free tier eligible (750 hours/month)
- **Public subnets only**: No NAT Gateway or private subnets needed (saves ~$45/month)
- **No load balancer**: Direct API Gateway integration (saves ~$16/month)
- **Simplified networking**: VPC Link and ECS instances both use public subnets
- **Single AZ**: Reduces data transfer costs
- **CloudWatch logs**: 7-day retention to minimize storage
- **Container Insights**: Disabled to avoid additional charges
- **AutoScaling**: Min 1, Max 2 instances for development workloads

**Total monthly cost**: ~$0-2 (if staying within free tier limits)

## Troubleshooting

### Common Issues

1. **Stack creation fails**:
   ```bash
   # Check stack events
   aws cloudformation describe-stack-events --stack-name venture-connect-ecs-api-dev
   ```

2. **ECS service won't start**:
   ```bash
   # Check ECS service events
   aws ecs describe-services --cluster venture-connect-development-cluster --services venture-connect-development-api-service
   ```

3. **API Gateway returns 500**:
   - Check if ECS service is healthy
   - Verify VPC Link configuration
   - Check security group rules

4. **Container won't pull**:
   - Verify ECR permissions
   - Check task execution role
   - **Ensure ECS instances are in public subnets with internet gateway route**
   - Verify security groups allow outbound HTTPS (port 443) for ECR

### Monitoring

- **ECS Console**: Monitor service health and task status
- **CloudWatch Logs**: Application logs at `/ecs/venture-connect-development`
- **API Gateway Console**: Monitor request metrics and errors

## Scaling for Production

When ready to scale from this development setup:

### Infrastructure Scaling
- **Multiple AZs**: Deploy across 2-3 availability zones for high availability
- **Larger instances**: Upgrade to t3.small, t3.medium, or c5.large based on load
- **Auto-scaling**: Configure CPU/memory-based scaling policies
- **Application Load Balancer**: Add ALB for better health checks and SSL termination

### Database & Storage
- **RDS**: Move from external database to managed RDS PostgreSQL
- **ElastiCache**: Add Redis cluster for session storage and caching
- **S3**: Implement lifecycle policies for file storage optimization

### Monitoring & Security
- **Container Insights**: Enable for detailed ECS monitoring
- **CloudWatch Alarms**: Set up alerts for CPU, memory, and application metrics
- **WAF**: Add Web Application Firewall to API Gateway
- **Secrets Rotation**: Implement automatic secrets rotation

## Security Notes

### Network Security
- **ECS instances**: In public subnets for internet access, but only accept inbound traffic on port 8000 from VPC Link
- **VPC Link**: In private subnets, isolating API Gateway integration from direct internet access
- **SSH access**: Limited to private IP ranges (10.0.0.0/8) for troubleshooting
- **Security Groups**: Strictly control traffic between API Gateway, VPC Link, and ECS

### IAM Security
- **Task Execution Role**: Minimal permissions for ECS operations (ECR, CloudWatch)
- **Task Role**: Application-specific permissions (S3, SES, Secrets Manager)
- **Instance Role**: Only ECS cluster join permissions
- **Least Privilege**: All roles follow minimal access principle

### Application Security
- **Container isolation**: Each task runs in isolated containers
- **Secrets management**: Database credentials stored in AWS Secrets Manager
- **CORS**: Enabled for development (restrict origins for production)

## Next Steps

1. Set up monitoring and alerting
2. Configure custom domain name for API Gateway
3. Add authentication/authorization
4. Set up CI/CD pipeline for automated deployments
5. Add RDS database to the stack for persistence 