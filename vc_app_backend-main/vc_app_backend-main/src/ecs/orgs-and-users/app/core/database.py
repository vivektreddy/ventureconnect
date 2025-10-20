import logging
from contextlib import contextmanager
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from .config import get_settings

# Import the common DatabaseConnector instead of duplicating it
from vc.dataservices.database import DatabaseConnector
from vc.utils import SecretsManager

logger = logging.getLogger(__name__)

# Remove global database connector instance - create fresh connector per request
def _get_db_connector(settings):
    """Get configured database connector instance for each request"""
    secrets_manager = SecretsManager(region_name=settings.aws_region)
    return DatabaseConnector(secrets_manager, settings.aws_region)

def get_db_session():
    """Dependency to get database session for FastAPI with fresh credentials"""
    settings = get_settings()
    # Create a new connector for each request to fetch fresh secrets
    db_connector = _get_db_connector(settings)
    session = db_connector.get_session(settings.db_secret_name)
    try:
        yield session
    except SQLAlchemyError as e:
        logger.error(f"Database session error: {str(e)}")
        session.rollback()
        raise
    finally:
        session.close()

@contextmanager
def get_db_session_sync():
    """Context manager for synchronous database operations with fresh credentials"""
    settings = get_settings()
    # Create a new connector for each request to fetch fresh secrets
    db_connector = _get_db_connector(settings)
    session = db_connector.get_session(settings.db_secret_name)
    try:
        yield session
    except SQLAlchemyError as e:
        logger.error(f"Database session error: {str(e)}")
        session.rollback()
        raise
    finally:
        session.close() 