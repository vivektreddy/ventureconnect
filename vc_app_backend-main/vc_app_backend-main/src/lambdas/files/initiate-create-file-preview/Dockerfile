ARG COMMON_BASE_IMAGE
FROM ${COMMON_BASE_IMAGE}

WORKDIR ${LAMBDA_TASK_ROOT}

# Copy requirements file and Lambda function code
COPY requirements.txt .
COPY lambda_function.py .

RUN pip install --no-cache-dir -r requirements.txt

# Command that will be run when the Lambda is invoked
CMD ["lambda_function.lambda_handler"]

