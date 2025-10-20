#!/bin/bash

# Exit on error
set -e

# Configuration
COMMON_IMAGE_NAME="vc-common"
COMMON_BASE_IMAGE_TAG="latest"
LAMBDA_IMAGES_PREFIX="vc-lambda-"
AWS_ACCOUNT_ID="123456789012"  # Replace with your AWS account ID if necessary
REGION="us-east-1"             # Replace with your AWS region if necessary

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Building Lambda Docker images...${NC}"

# Step 1: Build the common image
echo -e "${GREEN}Building common image: ${COMMON_IMAGE_NAME}${NC}"
docker build -t ${COMMON_IMAGE_NAME}:latest ../../src/common 

# Step 2: Walk through the lambdas directory and build each lambda
for lambda_dir in ../../src/lambdas/*/; do
    # Skip the common directory
    if [[ "$lambda_dir" == "../../src/lambdas/common/" ]]; then
        continue
    fi
    
    # Extract lambda name from directory path
    lambda_name=$(basename "$lambda_dir")
    #image_name="${LAMBDA_IMAGES_PREFIX}${lambda_name}"
    
    echo -e "${GREEN}Processing lambda directory: ${lambda_name}${NC}"
    
    # Find all Dockerfiles in the lambda directory and subdirectories
    dockerfiles=$(find "$lambda_dir" -name "Dockerfile" -type f)
    
    # If no Dockerfiles were found, skip this lambda
    if [[ -z "$dockerfiles" ]]; then
        echo -e "${YELLOW}No Dockerfiles found in ${lambda_name}, skipping...${NC}"
        continue
    fi
    
    # For each Dockerfile found
    for dockerfile_path in $dockerfiles; do
        # Get the directory containing the Dockerfile
        dockerfile_dir=$(dirname "$dockerfile_path")
        
        # Get the relative path from lambda directory to the Dockerfile directory
        rel_path="${dockerfile_dir#$lambda_dir}"
        
        # If Dockerfile is at the root of lambda directory, use lambda name
        if [[ -z "$rel_path" ]]; then
            service_name="${lambda_name}"
        else
            # Otherwise use innermost directory name
            service_name=$(basename "$dockerfile_dir")
        fi
        
        # Create image name
        if [[ "$service_name" == "$lambda_name" ]]; then
            # If it's at the root, just use the lambda name
            image_name="${LAMBDA_IMAGES_PREFIX}${lambda_name}"
        else
            # Otherwise include both lambda name and service name
            image_name="${LAMBDA_IMAGES_PREFIX}${lambda_name}-${service_name}"
        fi
        
        echo -e "${GREEN}Found Dockerfile at: ${dockerfile_path}${NC}"
        echo -e "${GREEN}Building image: ${image_name}${NC}"
        
        # Build using the found Dockerfile
        docker build --build-arg COMMON_BASE_IMAGE=${COMMON_IMAGE_NAME}:${COMMON_BASE_IMAGE_TAG} -t ${image_name}:latest -f "$dockerfile_path" "$dockerfile_dir"
        
        echo -e "${GREEN}Successfully built ${image_name}:latest${NC}"
    done
done

echo -e "${GREEN}All lambda images built successfully!${NC}"

# List all built images
echo -e "${YELLOW}Built images:${NC}"
docker images | grep "vc-" 