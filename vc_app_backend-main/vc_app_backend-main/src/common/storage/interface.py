"""
Interface definition for organization storage operations.
This interface defines the contract that any storage implementation must fulfill.
"""
from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional


class OrganizationStorageInterface(ABC):
    """
    Abstract interface for organization storage operations.
    Any class implementing this interface can be used for organization storage.
    """
    
    @abstractmethod
    def create_organization_directory(self, local_part: str) -> str:
        """
        Create a directory structure for an organization.
        
        Args:
            local_part: The organization's local part (slug)
            
        Returns:
            str: The base path (or prefix) for the organization's storage
            
        Raises:
            Exception: If directory creation fails
        """
        pass
    
    @abstractmethod
    def delete_organization_directory(self, prefix: str) -> bool:
        """
        Delete an organization's directory structure.
        Used primarily for rollback operations.
        
        Args:
            prefix: The base path (or prefix) for the organization's storage
            
        Returns:
            bool: True if deletion was successful, False otherwise
            
        Raises:
            Exception: If directory deletion fails in a way that requires attention
        """
        pass
    
    @abstractmethod
    def store_organization_metadata(self, prefix: str, metadata: Dict[str, Any]) -> str:
        """
        Store metadata about an organization.
        
        Args:
            prefix: The base path (or prefix) for the organization's storage
            metadata: A dictionary containing organization metadata
            
        Returns:
            str: The full path to the stored metadata file
            
        Raises:
            Exception: If metadata storage fails
        """
        pass
    
    @abstractmethod
    def get_organization_metadata(self, prefix: str) -> Optional[Dict[str, Any]]:
        """
        Retrieve organization metadata.
        
        Args:
            prefix: The base path (or prefix) for the organization's storage
            
        Returns:
            Optional[Dict[str, Any]]: The organization metadata, or None if not found
            
        Raises:
            Exception: If metadata retrieval fails
        """
        pass
    
    @abstractmethod
    def list_organization_files(self, prefix: str, max_items: int = 1000) -> List[Dict[str, Any]]:
        """
        List files within an organization's storage.
        
        Args:
            prefix: The base path (or prefix) for the organization's storage
            max_items: Maximum number of items to list
            
        Returns:
            List[Dict[str, Any]]: List of file information dictionaries
            
        Raises:
            Exception: If listing files fails
        """
        pass
        
    @abstractmethod
    def get_file(self, file_key: str) -> Dict[str, Any]:
        """
        Retrieve a single file from storage.
        
        Args:
            file_key: The complete key/path of the file to retrieve
            
        Returns:
            Dict[str, Any]: Dictionary containing file data and metadata
                {
                    'content': bytes or str,
                    'content_type': str,
                    'metadata': dict,
                    'last_modified': str,
                    'size': int
                }
            
        Raises:
            Exception: If file retrieval fails
        """
        pass
        
    @abstractmethod
    def upload_file(self, file_key: str, file_content: bytes, content_type: str = None, metadata: Dict[str, str] = None) -> Dict[str, Any]:
        """
        Upload a file to storage.
        
        Args:
            file_key: The complete key/path where the file will be stored
            file_content: The content of the file as bytes
            content_type: The MIME type of the file (optional)
            metadata: Additional metadata to store with the file (optional)
            
        Returns:
            Dict[str, Any]: Information about the uploaded file
            
        Raises:
            Exception: If file upload fails
        """
        pass
        
    @abstractmethod
    def upload_files(self, files: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Upload multiple files to storage in a batch operation.
        
        Args:
            files: List of file dictionaries, each containing:
                {
                    'key': str,            # The complete key/path
                    'content': bytes,      # File content
                    'content_type': str,   # Optional MIME type
                    'metadata': dict       # Optional metadata dictionary
                }
            
        Returns:
            Dict[str, Any]: Information about the upload batch results
                {
                    'successful': List[str],  # List of successfully uploaded file keys
                    'failed': List[Dict[str, Any]]  # List of failed uploads with error details
                }
            
        Raises:
            Exception: If the batch upload fails catastrophically
        """
        pass