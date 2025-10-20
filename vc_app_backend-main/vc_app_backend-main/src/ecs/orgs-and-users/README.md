# Venture Connect Organizations API

This FastAPI-based backend consolidates the organization and user management functionality from the AWS Lambda functions into a single, containerized HTTP API service that can be deployed on ECS.

## Overview

This service replaces the following Lambda functions:
- `setup-organization` - Creates organizations with deal flow stages, admin users, and S3 directories
- `create-admin-account` - Creates Supabase admin accounts with metadata
- `setup-organization-proxy` - Orchestrates complete organization signup workflow
- `rollback-organization` - Handles organization creation rollbacks (functionality included in error handling)
- `create-user-and-invite` - Creates users and sends invitation emails
- `complete-user-invite` - Processes user activation from invite links

**Important**: This ECS service leverages the shared `src/common/` package that contains reusable models, services, and utilities used by both Lambda functions and this ECS service. During the build process, GitHub Actions copies the common modules into the Docker build context, eliminating the need for a separate base image.

## API Endpoints

### Organization Management

#### POST `/api/v1/organizations/setup`
Creates a new organization with default deal flow stages, admin user, and S3 directory structure.

**Request Body:**
```json
{
  "name": "Acme Corporation",
  "entityType": "corporation", 
  "localPart": "acme-corp",
  "firstName": "John",
  "lastName": "Doe",
  "username": "john.doe",
  "email": "john@acme.com"
}
```

#### POST `/api/v1/organizations/create-admin-account`
Creates a Supabase admin account with metadata.

**Request Body:**
```json
{
  "email": "john@acme.com",
  "password": "secure_password",
  "firstName": "John",
  "lastName": "Doe", 
  "companyName": "Acme Corporation",
  "phoneNumber": "+1234567890",
  "organizationId": "uuid-here",
  "adminUserId": "uuid-here",
  "metadata": {}
}
```

#### POST `/api/v1/organizations/signup`
Complete organization signup process - creates organization, admin account, and Supabase account in one workflow.

**Request Body:**
```json
{
  "email": "john@acme.com",
  "password": "secure_password",
  "firstName": "John",
  "lastName": "Doe",
  "companyName": "Acme Corporation",
  "phoneNumber": "+1234567890",
  "entityType": "corporation",
  "localPart": "acme-corp",
  "username": "john.doe"
}
```

### User Management

#### POST `/api/v1/users/invite`
Creates a new user and sends an invitation email.

**Request Body:**
```json
{
  "organization_id": "uuid-here",
  "first_name": "Jane",
  "last_name": "Smith",
  "username": "jane.smith",
  "email": "jane@acme.com",
  "user_type": "Member",
  "redirect_url": "https://app.venture-connect.com/complete-registration"
}
```

#### GET `/api/v1/users/activate?token={token}`
Processes user activation from invite link. Users click this link in their email to activate their account.

### Health Check

#### GET `/health`
Health check endpoint for load balancers and monitoring.

## Architecture

### Components

- **FastAPI Application** - HTTP API server with automatic OpenAPI documentation
- **Common Package** - Shared `vc` package providing models, services, and utilities copied from `src/common/` directory during build
- **PostgreSQL Database** - Stores organization, user, and configuration data
- **Redis Cache** - Used for username uniqueness checks and invite token storage
- **AWS S3** - Organization file storage with directory structure creation
- **AWS SES** - Email delivery for user invitations
- **AWS Secrets Manager** - Secure storage of database credentials and API keys
- **Supabase** - Authentication provider for admin accounts

### Shared Common Package

The `src/common/` directory contains shared code used by both Lambda functions and this ECS service:
- `vc.models` - SQLAlchemy database models (`Organization`, `User`, `UserContact`, `DealFlowStage`)
- `vc.dataservices` - Database connectors and cache services
- `vc.storage` - S3 storage interfaces and implementations  
- `vc.utils` - Secrets management and other utilities

During the build process, these modules are copied into the Docker image as the `vc` package, allowing the ECS service to import and use the same code as the Lambda functions.

## Local Development

### Prerequisites

- Docker and Docker Compose
- AWS CLI configured (for S3 and SES functionality)

### Setup

1. **Clone and navigate to the ECS directory:**
   ```bash
   cd src/ecs/
   ```

2. **Create environment file:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start the development environment:**
   ```bash
   docker-compose up --build
   ```
   
   Note: The local development setup uses `Dockerfile.local` which mounts the `src/common/` directory directly, allowing for live code changes. For production-like builds, use the `./build-with-common.sh` script.

