import pytest
import os, json
import boto3
from moto import mock_aws
from unittest.mock import patch, MagicMock, ANY

@pytest.fixture(scope='function')
def aws_credentials():
    """Mocked AWS Credentials for moto."""
    os.environ['AWS_ACCESS_KEY_ID'] = 'testing'
    os.environ['AWS_SECRET_ACCESS_KEY'] = 'testing'
    os.environ['AWS_SECURITY_TOKEN'] = 'testing'
    os.environ['AWS_SESSION_TOKEN'] = 'testing'
    os.environ['AWS_DEFAULT_REGION'] = 'us-east-1'
    os.environ['DB_SECRET_NAME'] = 'test-db-secret'
    os.environ['BUCKET_NAME'] = 'test-bucket'
    os.environ['DB_NAME'] = 'test-db'
    yield


@pytest.fixture(scope='function')
def s3_resource(aws_credentials):
    """Create a mock S3 resource."""
    with mock_aws():
        s3_client = boto3.client('s3', region_name='us-east-1')
        s3_client.create_bucket(
            Bucket='test-bucket'
        )
        # s3_client.create_bucket(
        #     Bucket='test-bucket',
        #     CreateBucketConfiguration={'LocationConstraint': 'us-east-1'}
        # )
        yield s3_client


@pytest.fixture(scope='function')
def secrets_manager(aws_credentials):
    """Create a mock Secrets Manager."""
    with mock_aws():
        secretsmanager_client = boto3.client('secretsmanager', region_name='us-east-1')
        # Create test secret for database connection
        secretsmanager_client.create_secret(
            Name='test-db-secret',
            SecretString=json.dumps({
                'host': 'localhost',
                'username': 'testuser',
                'password': 'testpassword',
                'dbname': 'testdb',
                'port': 5432
            })
        )
        yield secretsmanager_client