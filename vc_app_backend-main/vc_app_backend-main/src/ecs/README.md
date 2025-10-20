# ECS Services

This directory contains multiple ECS-based microservices for the Venture Connect application.

## Structure

Each subdirectory represents a separate ECS service with its own:
- FastAPI application code
- Docker configuration
- Environment setup
- Database initialization scripts
- Documentation

## Current Services

### orgs-and-users/
Handles organization and user management functionality including:
- User authentication and authorization
- Organization setup and management
- User invitations and account management

## Adding New Services

To add a new ECS service:

1. Create a new directory under `src/ecs/`
2. Include the following files in your service directory:
   - `app/` - FastAPI application code
   - `Dockerfile` - Production container configuration
   - `Dockerfile.local` - Local development container
   - `docker-compose.yml` - Local development orchestration
   - `requirements.txt` - Python dependencies (in app/)
   - `env.example` - Environment variables template
   - `init.sql` - Database initialization (if needed)
   - `setup_local_dev.sh` - Local development setup script
   - `README.md` - Service-specific documentation

## Development

Each service can be developed and deployed independently. Refer to the individual service README files for specific setup and deployment instructions. 