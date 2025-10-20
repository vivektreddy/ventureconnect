#!/bin/bash

# Exit on error (but with better error reporting)
# set -e  # Commented out to allow better error handling

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Error handling function
error_exit() {
    echo -e "${RED}❌ ERROR: $1${NC}" >&2
    echo -e "${RED}Script failed at line $2${NC}" >&2
    exit 1
}

# Success function
success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Warning function
warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Info function
info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check prerequisites
check_prerequisites() {
    echo -e "${BLUE}🔍 Checking prerequisites...${NC}"
    
    # Check if docker is running
    echo -e "${BLUE}Checking if docker is running...${NC}"
    if ! docker info >/dev/null 2>&1; then
        error_exit "Docker is not running or not accessible" $LINENO
    fi
    
    # Check if docker compose is available
    echo -e "${BLUE}Checking if docker compose is available...${NC}"
    if ! command -v docker compose >/dev/null 2>&1; then
        error_exit "Docker Compose is not installed or not in PATH" $LINENO
    fi
    
    # Check if postgres container is running
    echo -e "${BLUE}Checking if postgres container is running...${NC}"
    if ! docker ps --format "{{.Names}}" | grep -q postgres; then
        error_exit "PostgreSQL container is not running. Please start your Docker Compose environment first." $LINENO
    fi
    

    
    echo -e "${BLUE}All prerequisites met${NC}"
    success "All prerequisites met"
}

echo -e "${BLUE}🚀 Setting up Complete Test Environment${NC}"
echo "================================================"

# Check prerequisites first
check_prerequisites

# Step 1: Wait for containers to be ready
echo -e "${YELLOW}Step 1: Waiting for containers to be ready...${NC}"
sleep 15

# Step 2: Create test data in database
echo -e "${YELLOW}Step 2: Creating test data in database...${NC}"

# Test database connection first
if ! docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "SELECT 1;" >/dev/null 2>&1; then
    error_exit "Cannot connect to database. Check if postgres container is running and database is accessible." $LINENO
fi

# Create organization
echo -e "${GREEN}Creating test organization...${NC}"
ORG_RESULT=$(docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "INSERT INTO organization (org_name, entity_type, local_part) VALUES ('Test Organization', 'LLC', 'test-org') RETURNING id, org_name;" 2>&1 | grep -E '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' | head -1)

if [ -z "$ORG_RESULT" ]; then
    echo -e "${YELLOW}Organization already exists, getting existing ID...${NC}"
    ORG_RESULT=$(docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "SELECT id, org_name FROM organization WHERE org_name = 'Test Organization' LIMIT 1;" 2>&1 | grep -E '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' | head -1)
fi

if [ -z "$ORG_RESULT" ]; then
    error_exit "Failed to create or retrieve organization. Database error or table doesn't exist." $LINENO
fi

