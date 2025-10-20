#!/bin/bash

# Setup script for local development
# This script copies the common package to the expected location for local development

echo "Setting up local development environment..."

# Create vc package directory
mkdir -p /app/vc

# Copy common modules from mounted volume
if [ -d "/app/vc_common" ]; then
    echo "Copying common modules from mounted directory..."
    cp -r /app/vc_common/models /app/vc/
    cp -r /app/vc_common/storage /app/vc/
    cp -r /app/vc_common/dataservices /app/vc/
    cp -r /app/vc_common/utils /app/vc/
    
    # Create __init__.py files
    touch /app/vc/__init__.py
    touch /app/vc/models/__init__.py
    touch /app/vc/storage/__init__.py
    touch /app/vc/dataservices/__init__.py
    touch /app/vc/utils/__init__.py
    
    echo "Common modules copied successfully!"
else
    echo "Warning: Common modules directory not found at /app/vc_common"
fi

echo "Starting FastAPI application..."
exec python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload 