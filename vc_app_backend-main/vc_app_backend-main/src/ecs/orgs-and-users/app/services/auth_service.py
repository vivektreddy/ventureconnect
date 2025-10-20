"""
Authentication Service

This module provides an abstraction layer for user authentication operations.
Currently implemented using Supabase, but can be easily swapped for other providers.

Key Features:
- User creation and management
- Email-based user invitations
- Invite link generation
- User token verification (client-side oriented)

Note: Some operations like token verification and invite acceptance are typically
handled client-side in Supabase's architecture. This service provides server-side
alternatives where possible, but client-side handling may be preferred for
optimal security and user experience.

Reference: https://medium.com/@python-javascript-php-html-css/sending-out-invitations-to-users-via-supabase-including-social-auth-providers-54d6e4db1110
"""

import logging
from typing import Dict, Any, Optional, Protocol
from abc import ABC, abstractmethod
from supabase import create_client, Client
from core.config import get_settings
from vc.utils import SecretsManager

logger = logging.getLogger(__name__)


class AuthProvider(Protocol):
    """Protocol defining the interface for authentication providers"""
    
    def create_user(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new user account"""
        ...
    
    def get_user(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get user by ID"""
        ...
    
    def update_user(self, user_id: str, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Update user information"""
        ...
    
    def delete_user(self, user_id: str) -> bool:
        """Delete a user account"""
        ...
    
    def invite_user_by_email(self, email: str, redirect_url: Optional[str] = None, user_metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Invite a user by email"""
        ...
    
    def generate_invite_link(self, email: str, redirect_url: Optional[str] = None, user_metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Generate an invite link for a user"""
        ...
    
    def resend_invite(self, email: str, redirect_url: Optional[str] = None) -> Dict[str, Any]:
        """Resend an invitation to a user"""
        ...
    
    def verify_invite_token(self, token: str, type: str = "invite") -> Dict[str, Any]:
        """Verify an invite token - Note: Typically handled client-side in Supabase"""
        ...
    
    def accept_invite(self, token: str, password: str) -> Dict[str, Any]:
        """Accept an invitation and set user password"""
        ...


class SupabaseAuthProvider:
    """Supabase implementation of the authentication provider"""
    
    def __init__(self, url: str, service_role_key: str):
        self.client = self._initialize_client(url, service_role_key)
    
    def _initialize_client(self, url: str, service_role_key: str) -> Client:
        """Initialize Supabase client with service role key for admin operations"""
        try:
            logger.info("Initializing Supabase client")
            supabase: Client = create_client(url, service_role_key)
            logger.info("Successfully initialized Supabase client")
            return supabase
        except Exception as e:
            logger.error(f"Error initializing Supabase client: {str(e)}")
            raise e
    
    def create_user(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new user account in Supabase with metadata"""
        try:
            email = user_data.get('email')
            password = user_data.get('password', '')
            first_name = user_data.get('firstName', '')
            last_name = user_data.get('lastName', '')
            company_name = user_data.get('companyName', '')
            phone_number = user_data.get('phoneNumber', '')
            
            # Prepare user metadata
            user_metadata = {
                "firstName": first_name,
                "lastName": last_name,
                "companyName": company_name,
                "phoneNumber": phone_number,
                "organizationId": user_data.get('organizationId', ''),
                "userId": user_data.get('adminUserId', ''),
                "full_name": f"{first_name} {last_name}".strip()
            }
            
            # Add any additional metadata from the payload
            if 'metadata' in user_data:
                user_metadata.update(user_data['metadata'])
            
            # Remove empty fields to avoid issues
            user_metadata = {k: v for k, v in user_metadata.items() if v}
            
            logger.info(f"Creating Supabase account for email: {email}")
            
            # Create user using admin auth API
            response = self.client.auth.admin.create_user({
                "email": email,
                "password": password,
                "email_confirm": True,  # Auto-confirm email for admin creation
                "user_metadata": user_metadata
            })
            
            if response.user:
                logger.info(f"Successfully created Supabase account for user: {response.user.id}")
                return {
                    "user_id": response.user.id,
                    "email": response.user.email,
                    "email_confirmed_at": response.user.email_confirmed_at,
                    "created_at": response.user.created_at,
                    "updated_at": response.user.updated_at,
                    "user_metadata": response.user.user_metadata,
                    "app_metadata": response.user.app_metadata
                }
            else:
                logger.error(f"Failed to create Supabase account: No user returned")
                raise Exception("Supabase account creation failed: No user returned")
                
        except Exception as e:
            logger.error(f"Error creating Supabase account: {str(e)}")
            raise e
    
    def get_user(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get user by ID from Supabase"""
        try:
            response = self.client.auth.admin.get_user_by_id(user_id)
            if response.user:
                return {
                    "user_id": response.user.id,
                    "email": response.user.email,
                    "email_confirmed_at": response.user.email_confirmed_at,
                    "created_at": response.user.created_at,
                    "updated_at": response.user.updated_at,
                    "user_metadata": response.user.user_metadata,
                    "app_metadata": response.user.app_metadata
                }
            return None
        except Exception as e:
            logger.error(f"Error getting user {user_id}: {str(e)}")
            return None
    
    def update_user(self, user_id: str, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Update user information in Supabase"""
        try:
            response = self.client.auth.admin.update_user_by_id(user_id, user_data)
            if response.user:
                return {
                    "user_id": response.user.id,
                    "email": response.user.email,
                    "email_confirmed_at": response.user.email_confirmed_at,
                    "created_at": response.user.created_at,
                    "updated_at": response.user.updated_at,
                    "user_metadata": response.user.user_metadata,
                    "app_metadata": response.user.app_metadata
                }
            else:
                raise Exception("User update failed: No user returned")
        except Exception as e:
            logger.error(f"Error updating user {user_id}: {str(e)}")
            raise e
    
    def delete_user(self, user_id: str) -> bool:
        """Delete a user account from Supabase"""
        try:
            response = self.client.auth.admin.delete_user(user_id)
            logger.info(f"Successfully deleted Supabase account for user: {user_id}")
            return True
        except Exception as e:
            logger.error(f"Error deleting user {user_id}: {str(e)}")
            return False
    
    def invite_user_by_email(self, email: str, redirect_url: Optional[str] = None, user_metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Invite a user by email using Supabase"""
        try:
            logger.info(f"Inviting user by email: {email}")
            
            # Prepare invite options according to Supabase API
            invite_options = {}
            if redirect_url:
                invite_options["redirect_to"] = redirect_url
            if user_metadata:
                invite_options["data"] = user_metadata
                
            # Send invite using admin API - correct method signature
            response = self.client.auth.admin.invite_user_by_email(
                email,
                options=invite_options if invite_options else None
            )
            
            if response.user:
                logger.info(f"Successfully sent invite to: {email}")
                return {
                    "user_id": response.user.id,
                    "email": response.user.email,
                    "invited_at": getattr(response.user, 'invited_at', None),
                    "confirmation_sent_at": getattr(response.user, 'confirmation_sent_at', None),
                    "user_metadata": response.user.user_metadata,
                    "app_metadata": response.user.app_metadata
                }
            else:
                logger.error(f"Failed to send invite to {email}: No user returned")
                raise Exception("User invite failed: No user returned")
                
        except Exception as e:
            logger.error(f"Error inviting user {email}: {str(e)}")
            raise e
    
    def generate_invite_link(self, email: str, redirect_url: Optional[str] = None, user_metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Generate an invite link for a user using Supabase"""
        try:
            logger.info(f"Generating invite link for: {email}")
            
            # Prepare link options according to Supabase API
            link_options = {
                "type": "invite",
                "email": email
            }
            
            if redirect_url:
                link_options["redirect_to"] = redirect_url
            if user_metadata:
                link_options["data"] = user_metadata
                
            # Generate link using admin API
            response = self.client.auth.admin.generate_link(link_options)
            
            # Check if response has the expected structure
            if hasattr(response, 'properties') and response.properties:
                logger.info(f"Successfully generated invite link for: {email}")
                return {
                    "action_link": response.properties.action_link,
                    "email_otp": getattr(response.properties, 'email_otp', None),
                    "hashed_token": getattr(response.properties, 'hashed_token', None),
                    "verification_type": getattr(response.properties, 'verification_type', None),
                    "redirect_to": getattr(response.properties, 'redirect_to', None),
                    "user": {
                        "id": response.user.id,
                        "email": response.user.email,
                        "user_metadata": response.user.user_metadata,
                        "app_metadata": response.user.app_metadata
                    } if response.user else None
                }
            else:
                # Handle case where response structure is different
                logger.info(f"Successfully generated invite link for: {email}")
                return {
                    "action_link": getattr(response, 'action_link', None),
                    "user": {
                        "id": response.user.id,
                        "email": response.user.email,
                        "user_metadata": response.user.user_metadata,
                        "app_metadata": response.user.app_metadata
                    } if hasattr(response, 'user') and response.user else None
                }
                
        except Exception as e:
            logger.error(f"Error generating invite link for {email}: {str(e)}")
            raise e
    
    def resend_invite(self, email: str, redirect_url: Optional[str] = None) -> Dict[str, Any]:
        """Resend an invitation to a user using Supabase"""
        try:
            logger.info(f"Resending invite to: {email}")
            
            # Prepare resend options
            resend_options = {}
            if redirect_url:
                resend_options["redirect_to"] = redirect_url
                
            # Resend invite using admin API
            response = self.client.auth.admin.invite_user_by_email(
                email,
                options=resend_options if resend_options else None
            )
            
            if response.user:
                logger.info(f"Successfully resent invite to: {email}")
                return {
                    "user_id": response.user.id,
                    "email": response.user.email,
                    "invited_at": getattr(response.user, 'invited_at', None),
                    "confirmation_sent_at": getattr(response.user, 'confirmation_sent_at', None),
                    "user_metadata": response.user.user_metadata,
                    "app_metadata": response.user.app_metadata
                }
            else:
                logger.error(f"Failed to resend invite to {email}: No user returned")
                raise Exception("Invite resend failed: No user returned")
                
        except Exception as e:
            logger.error(f"Error resending invite to {email}: {str(e)}")
            raise e
    
    def verify_invite_token(self, token: str, type: str = "invite") -> Dict[str, Any]:
        """Verify an invite token using Supabase - Note: This is typically handled client-side"""
        try:
            logger.info(f"Verifying invite token: {token[:8]}...")
            
            # Note: Supabase doesn't have a direct server-side token verification method
            # This is typically handled client-side using supabase.auth.verifyOtp()
            # For server-side verification, we would need to use a different approach
            logger.warning("Token verification is typically handled client-side in Supabase")
            
            return {
                "is_valid": None,
                "message": "Token verification should be handled client-side using supabase.auth.verifyOtp()",
                "token_preview": token[:8] + "..."
            }
                
        except Exception as e:
            logger.error(f"Error verifying invite token: {str(e)}")
            return {
                "is_valid": False,
                "error": str(e)
            }
    
    def accept_invite(self, token: str, password: str) -> Dict[str, Any]:
        """Accept an invitation and set user password using Supabase"""
        try:
            logger.info(f"Accepting invite with token: {token[:8]}...")
            
            # Accept invite by verifying the OTP token with password
            # Note: This is typically done client-side, but can be done server-side
            response = self.client.auth.verify_otp(
                token=token,
                type="invite"
            )
            
            if response.user:
                # If verification successful and we need to set password,
                # we would need to update the user with the password
                if password:
                    update_response = self.client.auth.admin.update_user_by_id(
                        response.user.id,
                        {"password": password}
                    )
                    if update_response.user:
                        response = update_response
                
                logger.info(f"Successfully accepted invite for user: {response.user.id}")
                return {
                    "user_id": response.user.id,
                    "email": response.user.email,
                    "email_confirmed_at": response.user.email_confirmed_at,
                    "created_at": response.user.created_at,
                    "updated_at": response.user.updated_at,
                    "user_metadata": response.user.user_metadata,
                    "app_metadata": response.user.app_metadata,
                    "access_token": response.session.access_token if hasattr(response, 'session') and response.session else None,
                    "refresh_token": response.session.refresh_token if hasattr(response, 'session') and response.session else None
                }
            else:
                logger.error(f"Failed to accept invite: No user returned")
                raise Exception("Invite acceptance failed: No user returned")
                
        except Exception as e:
            logger.error(f"Error accepting invite: {str(e)}")
            raise e


class AuthService:
    """Main authentication service that provides a unified interface"""
    
    def __init__(self, provider: Optional[AuthProvider] = None):
        # Store provider class instead of instance to avoid caching secrets
        self._provider_class = provider.__class__ if provider else SupabaseAuthProvider
    
    def _create_fresh_provider(self) -> AuthProvider:
        """Create authentication provider with fresh credentials for each request"""
        settings = get_settings()
        secrets_manager = SecretsManager(region_name=settings.aws_region)
        # Fetch secrets fresh for each request
        secrets = secrets_manager.get_secret(settings.supabase_secret_name)
        
        return SupabaseAuthProvider(
            url=secrets["SUPABASE_URL"],
            service_role_key=secrets["SUPABASE_KEY"]
        )
    
    def create_user(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new user account"""
        provider = self._create_fresh_provider()
        return provider.create_user(user_data)
    
    def get_user(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get user by ID"""
        provider = self._create_fresh_provider()
        return provider.get_user(user_id)
    
    def update_user(self, user_id: str, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Update user information"""
        provider = self._create_fresh_provider()
        return provider.update_user(user_id, user_data)
    
    def delete_user(self, user_id: str) -> bool:
        """Delete a user account"""
        provider = self._create_fresh_provider()
        return provider.delete_user(user_id)
    
    def invite_user_by_email(self, email: str, redirect_url: Optional[str] = None, user_metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Invite a user by email"""
        provider = self._create_fresh_provider()
        return provider.invite_user_by_email(email, redirect_url, user_metadata)
    
    def generate_invite_link(self, email: str, redirect_url: Optional[str] = None, user_metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Generate an invite link for a user"""
        provider = self._create_fresh_provider()
        return provider.generate_invite_link(email, redirect_url, user_metadata)
    
    def resend_invite(self, email: str, redirect_url: Optional[str] = None) -> Dict[str, Any]:
        """Resend an invitation to a user"""
        provider = self._create_fresh_provider()
        return provider.resend_invite(email, redirect_url)
    
    def verify_invite_token(self, token: str, type: str = "invite") -> Dict[str, Any]:
        """Verify an invite token - Note: Typically handled client-side in Supabase"""
        provider = self._create_fresh_provider()
        return provider.verify_invite_token(token, type)
    
    def accept_invite(self, token: str, password: str) -> Dict[str, Any]:
        """Accept an invitation and set user password - Note: May require client-side handling"""
        provider = self._create_fresh_provider()
        return provider.accept_invite(token, password)


# Remove singleton to avoid caching secrets - create fresh instance per request
def get_auth_service() -> AuthService:
    """Get a new authentication service instance with fresh credentials"""
    return AuthService() 