ORG_ID=$(echo "$ORG_RESULT" | grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' | head -1)
if [ -z "$ORG_ID" ]; then
    error_exit "Failed to extract organization ID from result: $ORG_RESULT" $LINENO
fi
success "Organization ID: $ORG_ID"

# Create test user
echo -e "${GREEN}Creating test user...${NC}"
USER_ID="0198b1b0-e391-7738-8452-068f1693d4ae"

# Check if user contact exists
USER_EXISTS=$(docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "SELECT id FROM users_contact WHERE id = '$USER_ID';" 2>&1 | grep "$USER_ID" || true)

if [ -z "$USER_EXISTS" ]; then
    if docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "INSERT INTO users_contact (id, email, first_name, last_name, user_type) VALUES ('$USER_ID', 'test@example.com', 'Test', 'User', 'admin');" >/dev/null 2>&1; then
        success "Created user contact"
    else
        warning "Failed to create user contact (may already exist)"
    fi
else
    warning "User contact already exists"
fi

# Check if user exists
USER_EXISTS=$(docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "SELECT id FROM users WHERE id = '$USER_ID';" 2>&1 | grep "$USER_ID" || true)

if [ -z "$USER_EXISTS" ]; then
    if docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "INSERT INTO users (id, organization_id, username, is_enabled) VALUES ('$USER_ID', '$ORG_ID', 'testuser', true);" >/dev/null 2>&1; then
        success "Created user"
    else
        error_exit "Failed to create user in database" $LINENO
    fi
else
    warning "User already exists, updating organization..."
    if ! docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "UPDATE users SET organization_id = '$ORG_ID' WHERE id = '$USER_ID';" >/dev/null 2>&1; then
        warning "Failed to update user organization"
    fi
fi

# Step 3: Create sample deal flow stages
echo -e "${YELLOW}Step 3: Creating sample deal flow stages...${NC}"

STAGES=("Initial Contact" "Qualified Lead" "Due Diligence" "Term Sheet" "Closed")
for i in "${!STAGES[@]}"; do
    STAGE_NAME="${STAGES[$i]}"
    DISPLAY_ORDER=$((i + 1))
    
    # Check if stage already exists
    STAGE_EXISTS=$(docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "SELECT id FROM deal_flow_stage WHERE stage_name = '$STAGE_NAME' AND organization_id = '$ORG_ID';" 2>&1 | grep -E '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' || true)
    
    if [ -z "$STAGE_EXISTS" ]; then
        if docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "INSERT INTO deal_flow_stage (organization_id, stage_name, display_order) VALUES ('$ORG_ID', '$STAGE_NAME', $DISPLAY_ORDER);" >/dev/null 2>&1; then
            success "Created stage: $STAGE_NAME"
        else
            warning "Failed to create stage: $STAGE_NAME"
        fi
    else
        warning "Stage already exists: $STAGE_NAME"
    fi
done

# Step 4: Create sample deal card fieldsets
echo -e "${YELLOW}Step 4: Creating sample deal card fieldsets...${NC}"

FIELDSETS=(
    "Company Size:Number of employees:dropdown"
    "Revenue:Annual revenue range:dropdown"
    "Funding Stage:Current funding stage:dropdown"
    "Industry:Company industry:text"
    "Location:Company location:text"
)

for fieldset in "${FIELDSETS[@]}"; do
    IFS=':' read -r FIELD_NAME FIELD_DESC DATA_TYPE <<< "$fieldset"
    
    # Check if fieldset already exists
    FIELDSET_EXISTS=$(docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "SELECT id FROM deal_card_fieldset WHERE field_name = '$FIELD_NAME' AND organization_id = '$ORG_ID';" 2>&1 | grep -E '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' || true)
    
    if [ -z "$FIELDSET_EXISTS" ]; then
        if docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "INSERT INTO deal_card_fieldset (organization_id, field_name, field_description, data_type) VALUES ('$ORG_ID', '$FIELD_NAME', '$FIELD_DESC', '$DATA_TYPE');" >/dev/null 2>&1; then
            success "Created fieldset: $FIELD_NAME"
        else
            warning "Failed to create fieldset: $FIELD_NAME"
        fi
    else
        warning "Fieldset already exists: $FIELD_NAME"
    fi
done

# Step 5: Create sample deal cards
echo -e "${YELLOW}Step 5: Creating sample deal cards...${NC}"

# Get first deal flow stage ID
FIRST_STAGE_ID=$(docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "SELECT id FROM deal_flow_stage WHERE organization_id = '$ORG_ID' ORDER BY display_order LIMIT 1;" 2>&1 | grep -E '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' | head -1)

if [ -z "$FIRST_STAGE_ID" ]; then
    warning "No deal flow stages found, skipping deal card creation"
else
    DEAL_CARDS=(
        "TechStart Inc:AI-powered SaaS platform:Revolutionary AI solution:Technology:San Francisco:https://techstart.ai:seed:SaaS:100+ beta users:Schedule demo"
        "GreenEnergy Corp:Renewable energy solutions:Sustainable energy innovation:Energy:Austin:https://greenenergy.com:series A:B2B:5 pilot customers:Technical review"
        "HealthTech Solutions:Digital health platform:Modernizing healthcare delivery:Healthcare:Boston:https://healthtech.io:pre-seed:B2B2C:50+ healthcare providers:Product demo"
    )

    for deal_card in "${DEAL_CARDS[@]}"; do
        IFS=':' read -r TITLE DESCRIPTION ONE_LINER INDUSTRY LOCATION WEBSITE FUNDING_STAGE BUSINESS_MODEL TRACTION NEXT_STEPS <<< "$deal_card"
        
        # Check if deal card already exists
        DEAL_EXISTS=$(docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "SELECT id FROM deal_card WHERE title = '$TITLE' AND organization_id = '$ORG_ID';" 2>&1 | grep -E '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' || true)
        
        if [ -z "$DEAL_EXISTS" ]; then
            if docker exec vc-postgres psql -U vcgress_test -d venture_connect -c "INSERT INTO deal_card (organization_id, title, description, one_liner, industry, location, website, funding_stage, business_model, traction_highlights, next_steps, deal_flow_stage_id) VALUES ('$ORG_ID', '$TITLE', '$DESCRIPTION', '$ONE_LINER', '$INDUSTRY', '$LOCATION', '$WEBSITE', '$FUNDING_STAGE', '$BUSINESS_MODEL', '$TRACTION', '$NEXT_STEPS', '$FIRST_STAGE_ID');" >/dev/null 2>&1; then
                success "Created deal card: $TITLE"
            else
                warning "Failed to create deal card: $TITLE"
            fi
        else
            warning "Deal card already exists: $TITLE"
        fi
    done
fi

# Step 6: Generate configuration file
echo -e "${YELLOW}Step 6: Generating configuration file...${NC}"

cat > test_config.json << EOF
{
  "test_environment": {
    "organization": {
      "id": "$ORG_ID",
      "name": "Test Organization",
      "entity_type": "LLC",
      "local_part": "test-org"
    },
    "user": {
      "id": "$USER_ID",
      "email": "test@example.com",
      "username": "testuser",
      "first_name": "Test",
      "last_name": "User"
    },
    "endpoints": {
      "deal_flow_stages_create": "http://localhost:9004/2015-03-31/functions/function/invocations",
      "deal_flow_stages_get": "http://localhost:9006/2015-03-31/functions/function/invocations",
      "deal_cards_create": "http://localhost:9001/2015-03-31/functions/function/invocations",
      "deal_cards_get": "http://localhost:9003/2015-03-31/functions/function/invocations",
      "fieldsets_create": "http://localhost:9010/2015-03-31/functions/function/invocations",
      "fieldsets_get": "http://localhost:9012/2015-03-31/functions/function/invocations"
    },
    "headers": {
      "Content-Type": "application/json",
      "x-user-id": "$USER_ID",
      "x-organization-id": "$ORG_ID"
    }
  }
}
EOF

success "Configuration saved to test_config.json"

# Step 7: Generate Postman collection
echo -e "${YELLOW}Step 7: Generating Postman collection...${NC}"

cat > postman_collection.json << EOF
{
  "info": {
    "name": "VC App Backend - Local Testing",
    "description": "Collection for testing local lambda functions",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost",
      "type": "string"
    },
    {
      "key": "user_id",
      "value": "$USER_ID",
      "type": "string"
    },
    {
      "key": "organization_id",
      "value": "$ORG_ID",
      "type": "string"
    }
  ],
  "item": [
    {
      "name": "Deal Flow Stages",
      "item": [
        {
          "name": "Get Deal Flow Stages",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              },
              {
                "key": "x-user-id",
                "value": "{{user_id}}"
              },
              {
                "key": "x-organization-id",
                "value": "{{organization_id}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}:9006/2015-03-31/functions/function/invocations",
              "host": ["{{base_url}}"],
              "port": "9006",
              "path": ["2015-03-31", "functions", "function", "invocations"]
            },
            "body": {
              "mode": "raw",
              "raw": "{\n  \"resource\": \"/deal-flow-stages\",\n  \"httpMethod\": \"GET\",\n  \"queryStringParameters\": null,\n  \"body\": null\n}"
            }
          }
        }
      ]
    },
    {
      "name": "Deal Cards",
      "item": [
        {
          "name": "Get Deal Cards",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              },
              {
                "key": "x-user-id",
                "value": "{{user_id}}"
              },
              {
                "key": "x-organization-id",
                "value": "{{organization_id}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}:9003/2015-03-31/functions/function/invocations",
              "host": ["{{base_url}}"],
              "port": "9003",
              "path": ["2015-03-31", "functions", "function", "invocations"]
            },
            "body": {
              "mode": "raw",
              "raw": "{\n  \"resource\": \"/deal-cards\",\n  \"httpMethod\": \"GET\",\n  \"queryStringParameters\": null,\n  \"body\": null\n}"
            }
          }
        }
      ]
    }
  ]
}
EOF

