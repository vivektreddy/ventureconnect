# Local Development Environment for Venture Connect Backend

This repository contains scripts and configuration for setting up a local development environment for the Venture Connect backend services, which mimics the AWS Lambda and API Gateway environment.

## Overview

Quick: run_local_environment.sh → move to base folder → setup_test_environment.sh → open vc_local_bruno in Bruno, update env vars, and test.

The local development environment consists of:

1. A PostgreSQL database container that runs the schema from `../../dbs/initial.sql`
2. Multiple Lambda containers, one for each Lambda function in the `../../lambdas/` directory
3. A common network for communication between containers

## Prerequisites

- Docker and Docker Compose installed on your machine
- Git repository cloned locally

## Quick Start

Run the master script to set up the entire environment:

```bash
cd scripts/local-testing
chmod +x run_local_environment.sh
./run_local_environment.sh
```

This script:
1. Sets up the database schema (creates `../../dbs/initial.sql` if it doesn't exist)
2. Builds the common image from `../../lambdas/common`
3. Builds images for each Lambda function in the `../../lambdas/` directory
4. Generates a Docker Compose file based on the built images
5. Starts the Docker Compose environment

## AWS Credentials

By default, the environment uses dummy AWS credentials for local testing. To use your own AWS credentials:

### Option 1: Create a .env file

1. Copy the template file:
   ```bash
   cp .env.template .env
   ```

2. Edit the `.env` file with your AWS credentials:
   ```
   AWS_ACCESS_KEY_ID=your-access-key-id
   AWS_SECRET_ACCESS_KEY=your-secret-access-key
   AWS_REGION=your-region
   ```

### Option 2: Use your existing AWS credentials

If you have the AWS CLI installed and configured, the environment will automatically use credentials from:
- `~/.aws/credentials` - For access key and secret
- `~/.aws/config` - For region information

### Option 3: Set environment variables

You can also set environment variables before running the scripts:

```bash
export AWS_ACCESS_KEY_ID=your-access-key-id
export AWS_SECRET_ACCESS_KEY=your-secret-access-key
export AWS_REGION=your-region
./run_local_environment.sh
```

## Manual Setup

If you prefer to run each step manually:

### 1. Set up Database Schema

```bash
chmod +x setup_db_schema.sh
./setup_db_schema.sh
```

This script:
- Creates the `dbs` directory if it doesn't exist
- Creates a basic `initial.sql` schema file if it doesn't exist
- If you already have a schema file, it will use that instead

### 2. Build Lambda Images

```bash
chmod +x build_lambdas.sh
./build_lambdas.sh
```

This script:
- Builds a common image from `lambdas/common`
- For each subdirectory in `lambdas/` (except `common`), builds a Docker image
- Uses existing Dockerfiles if available, or creates temporary ones based on the common image

### 3. Generate Docker Compose File

```bash
chmod +x generate_docker_compose.sh
./generate_docker_compose.sh
```

This script:
- Scans for built Lambda images
- Generates a `docker-compose.yml` file with all services configured
- Uses AWS credentials from `.env` file or AWS credential files if available

### 4. Start the Environment

```bash
docker-compose up -d
```

## Customizing the Database Schema

The database schema is loaded from `../../dbs/initial.sql` when the PostgreSQL container starts. To customize the schema:

1. Edit the `../../dbs/initial.sql` file with your desired schema
2. If you've already started the environment, restart it:
   ```bash
   docker-compose down -v  # -v removes the volume to ensure schema is reloaded
   docker-compose up -d
   ```

## Development Workflow

1. Make changes to your Lambda function code in the appropriate directory under `../../lambdas/`
2. Rebuild the specific Lambda image:
   ```bash
   docker build -t vc-lambda-[function-name]:latest ../../lambdas/[function-name]
   ```
3. Restart the service:
   ```bash
   docker-compose restart vc-lambda-[function-name]
   ```

Alternatively, you can run `./build_lambdas.sh` again to rebuild all Lambda images, followed by `docker-compose up -d` to update all containers.

## Testing Lambda Functions

You can test your Lambda functions by sending HTTP requests directly to the Lambda container:

```bash
# Example: Invoke a Lambda function directly
curl -X POST "http://localhost:[port]/2015-03-31/functions/function/invocations" \
  -H "Content-Type: application/json" \
  -d '{
    "resource": "/path",
    "httpMethod": "GET",
    "queryStringParameters": null,
    "body": null
  }'
```

## Database Access

Connect to the PostgreSQL database using:

- Host: localhost
- Port: 5432
- Username: vcgress_test
- Password: password
- Database: venture_connect

```bash
# Connect using psql
psql -h localhost -p 5432 -U vcgress_test -d venture_connect
```

## Stopping the Environment

```bash
docker-compose down
```

To completely reset the environment including the database volume:

```bash
docker-compose down -v
```

## Troubleshooting

- If you encounter network issues, ensure there are no port conflicts on your machine
- Check container logs with `docker-compose logs [service-name]`
- For database initialization issues, verify the SQL script at `dbs/initial.sql`
- If the database fails to start, check if the initialization SQL is valid
- For AWS credential issues, verify that the credentials are properly configured in one of the methods described above