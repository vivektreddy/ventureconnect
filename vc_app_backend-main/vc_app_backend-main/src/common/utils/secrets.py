import boto3
import json
import base64
import logging
from botocore.exceptions import ClientError

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SecretsManager:
    """A class to handle AWS Secrets Manager operations with caching capabilities."""
    
    def __init__(self, region_name="us-east-1"):
        """Initialize the SecretsManager class."""
        self.region_name = region_name
        self._client = None
        self._cache = {}  # Simple in-memory cache for secrets
    
    @property
    def client(self):
        """Lazy-loaded Secrets Manager client."""
        if self._client is None:
            session = boto3.session.Session()
            self._client = session.client(
                service_name='secretsmanager',
                region_name=self.region_name
            )
        return self._client
    
    def get_secret(self, secret_name, use_cache=True):
        """Retrieve a secret from AWS Secrets Manager."""
        # Check cache first if enabled
        if use_cache and secret_name in self._cache:
            logger.debug(f"Using cached secret for {secret_name}")
            return self._cache[secret_name]
        
        try:
            # Get the secret value from AWS
            response = self.client.get_secret_value(SecretId=secret_name)
            
            # Parse the secret
            if 'SecretString' in response:
                secret = json.loads(response['SecretString'])
            else:
                secret = json.loads(base64.b64decode(response['SecretBinary']))
            
            # Store in cache
            if use_cache:
                self._cache[secret_name] = secret
                
            logger.info(f"Successfully retrieved secret {secret_name}")
            return secret
            
        except ClientError as e:
            logger.error(f"Error retrieving secret {secret_name}: {str(e)}")
            raise