success "Postman collection saved to postman_collection.json"

# Step 8: Generate test script
echo -e "${YELLOW}Step 8: Generating test script...${NC}"

cat > test_endpoints.sh << 'EOF'
#!/bin/bash

# Test script for VC App Backend endpoints
# Usage: ./test_endpoints.sh

set -e

# Load configuration
if [ -f "test_config.json" ]; then
    USER_ID=$(grep -o '"x-user-id": "[^"]*"' test_config.json | cut -d'"' -f4)
    ORG_ID=$(grep -o '"x-organization-id": "[^"]*"' test_config.json | cut -d'"' -f4)
else
    echo "Error: test_config.json not found. Run setup_test_environment.sh first."
    exit 1
fi

echo "🧪 Testing endpoints with:"
echo "   User ID: $USER_ID"
echo "   Organization ID: $ORG_ID"
echo ""

# Test 1: Get Deal Flow Stages
echo "📋 Testing: Get Deal Flow Stages"
curl -s -X POST "http://localhost:9006/2015-03-31/functions/function/invocations" \
  -H "Content-Type: application/json" \
  -H "x-user-id: $USER_ID" \
  -H "x-organization-id: $ORG_ID" \
  -d '{"resource": "/deal-flow-stages", "httpMethod": "GET", "queryStringParameters": null, "body": null}' | jq '.body' | jq -r 'fromjson | .data | length' | xargs -I {} echo "   ✅ Found {} deal flow stages"

