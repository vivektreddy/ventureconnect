#!/bin/bash

# Local build script that copies common modules before building Docker image
# This mimics the GitHub Actions workflow for local testing

set -e

echo "🏗️  Building ECS image with common modules..."

# Get the directory this script is in
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"

# Create temporary build directory
BUILD_DIR="/tmp/ecs-orgs-users-build"
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

echo "📁 Preparing build context..."

# Copy ECS service files
cp -r "$SCRIPT_DIR"/* "$BUILD_DIR/"

# Copy common modules into the build context as 'vc' package
mkdir -p "$BUILD_DIR/vc"
cp -r "$PROJECT_ROOT/src/common/models" "$BUILD_DIR/vc/"
cp -r "$PROJECT_ROOT/src/common/storage" "$BUILD_DIR/vc/"
cp -r "$PROJECT_ROOT/src/common/dataservices" "$BUILD_DIR/vc/"
cp -r "$PROJECT_ROOT/src/common/utils" "$BUILD_DIR/vc/"

# Create __init__.py for the vc package
touch "$BUILD_DIR/vc/__init__.py"

echo "📦 Build context prepared:"
echo "   ECS service files: $BUILD_DIR"
echo "   Common modules: $BUILD_DIR/vc/"

# Build the Docker image
cd "$BUILD_DIR"

IMAGE_NAME="venture-connect-orgs-users"
IMAGE_TAG="${1:-latest}"

echo "🐳 Building Docker image: $IMAGE_NAME:$IMAGE_TAG"
docker build -t "$IMAGE_NAME:$IMAGE_TAG" .

echo "✅ Build completed successfully!"
echo "   Image: $IMAGE_NAME:$IMAGE_TAG"
echo ""
echo "To run the image locally:"
echo "   docker run -p 8000:8000 $IMAGE_NAME:$IMAGE_TAG"
echo ""
echo "To test with docker-compose (recommended for development):"
echo "   cd $SCRIPT_DIR && docker-compose up"

# Clean up
rm -rf "$BUILD_DIR" 