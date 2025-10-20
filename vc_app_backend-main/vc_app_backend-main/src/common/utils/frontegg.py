import os
import json
import boto3
import logging
from typing import Tuple, Dict, Optional, List, Any, Union

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

class FronteggHandler:
    """
    Utility class to handle Frontegg authentication and permissions across Lambda functions
    """
    
    def __init__(self, event: Dict[str, Any], context: Optional[Any] = None):
        """
        Initialize the FronteggHandler with Lambda event and context
        
        Args:
            event (dict): AWS Lambda event object
            context (object, optional): AWS Lambda context object
        """
        self.event = event
        self.context = context
        self.is_frontegg_disabled = os.environ.get('DISABLE_FRONTEGG', 'false').lower() == 'true'
    
    def _extract_user_info(self) -> Tuple[Optional[str], Optional[str]]:
        """
        Extract user and organization IDs based on authentication method
        
        Returns:
            tuple: (user_id, organization_id)
        """
        if self.is_frontegg_disabled:
            return self._extract_user_info_alternative()
        else:
            return self._extract_user_info_frontegg()
    
    def _extract_user_info_frontegg(self) -> Tuple[Optional[str], Optional[str]]:
        """
        Extract user information from Frontegg authentication
        
        Returns:
            tuple: (user_id, organization_id)
        """
        try:
            # Frontegg user info is passed in the requestContext
            auth_context = self.event.get('requestContext', {}).get('authorizer', {})
            
            # Extract user and organization IDs
            user_id = auth_context.get('userId')
            organization_id = auth_context.get('tenantId')  # Frontegg typically uses tenantId for organization
            
            # Log extraction attempt
            logger.info(f"Extracted Frontegg auth: user_id={user_id}, org_id={organization_id}")
            
            return user_id, organization_id
        except Exception as e:
            logger.error(f"Error extracting user info from Frontegg: {str(e)}")
            return None, None
    
    def _extract_user_info_alternative(self) -> Tuple[Optional[str], Optional[str]]:
        """
        Alternative method to get user info when Frontegg is disabled
        
        Returns:
            tuple: (user_id, organization_id)
        """
        # Try to get from headers first
        headers = self.event.get('headers', {}) or {}
        user_id = headers.get('x-user-id')
        organization_id = headers.get('x-organization-id')
        
        # If headers don't have the IDs, look for them in query parameters
        if not user_id or not organization_id:
            query_params = self.event.get('queryStringParameters', {}) or {}
            user_id = user_id or query_params.get('user_id')
            organization_id = organization_id or query_params.get('organization_id')
            
        # Final attempt - look in the body
        if not user_id or not organization_id:
            try:
                body = self.event.get('body', '{}')
                if isinstance(body, str):
                    body_dict = json.loads(body)
                    user_id = user_id or body_dict.get('user_id')
                    organization_id = organization_id or body_dict.get('organization_id')
            except json.JSONDecodeError:
                logger.warning("Failed to parse request body as JSON")
        
        logger.info(f"Extracted alternative auth: user_id={user_id}, org_id={organization_id}")
        return user_id, organization_id
    
    def is_authenticated(self) -> bool:
        """
        Check if the user is authenticated
        
        Returns:
            bool: True if user_id and organization_id are present
        """
        user_id, organization_id = self._extract_user_info()
        return bool(user_id and organization_id)
    
    def get_organization(self) -> str:
        _, organization_id = self._extract_user_info()
        return organization_id
    
    def get_user(self) -> str:
        user_id, _ = self._extract_user_info()
        return user_id
    
    def check_permission(self, allowed_roles: List[str] = None) -> bool:
        """
        Check if user has permission based on their role
        
        Args:
            allowed_roles (list, optional): List of roles that have permission.
                                          Defaults to ['admin', 'editor'].
        
        Returns:
            bool: True if user has permission, False otherwise
        """
        return True # Change down the line
    
    def get_body(self) -> Dict[str, Any]:
        """
        Extract and parse request body
        
        Returns:
            dict: Parsed request body
        """
        try:
            body = self.event.get('body', '{}')
            if isinstance(body, str):
                return json.loads(body)
            return body if isinstance(body, dict) else {}
        except json.JSONDecodeError as e:
            logger.error(f"Error parsing request body: {str(e)}")
            return {}
    
    def create_response(self, status_code: int, body: Union[Dict, str, List] = None) -> Dict[str, Any]:
        """
        Create a standardized API Gateway response
        
        Args:
            status_code (int): HTTP status code
            body (dict/str/list, optional): Response body. Defaults to None.
        
        Returns:
            dict: Formatted API Gateway response
        """
        response = {
            'statusCode': status_code,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'OPTIONS,POST,GET,PUT,DELETE',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-User-Id,X-Organization-Id'
            }
        }
        
        if body is not None:
            if isinstance(body, str):
                response['body'] = body
            else:
                response['body'] = json.dumps(body)
                
        return response
    
    def unauthorized_response(self, message: str = "Unauthorized") -> Dict[str, Any]:
        """
        Create a standard unauthorized response
        
        Args:
            message (str, optional): Error message. Defaults to "Unauthorized".
        
        Returns:
            dict: Formatted API Gateway response
        """
        return self.create_response(401, {'message': message})
    
    def forbidden_response(self, message: str = "Forbidden") -> Dict[str, Any]:
        """
        Create a standard forbidden response
        
        Args:
            message (str, optional): Error message. Defaults to "Forbidden".
        
        Returns:
            dict: Formatted API Gateway response
        """
        return self.create_response(403, {'message': message})
    
    def bad_request_response(self, message: str = "Bad Request") -> Dict[str, Any]:
        """
        Create a standard bad request response
        
        Args:
            message (str, optional): Error message. Defaults to "Bad Request".
        
        Returns:
            dict: Formatted API Gateway response
        """
        return self.create_response(400, {'message': message})
    
    def no_content_response(self) -> Dict[str, Any]:
        """
        Create a standard no content response
        
        Returns:
            dict: Formatted API Gateway response
        """
        return self.create_response(204, {})
    
    def success_response(self, data: Any = None, message: str = None, status_code: int = 200) -> Dict[str, Any]:
        """
        Create a standard success response
        
        Args:
            data (any, optional): Response data. Defaults to None.
            message (str, optional): Success message. Defaults to None.
            status_code (int, optional): HTTP status code. Defaults to 200.
        
        Returns:
            dict: Formatted API Gateway response
        """
        body = {}
        if data is not None:
            body['data'] = data
        if message is not None:
            body['message'] = message
            
        return self.create_response(status_code, body)