# Test 2: Get Deal Cards
echo "📊 Testing: Get Deal Cards"
curl -s -X POST "http://localhost:9003/2015-03-31/functions/function/invocations" \
  -H "Content-Type: application/json" \
  -H "x-user-id: $USER_ID" \
  -H "x-organization-id: $ORG_ID" \
  -d '{"resource": "/deal-cards", "httpMethod": "GET", "queryStringParameters": null, "body": null}' | jq '.body' | jq -r 'fromjson | .data | length' | xargs -I {} echo "   ✅ Found {} deal cards"

# Test 3: Get Deal Card Fieldsets
echo "🏷️  Testing: Get Deal Card Fieldsets"
curl -s -X POST "http://localhost:9012/2015-03-31/functions/function/invocations" \
  -H "Content-Type: application/json" \
  -H "x-user-id: $USER_ID" \
  -H "x-organization-id: $ORG_ID" \
  -d '{"resource": "/deal-card-fieldsets", "httpMethod": "GET", "queryStringParameters": null, "body": null}' | jq '.body' | jq -r 'fromjson | .data | length' | xargs -I {} echo "   ✅ Found {} deal card fieldsets"

echo ""
echo "🎉 All tests completed!"
EOF

chmod +x test_endpoints.sh
success "Test script saved to test_endpoints.sh"

echo ""
echo -e "${GREEN}🎉 Test Environment Setup Complete!${NC}"
echo "================================================"
echo ""
echo -e "${BLUE}📁 Generated Files:${NC}"
echo "   • test_config.json - Configuration with IDs"
echo "   • postman_collection.json - Postman collection"
echo "   • test_endpoints.sh - Test script"
echo ""
echo -e "${BLUE}🚀 Next Steps:${NC}"
echo "   1. Import postman_collection.json into Postman"
echo "   2. Run ./test_endpoints.sh to verify everything works"
echo "   3. Use the IDs from test_config.json in your tests"
echo ""
echo -e "${BLUE}🐶 If you want to use Bruno instead of Postman:${NC}"
echo "   1. Use the vc_local_bruno directory to create a new collection in Bruno"
echo "   2. Update the x-organization-id in the collection vars to $ORG_ID"
echo "   3. Start testing!"
echo ""
echo -e "${BLUE}💡 For New Deployments:${NC}"
echo "   • Run this script after starting the local environment"
echo "   • It will automatically create fresh test data"
echo "   • All IDs will be regenerated and saved to test_config.json"
echo ""
echo -e "${YELLOW}⚠️  Note: User and organization IDs will change each time you recreate the database${NC}"
echo "   This script automatically handles that and updates all the config files!" 