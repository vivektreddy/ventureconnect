import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

logger = logging.getLogger()
logger.setLevel(logging.INFO)

class DatabaseConnector:
    """A reusable class to manage database connections across multiple Lambda functions."""
    
    def __init__(self, secrets_manager, region_name):
        """Initialize the connector with configurable secret and region."""
        self.region_name = region_name
        self.secrets_manager = secrets_manager
        self.engine = None 
    
    def _get_connection_params(self, secret_name = None):
        """Retrieve database connection parameters from Secrets Manager."""
        try:
            if secret_name != None and secret_name != "":
                logger.info("Getting database credentials from Secrets Manager")
                db_information = self.secrets_manager.get_secret(secret_name)
                credential_information = self.secrets_manager.get_secret(db_information.get('credentials'))

                return {
                    'host': db_information.get('host') or os.environ.get('DB_PROXY_ENDPOINT'),
                    'username': credential_information.get('username'),
                    'password': credential_information.get('password'),
                    'dbname': db_information.get('dbname') or os.environ.get('DB_NAME'),
                    'port': db_information.get('port', 5432)
                }
            else:
                return {
                    'host': os.environ.get('DB_HOST'),
                    'username': os.environ.get('DB_USER'),
                    'password': os.environ.get('DB_PASSWORD'),
                    'dbname': os.environ.get('DB_NAME'),
                    'port': 5432
                }
        except Exception as e:
            logger.error(f"Failed to get connection parameters: {str(e)}")
            raise
    
    def _create_engine(self, secret_name = None):
        """Create SQLAlchemy engine if not already created."""
        if self.engine is None:
            params = self._get_connection_params(secret_name)
            connection_string = (
                f"postgresql+psycopg://{params['username']}:{params['password']}@"
                f"{params['host']}:{params['port']}/{params['dbname']}"
            )
            self.engine = create_engine(connection_string)
    
    def get_session(self, secret_name = None):
        """Get a new database session."""
        try:
            logger.info("Creating new database session")
            if not self.engine:
                self._create_engine(secret_name)
            Session = sessionmaker(bind=self.engine)
            return Session()
        except Exception as e:
            logger.error(f"ERROR: Could not connect to database: {str(e)}")
            raise