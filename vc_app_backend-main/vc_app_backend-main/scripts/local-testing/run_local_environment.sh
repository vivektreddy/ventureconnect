#!/bin/bash

# Exit on error
set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Make sure scripts are executable
chmod +x "$(dirname "$0")/build_lambdas.sh"
chmod +x "$(dirname "$0")/generate_docker_compose.sh"
chmod +x "$(dirname "$0")/check_db_schema.sh"

echo -e "${YELLOW}Setting up local development environment...${NC}"

# Step 1: Set up database schema
echo -e "${YELLOW}Step 1: Setting up database schema...${NC}"
"$(dirname "$0")/check_db_schema.sh"

# Step 2: Build lambda images
echo -e "${YELLOW}Step 2: Building lambda images...${NC}"
"$(dirname "$0")/build_lambdas.sh"

# Step 3: Generate docker-compose.yml
echo -e "${YELLOW}Step 3: Generating docker-compose.yml...${NC}"
"$(dirname "$0")/generate_docker_compose.sh"

# Step 4: Start Docker Compose environment
echo -e "${YELLOW}Step 4: Starting Docker Compose environment...${NC}"
docker compose up -d

# Step 5: Check if all services started successfully
echo -e "${YELLOW}Step 5: Checking services...${NC}"
if docker compose ps | grep -q "Exit"; then
    echo -e "${RED}Some services failed to start. Check the logs with 'docker-compose logs'.${NC}"
    exit 1
else
    echo -e "${GREEN}All services started successfully!${NC}"
fi

# Display service information
echo -e "${YELLOW}Local development environment is ready:${NC}"
echo -e "${GREEN}PostgreSQL:${NC} localhost:5432 (User: vcgress_test, Password: password, DB: venture_connect)"

# List all lambda endpoints
echo -e "${GREEN}Lambda endpoints:${NC}"
docker compose ps | grep "vc-lambda-" | while read -r line; do
    service_name=$(echo $line | awk '{print $1}')
    port=$(docker compose port $service_name 8080 | cut -d':' -f2)
    lambda_name=${service_name#vc-lambda-}
    
    echo -e "  - $lambda_name: http://localhost:$port"
done

echo -e "${YELLOW}To stop the environment, run: docker compose down${NC}"
echo -e "${YELLOW}To view logs, run: docker compose logs -f [service_name]${NC}" 