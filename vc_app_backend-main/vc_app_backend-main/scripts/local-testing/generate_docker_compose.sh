#!/bin/bash

# Exit on error
set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Generating docker-compose.yml...${NC}"

# Check if setup.sql exists (created by check_db_schema.sh)
if [ ! -f "setup.sql" ]; then
    echo -e "${RED}Error: setup.sql not found. Please run check_db_schema.sh first.${NC}"
    exit 1
else
    echo -e "${GREEN}Found setup.sql file created by check_db_schema.sh${NC}"
fi

# Check which lambda images are available
lambda_images=$(docker images --format "{{.Repository}}" | grep "^vc-lambda-")

# Get AWS credentials and port configurations
# First check if .env file exists in current directory
if [[ -f ".env" ]]; then
    echo -e "${GREEN}Using AWS credentials and port configurations from .env file${NC}"
    source .env
# Then check if AWS credentials file exists
elif [[ -f "$HOME/.aws/credentials" ]]; then
    echo -e "${GREEN}Using AWS credentials from AWS credentials file${NC}"
    AWS_ACCESS_KEY_ID=$(grep -A2 "\[default\]" "$HOME/.aws/credentials" | grep "aws_access_key_id" | cut -d= -f2 | tr -d '[:space:]')
    AWS_SECRET_ACCESS_KEY=$(grep -A2 "\[default\]" "$HOME/.aws/credentials" | grep "aws_secret_access_key" | cut -d= -f2 | tr -d '[:space:]')
    AWS_REGION=$(grep "region" "$HOME/.aws/config" | head -1 | cut -d= -f2 | tr -d '[:space:]')
fi

# Set defaults if not found
AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID:-"dummy-access-key"}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY:-"dummy-secret-key"}
AWS_REGION=${AWS_REGION:-"us-east-1"}
BASE_PORT=${BASE_PORT:-9000}

# Create a temporary file to store lambda names and their order
temp_file=$(mktemp)

# Process each lambda image
for image in $lambda_images; do
    lambda_name=${image#vc-lambda-}
    env_var_name="LAMBDA_$(echo $lambda_name | tr '[:lower:]' '[:upper:]' | tr '-' '_')_ORDER"
    order=${!env_var_name:-999}  # Default to 999 if no order specified
    echo "$order $lambda_name" >> "$temp_file"
done

# Sort the lambdas based on their order and extract just the names
ordered_lambdas=$(sort -n "$temp_file" | cut -d' ' -f2-)
rm "$temp_file"

# Start with the base docker-compose template
cat > docker-compose.yml << EOF
networks:
  lambda-network:
    driver: bridge

services:
  postgres:
    image: postgres:17
    container_name: vc-postgres
    environment:
      POSTGRES_USER: vcgress_test
      POSTGRES_PASSWORD: password
      POSTGRES_DB: postgres
    ports:
      - "5432:5432"
    volumes:
      - ./setup.sql:/docker-entrypoint-initdb.d/01-init.sql
    networks:
      - lambda-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U vcgress_test -d venture_connect"]
      interval: 5s
      timeout: 5s
      retries: 5
EOF

# Add each lambda service to the docker-compose file in the specified order
port=$((BASE_PORT + 1))
for lambda_name in $ordered_lambdas; do
    image="vc-lambda-$lambda_name"
    echo -e "${GREEN}Adding service for $lambda_name using port $port${NC}"
    
    cat >> docker-compose.yml << EOF

  # $lambda_name lambda
  $image:
    image: $image:latest
    environment:
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: vcgress_test
      DB_PASSWORD: password
      DB_NAME: venture_connect
      BUCKET_NAME: venture-capital-development
      AWS_LAMBDA_FUNCTION_TIMEOUT: 30
      AWS_LAMBDA_FUNCTION_MEMORY_SIZE: 256
      DISABLE_FRONTEGG: true
      AWS_REGION: ${AWS_REGION}
      # AWS credentials (from environment or credentials file)
      AWS_ACCESS_KEY_ID: ${AWS_ACCESS_KEY_ID}
      AWS_SECRET_ACCESS_KEY: ${AWS_SECRET_ACCESS_KEY}
    networks:
      - lambda-network
    depends_on:
      postgres:
        condition: service_healthy
    ports:
      - "$port:8080"
EOF
    
    port=$((port + 1))
done

echo -e "${GREEN}Docker Compose file generated successfully!${NC}"
echo -e "${YELLOW}To start the services:${NC}"
echo -e "1. Run 'docker-compose down -v' to clean up any existing containers and volumes"
echo -e "2. Run 'docker-compose up' to start all services with the new configuration" 