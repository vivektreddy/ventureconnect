"""
Services package for handling business logic and external integrations.
"""

from .auth_service import AuthService, get_auth_service

__all__ = ['AuthService', 'get_auth_service'] 