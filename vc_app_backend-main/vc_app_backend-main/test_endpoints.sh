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
