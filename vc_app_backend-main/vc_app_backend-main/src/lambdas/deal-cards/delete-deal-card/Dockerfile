ARG COMMON_BASE_IMAGE
FROM ${COMMON_BASE_IMAGE}

WORKDIR ${LAMBDA_TASK_ROOT}

# Copy requirements file and Lambda function code
COPY lambda_function.py .

# Add diagnostic commands to help with debugging
RUN ls -laRt ${LAMBDA_TASK_ROOT}/ && \
    python -c "import sys; print(sys.path)"

# Command that will be run when the Lambda is invoked
CMD ["lambda_function.lambda_handler"]