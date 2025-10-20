#!/bin/bash

# Exit on error
set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Setting up database schema...${NC}"

# Check if dbs directory exists
if [ ! -d "../../dbs" ]; then
    echo -e "${RED}Error: dbs directory not found. Please create it in the project root.${NC}"
    exit 1
fi

# Check if changelog directory exists
if [ ! -d "../../dbs/changelog" ]; then
    echo -e "${RED}Error: changelog directory not found in dbs directory.${NC}"
    exit 1
fi

# Find the latest changelog file (by filename)
LATEST_CHANGELOG=$(find "../../dbs/changelog" -name "*.yaml" -o -name "*.yml" | sort | tail -n 1)

if [ -z "$LATEST_CHANGELOG" ]; then
    echo -e "${RED}Error: No changelog files found in dbs/changelog directory.${NC}"
    exit 1
fi

echo -e "${GREEN}Found latest changelog file: $LATEST_CHANGELOG${NC}"

# Extract SQL file paths from the changelog
SQL_FILES=()
while IFS= read -r line; do
    if [[ "$line" =~ path:[[:space:]]*(.+\.sql) ]]; then
        sql_path="${BASH_REMATCH[1]}"
        # Convert relative path to absolute path from changelog file
        if [[ "$sql_path" == ../sql/* ]]; then
            full_path="../../dbs/sql/${sql_path#../sql/}"
            SQL_FILES+=("$full_path")
        fi
    fi
done < "$LATEST_CHANGELOG"

if [ ${#SQL_FILES[@]} -eq 0 ]; then
    echo -e "${RED}Error: No SQL files found in changelog.${NC}"
    exit 1
fi

echo -e "${GREEN}Found SQL files to apply:${NC}"
for sql_file in "${SQL_FILES[@]}"; do
    if [ -f "$sql_file" ]; then
        echo -e "  - $sql_file"
    else
        echo -e "${RED}Error: SQL file not found: $sql_file${NC}"
        exit 1
    fi
done

# Create setup.sql in the testing directory
SETUP_FILE="setup.sql"
echo -e "${YELLOW}Creating setup.sql file for user and database setup...${NC}"
cat > "${SETUP_FILE}" << EOF
-- Create the user if it doesn't exist
DO \$\$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'vcgress_test') THEN
        CREATE USER vcgress_test WITH PASSWORD 'password';
    END IF;
END
\$\$;

-- Create the database with the correct owner
CREATE DATABASE venture_connect WITH OWNER = vcgress_test;

-- Connect to the venture_connect database and set up permissions
\connect venture_connect;

-- Grant all privileges on all tables in the public schema
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO vcgress_test;

-- Grant all privileges on all sequences in the public schema
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO vcgress_test;

-- Set the search path to include the public schema
ALTER DATABASE venture_connect SET search_path TO public;
EOF

# Append each SQL file to the setup file
echo -e "${YELLOW}Appending schema files from changelog...${NC}"
for sql_file in "${SQL_FILES[@]}"; do
    echo -e "Processing: $sql_file"
    echo "" >> "${SETUP_FILE}"
    echo "-- ============================================" >> "${SETUP_FILE}"
    echo "-- Content from: $sql_file" >> "${SETUP_FILE}"
    echo "-- ============================================" >> "${SETUP_FILE}"
    cat "$sql_file" >> "${SETUP_FILE}"
done

echo -e "${GREEN}Created setup.sql file with user and database creation commands${NC}"
echo -e "${YELLOW}When you run docker-compose, PostgreSQL will automatically:${NC}"
echo -e "1. Create the vcgress_test user with password 'password' (if it doesn't exist)"
echo -e "2. Create the venture_connect database with vcgress_test as owner"
echo -e "3. Grant all necessary permissions"
echo -e "4. Apply the schema from the latest changelog"

# Generate docker-compose.yml
echo -e "${YELLOW}Generating docker-compose.yml...${NC}"
cat > docker-compose.yml << EOF
version: '3.8'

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

echo -e "${GREEN}Generated docker-compose.yml with PostgreSQL configuration${NC}"
echo -e "${YELLOW}To start the database:${NC}"
echo -e "1. Run 'docker-compose down -v' to clean up any existing containers and volumes"
echo -e "2. Run 'docker-compose up' to start the database with the new configuration" 