4. **Access the API:**
   - API Server: http://localhost:8000
   - API Documentation: http://localhost:8000/docs
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

### Environment Variables

Create a `.env` file with the following variables:

```bash
# Database
DB_SECRET_NAME=your-db-secret-name
DB_HOST=postgres
DB_USER=venture_connect
DB_PASSWORD=development_password
DB_NAME=venture_connect
DB_PORT=5432

# AWS
AWS_REGION=us-east-1
BUCKET_NAME=your-s3-bucket-name

# Supabase
SUPABASE_SECRET_NAME=your-supabase-secret-name

# Cache
CACHE_ENDPOINT=redis
CACHE_PORT=6379
CACHE_PASSWORD=
CACHE_SSL=false

# Email
EMAIL_SENDER=no-reply@venture-connect.com
API_GATEWAY_URL=http://localhost:8000
DEFAULT_REDIRECT_URL=http://localhost:3000

# App
ENVIRONMENT=development
DEBUG=true
```

## Production Deployment

### ECS Deployment

The deployment process is automated via GitHub Actions which:

1. **Prepares build context** by copying common modules from `src/common/` into the ECS build directory
2. **Builds the ECS organizations image** with the common modules included
3. **Pushes images to ECR** with proper tagging  
4. **Updates ECS service** (when ECS cluster is configured)

See `.github-actions-example.yml` for a complete example workflow that demonstrates this build process.

### Local Building

For local testing, use the provided build script that mimics the GitHub Actions workflow:

```bash
# Build with common modules (creates temporary build context)
./build-with-common.sh

# Or with custom tag
./build-with-common.sh v1.0.0
```

### Manual deployment steps:

1. **Build and push ECS image:**
   ```bash
   cd src/ecs/orgs-and-users/
   
   # Use the build script for consistency
   ./build-with-common.sh production
   
   # Tag and push to ECR
   docker tag venture-connect-orgs-users:production your-ecr-repo:latest
   docker push your-ecr-repo:latest
   ```

3. **Create ECS Task Definition** with environment variables for production
4. **Deploy ECS Service** with load balancer and health checks
5. **Configure Route 53** or CloudFront for domain routing

### Required AWS Resources

- **RDS PostgreSQL** instance with VPC access
- **ElastiCache Redis** cluster  
- **S3 bucket** for organization file storage
- **SES** configured for email sending
- **Secrets Manager** entries for database credentials and Supabase keys
- **ECS Cluster** with appropriate IAM roles
- **Application Load Balancer** with health check configuration

### Security Considerations

- Use AWS Secrets Manager for all sensitive configuration
- Configure VPC security groups to restrict database and cache access
- Enable ECS task-level IAM roles for AWS service access
- Use HTTPS/TLS for all external communications
- Implement API rate limiting and authentication as needed

## Migration from Lambda Functions

This service provides equivalent functionality to the Lambda functions while maintaining a **shared codebase architecture**:

### Benefits

1. **Shared Code Base** - Common package used by both Lambda functions and ECS service
2. **Simplified Architecture** - Single ECS service for organization/user operations  
3. **Better Observability** - Unified logging and monitoring for HTTP operations
4. **Cost Efficiency** - Potentially lower costs for sustained traffic patterns
5. **Development Experience** - Easier local development and testing
6. **Scalability** - ECS auto-scaling based on CPU/memory metrics

### Hybrid Approach

- **Lambda functions remain** for other operations (deal cards, files, emails, etc.)
- **ECS service handles** organization and user management operations
- **Common package shared** between both architectures via build-time copying
- **Consistent data models** and business logic across services

### API Compatibility

The API endpoints maintain compatibility with existing Step Functions and frontend integrations by preserving the same request/response schemas used by the Lambda functions.

## Testing

### Running Tests

```bash
# Install test dependencies
pip install -r app/requirements.txt pytest

# Run tests
pytest tests/
```

### API Testing

Use the built-in FastAPI documentation at `/docs` for interactive API testing, or use tools like:
- Postman collections
- curl commands
- HTTP client libraries

## Monitoring and Logging

- **Health Checks** - `/health` endpoint for load balancer monitoring
- **Structured Logging** - JSON formatted logs for easy parsing
- **Metrics** - FastAPI metrics available via Prometheus endpoints (can be added)
- **Distributed Tracing** - Compatible with AWS X-Ray (can be configured)

## Support

For questions or issues:
1. Check the API documentation at `/docs`
2. Review the logs for error messages
3. Verify environment configuration
4. Test database and cache connectivity
