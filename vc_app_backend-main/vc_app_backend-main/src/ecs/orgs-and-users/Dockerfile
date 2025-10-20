# Use AWS public ECR Python image for better AWS integration
FROM public.ecr.aws/docker/library/python:3.13-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PORT=8000

# Set work directory
WORKDIR /app

# Install system dependencies
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        libpq-dev \
        curl \
    && rm -rf /var/lib/apt/lists/*

# Copy common modules (these will be copied by GitHub Actions)
COPY vc/ /app/vc/

# Ensure the vc package is properly structured
RUN touch /app/vc/__init__.py

# Copy and install common requirements first
COPY vc/requirements.txt /app/common_requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r common_requirements.txt

# Copy ECS-specific requirements and install Python dependencies
COPY app/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY app/ /app/

# Ensure the vc module is in the Python path
ENV PYTHONPATH="${PYTHONPATH}:/app"

# Create non-root user
RUN adduser --disabled-password --gecos '' appuser
RUN chown -R appuser:appuser /app
USER appuser

# Expose port
EXPOSE $PORT

# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:$PORT/health || exit 1
# Ensure graceful shutdown
STOPSIGNAL SIGTERM

# Run the application  
CMD ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]  