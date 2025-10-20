FROM public.ecr.aws/lambda/python:3.13

WORKDIR ${LAMBDA_TASK_ROOT}

# Copy requirements file and Lambda function code
COPY requirements.txt .

COPY ./models/ ./vc/models
COPY ./storage/ ./vc/storage
COPY ./dataservices/ ./vc/dataservices
COPY ./utils/ ./vc/utils

RUN touch vc/__init__.py

# Set proper permissions
RUN chmod -R 755 ./vc

# Install dependencies
# We need to install build dependencies first for psycopg to compile properly
RUN pip install --no-cache-dir --upgrade pip && \
    dnf install -y gcc postgresql-devel python3-devel && \
    pip install --no-cache-dir -r requirements.txt && \
    dnf clean all