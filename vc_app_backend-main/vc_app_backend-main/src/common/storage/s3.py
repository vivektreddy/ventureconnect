import json
import logging
import datetime
import boto3
from botocore.exceptions import ClientError
from botocore.config import Config
from typing import List, Dict, Any, Optional

from .interface import OrganizationStorageInterface

# Set up logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

class S3OrganizationStorage(OrganizationStorageInterface):
    """
    AWS S3 implementation of the OrganizationStorageInterface.
    This class handles all S3 operations for organization data storage.
    """
    
    def __init__(self, bucket_name: str, enable_signing : bool = True):
        """
        Initialize the S3 storage handler.
        
        Args:
            bucket_name: The S3 bucket name to use (optional, can use env var)
        """
        self.bucket_name = bucket_name
        if not self.bucket_name:
            raise ValueError("S3 bucket name must be provided either as argument or through ORG_S3_BUCKET_NAME environment variable")
        
        
        # Initialize S3 client
        cfg = Config(
            signature_version='s3v4',
            s3={'payload_signing_enabled': enable_signing}
        )
        self.s3_client = boto3.client('s3', config=cfg)
        logger.info(f"Initialized S3OrganizationStorage with bucket: {self.bucket_name}")
    
    def create_organization_directory(self, local_part: str) -> str:
        """
        Create an S3 directory structure for the organization.
        
        Args:
            local_part: The organization's local part (slug)
            
        Returns:
            str: The base prefix for the organization's S3 storage
            
        Raises:
            Exception: If S3 operations fail
        """
        try:
            # Create a base prefix with org ID and local part
            base_prefix = f"organizations/{local_part}/"
            
            # Define subdirectories for common organization data
            subdirectories = [
                "email/",
                "files/"
            ]

            try:
                # Check if object exists
                self.s3_client.head_object(Bucket=self.bucket_name, Key=base_prefix)
                # Object exists, raise exception
                raise Exception(f"{base_prefix} is already claimed by an organization")
            except self.s3_client.exceptions.ClientError as e:
                # If we get a 404, the object doesn't exist
                if e.response['Error']['Code'] == '404':
                    pass
                else:
                    raise Exception(e.response['Error'])

            # S3 doesn't have actual directories, but we create empty objects
            # with trailing slashes to mimic directory structure
            for subdir in subdirectories:
                key = f"{base_prefix}{subdir}"
                self.s3_client.put_object(
                    Bucket=self.bucket_name,
                    Key=key,
                    Body=''
                )
                logger.info(f"Created S3 directory: {key} in bucket {self.bucket_name}")
            
            # Create and store initial metadata
            # metadata = {
            #     "organization_id": org_id,
            #     "local_part": local_part,
            #     "created_at": datetime.datetime.now().isoformat()
            # }
            
            # self.store_organization_metadata(base_prefix, metadata)
            
            return base_prefix
        
        except Exception as e:
            logger.error(f"Error creating S3 directory structure: {str(e)}")
            raise
    
    def delete_organization_directory(self, prefix: str) -> bool:
        """
        Delete an organization's S3 directory and all its contents.
        Used primarily for rollback operations.
        
        Args:
            prefix: The base prefix for the organization's S3 storage
            
        Returns:
            bool: True if deletion was successful, False otherwise
        """
        try:
            # List all objects with the prefix
            objects_to_delete = []
            paginator = self.s3_client.get_paginator('list_objects_v2')
            pages = paginator.paginate(Bucket=self.bucket_name, Prefix=prefix)
            
            for page in pages:
                if 'Contents' in page:
                    for obj in page['Contents']:
                        objects_to_delete.append({'Key': obj['Key']})
            
            # Delete the objects if any exist
            if objects_to_delete:
                self.s3_client.delete_objects(
                    Bucket=self.bucket_name,
                    Delete={'Objects': objects_to_delete}
                )
                logger.info(f"Deleted {len(objects_to_delete)} objects from S3 with prefix: {prefix}")
                return True
            else:
                logger.info(f"No objects found to delete for prefix: {prefix}")
                return True  # Consider this a success since there's nothing to delete
        
        except Exception as e:
            logger.error(f"Error during S3 directory deletion: {str(e)}")
            # Return False instead of raising to allow cleanup to continue
            return False
    
    def store_organization_metadata(self, prefix: str, metadata: Dict[str, Any]) -> str:
        """
        Store metadata about an organization in S3.
        
        Args:
            prefix: The base prefix for the organization's S3 storage
            metadata: A dictionary containing organization metadata
            
        Returns:
            str: The full path to the stored metadata file
            
        Raises:
            Exception: If S3 operations fail
        """
        try:
            # Ensure metadata includes a timestamp if not already present
            if 'updated_at' not in metadata:
                metadata['updated_at'] = datetime.datetime.now().isoformat()
            
            # Create the metadata file path
            metadata_key = f"{prefix}metadata.json"
            
            # Store the metadata as JSON
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=metadata_key,
                Body=json.dumps(metadata, indent=2),
                ContentType="application/json"
            )
            
            logger.info(f"Stored organization metadata at: {metadata_key}")
            return metadata_key
        
        except Exception as e:
            logger.error(f"Error storing organization metadata: {str(e)}")
            raise
    
    def get_organization_metadata(self, prefix: str) -> Optional[Dict[str, Any]]:
        """
        Retrieve organization metadata from S3.
        
        Args:
            prefix: The base prefix for the organization's S3 storage
            
        Returns:
            Optional[Dict[str, Any]]: The organization metadata, or None if not found
            
        Raises:
            Exception: If S3 operations fail in an unexpected way
        """
        try:
            # Create the metadata file path
            metadata_key = f"{prefix}metadata.json"
            
            # Retrieve the metadata file
            response = self.s3_client.get_object(
                Bucket=self.bucket_name,
                Key=metadata_key
            )
            
            # Parse the JSON content
            metadata = json.loads(response['Body'].read().decode('utf-8'))
            logger.info(f"Retrieved organization metadata from: {metadata_key}")
            
            return metadata
        
        except ClientError as e:
            # Handle the case where the file doesn't exist
            if e.response['Error']['Code'] == 'NoSuchKey':
                logger.warning(f"No metadata found at: {prefix}metadata.json")
                return None
            else:
                logger.error(f"Error retrieving organization metadata: {str(e)}")
                raise
        
        except Exception as e:
            logger.error(f"Error retrieving organization metadata: {str(e)}")
            raise
    
    def list_organization_files(self, prefix: str, max_items: int = 1000) -> List[Dict[str, Any]]:
        """
        List files within an organization's S3 storage.
        
        Args:
            prefix: The base prefix for the organization's S3 storage
            max_items: Maximum number of items to list (default: 1000)
            
        Returns:
            List[Dict[str, Any]]: List of file information dictionaries
            
        Raises:
            Exception: If S3 operations fail
        """
        try:
            # List all objects with the prefix
            files = []
            paginator = self.s3_client.get_paginator('list_objects_v2')
            pages = paginator.paginate(
                Bucket=self.bucket_name,
                Prefix=prefix,
                PaginationConfig={'MaxItems': max_items}
            )
            
            for page in pages:
                if 'Contents' in page:
                    for obj in page['Contents']:
                        # Skip "directory" markers (objects ending with /)
                        if not obj['Key'].endswith('/'):
                            files.append({
                                'key': obj['Key'],
                                'size': obj['Size'],
                                'last_modified': obj['LastModified'].isoformat(),
                                'relative_path': obj['Key'][len(prefix):] if obj['Key'].startswith(prefix) else obj['Key']
                            })
            
            logger.info(f"Listed {len(files)} files for organization prefix: {prefix}")
            return files
        
        except Exception as e:
            logger.error(f"Error listing organization files: {str(e)}")
            raise

    def get_file(self, file_key: str) -> Dict[str, Any]:
        """
        Retrieve a single file from S3 storage.
        
        Args:
            file_key: The complete key/path of the file to retrieve
            
        Returns:
            Dict[str, Any]: Dictionary containing file data and metadata
            
        Raises:
            Exception: If S3 operations fail
        """
        try:
            # Get the object from S3
            response = self.s3_client.get_object(
                Bucket=self.bucket_name,
                Key=file_key
            )
            
            # Read the file content
            content = response['Body'].read()
            
            # Build result dictionary with file info
            result = {
                'content': content,
                'content_type': response.get('ContentType', 'application/octet-stream'),
                'metadata': response.get('Metadata', {}),
                'last_modified': response.get('LastModified').isoformat() if 'LastModified' in response else None,
                'size': response.get('ContentLength', 0)
            }
            
            logger.info(f"Retrieved file: {file_key} ({result['size']} bytes)")
            return result
            
        except ClientError as e:
            if e.response['Error']['Code'] == 'NoSuchKey':
                logger.warning(f"File not found: {file_key}")
                raise FileNotFoundError(f"The file {file_key} does not exist in bucket {self.bucket_name}")
            else:
                logger.error(f"Error retrieving file {file_key}: {str(e)}")
                raise
                
        except Exception as e:
            logger.error(f"Error retrieving file {file_key}: {str(e)}")
            raise
            
    def get_files(self, file_keys: List[str]) -> Dict[str, Dict[str, Any]]:
        """
        Retrieve multiple files from S3 storage in batch.
        
        Args:
            file_keys: List of file keys/paths to retrieve
            
        Returns:
            Dict[str, Dict[str, Any]]: Dictionary mapping keys to file data
            
        Raises:
            Exception: If batch file retrieval fails
        """
        results = {}
        errors = []
        
        # Process each file individually
        # Note: S3 doesn't have a native batch GET operation, so we handle each file separately
        for file_key in file_keys:
            try:
                # Get the file
                file_data = self.get_file(file_key)
                results[file_key] = file_data
                
            except FileNotFoundError as e:
                # Track missing files but continue processing others
                logger.warning(f"File not found: {file_key}")
                errors.append({"key": file_key, "error": "File not found"})
                
            except Exception as e:
                # Track errors but continue processing other files
                logger.error(f"Error retrieving file {file_key}: {str(e)}")
                errors.append({"key": file_key, "error": str(e)})
        
        # Log summary
        logger.info(f"Batch file retrieval: {len(results)} successful, {len(errors)} failed")
        
        # If all files failed, raise an exception
        if len(errors) == len(file_keys):
            raise Exception(f"Failed to retrieve all requested files: {errors}")
            
        # Otherwise return the successfully retrieved files
        return results

    def upload_file(self, file_key: str, file_content: bytes, content_type: str = None, metadata: Dict[str, str] = None) -> Dict[str, Any]:
        """
        Upload a file to S3 storage.
        
        Args:
            file_key: The complete key/path where the file will be stored
            file_content: The content of the file as bytes
            content_type: The MIME type of the file (optional)
            metadata: Additional metadata to store with the file (optional)
            
        Returns:
            Dict[str, Any]: Information about the uploaded file
            
        Raises:
            Exception: If S3 upload fails
        """
        try:
            # Prepare the upload parameters
            upload_args = {
                'Bucket': self.bucket_name,
                'Key': file_key,
                'Body': file_content
            }
            
            # Add content type if provided
            if content_type:
                upload_args['ContentType'] = content_type
            
            # Add metadata if provided
            if metadata:
                upload_args['Metadata'] = metadata
            
            # Upload the file to S3
            response = self.s3_client.put_object(**upload_args)
            
            # Check if upload was successful
            if response.get('ResponseMetadata', {}).get('HTTPStatusCode') == 200:
                logger.info(f"Successfully uploaded file: {file_key} ({len(file_content)} bytes)")
                
                # Build result dictionary
                result = {
                    'key': file_key,
                    'etag': response.get('ETag', '').strip('"'),
                    'size': len(file_content),
                    'content_type': content_type or 'application/octet-stream',
                    'status': 'success'
                }
                
                return result
            else:
                logger.error(f"Upload failed with status code: {response.get('ResponseMetadata', {}).get('HTTPStatusCode')}")
                raise Exception(f"Upload failed: {response}")
                
        except Exception as e:
            logger.error(f"Error uploading file {file_key}: {str(e)}")
            raise
    
    def upload_files(self, files: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Upload multiple files to S3 storage.
        
        AWS S3 doesn't have a native batch upload API, so we process files individually,
        but track results to provide a unified response.
        
        Args:
            files: List of file dictionaries
            
        Returns:
            Dict[str, Any]: Information about the upload batch results
            
        Raises:
            Exception: If the batch upload fails catastrophically
        """
        successful = []
        failed = []
        
        # Process each file individually
        for file_info in files:
            try:
                # Extract file information
                key = file_info.get('key')
                content = file_info.get('content')
                content_type = file_info.get('content_type')
                metadata = file_info.get('metadata')
                
                # Validate required fields
                if not key or not content:
                    logger.error(f"Missing required fields (key or content) for file: {key}")
                    failed.append({
                        'key': key,
                        'error': "Missing required fields (key or content)"
                    })
                    continue
                
                # Upload the file
                result = self.upload_file(key, content, content_type, metadata)
                
                # Track success
                successful.append(key)
                
            except Exception as e:
                # Track failure but continue with other files
                logger.error(f"Error uploading file {file_info.get('key')}: {str(e)}")
                failed.append({
                    'key': file_info.get('key'),
                    'error': str(e)
                })
        
        # Log summary
        logger.info(f"Batch upload: {len(successful)} successful, {len(failed)} failed")
        
        # Return batch results
        return {
            'successful': successful,
            'failed': failed,
            'total_processed': len(files),
            'success_count': len(successful),
            'failure_count': len(failed)
        }

    def generate_upload_url(self, key: str, operation: str, expiration: int = 300, content_type: str = 'application/octet-stream', file_size: int = None, metadata: Dict[str, str] = None) -> Dict[str, Any]:
        """
        Generate a pre-signed URL or upload configuration for S3 operations.
        
        Args:
            key: The S3 object key
            operation: The operation type ('get', 'put', or 'multipart')
            expiration: URL expiration time in seconds (default: 300)
            content_type: The content type of the file (default: application/octet-stream)
            file_size: The size of the file in bytes (optional)
            metadata: Additional metadata to store with the file (optional)
            
        Returns:
            Dict containing configuration based on operation:
                - For 'get': Pre-signed URL for downloading
                - For 'put': Pre-signed URL for uploading
                - For 'multipart': Multipart upload configuration
            
        Raises:
            ValueError: If operation is not supported
        """
        try:
            if operation == 'get':
                # Generate pre-signed URL for downloading
                url = self.s3_client.generate_presigned_url(
                    'get_object',
                    Params={
                        'Bucket': self.bucket_name,
                        'Key': key
                    },
                    ExpiresIn=expiration
                )
                return {
                    'operation': 'get',
                    'url': url
                }
                
            elif operation == 'put':
                # Generate pre-signed URL for uploading
                url = self.s3_client.generate_presigned_url(
                    'put_object',
                    Params={
                        'Bucket': self.bucket_name,
                        'Key': key,
                        'ContentType': content_type,
                        'Metadata': metadata or {}
                    },
                    ExpiresIn=expiration
                )
                return {
                    'operation': 'put',
                    'url': url
                }
                
            elif operation == 'multipart':
                # For files ≥ 100MB, use multipart upload
                if file_size and file_size < 104857600:  # < 100MB
                    raise ValueError("Multipart upload is only recommended for files ≥ 100MB")
                
                # Create multipart upload
                response = self.s3_client.create_multipart_upload(
                    Bucket=self.bucket_name,
                    Key=key,
                    ContentType=content_type,
                    Metadata=metadata or {}
                )
                
                upload_id = response['UploadId']
                
                # Generate pre-signed URL for the first part
                part_url = self.s3_client.generate_presigned_url(
                    'upload_part',
                    Params={
                        'Bucket': self.bucket_name,
                        'Key': key,
                        'UploadId': upload_id,
                        'PartNumber': 1
                    },
                    ExpiresIn=expiration
                )
                
                return {
                    'operation': 'multipart',
                    'upload_id': upload_id,
                    'part_url': part_url,
                    'key': key
                }
                
            else:
                raise ValueError(f"Unsupported operation: {operation}")
                
        except Exception as e:
            logger.error(f"Error generating {operation} URL: {str(e)}")
            raise

    def complete_multipart_upload(self, key: str, upload_id: str, parts: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Complete a multipart upload.
        
        Args:
            key: The S3 object key
            upload_id: The multipart upload ID
            parts: List of parts with their ETags and part numbers
            
        Returns:
            Dict[str, Any]: Information about the completed upload
            
        Raises:
            Exception: If completion fails
        """
        try:
            # Sort parts by part number
            sorted_parts = sorted(parts, key=lambda x: x['PartNumber'])
            
            # Complete the multipart upload
            response = self.s3_client.complete_multipart_upload(
                Bucket=self.bucket_name,
                Key=key,
                UploadId=upload_id,
                MultipartUpload={'Parts': sorted_parts}
            )
            
            return {
                'location': response['Location'],
                'etag': response['ETag']
            }
            
        except Exception as e:
            logger.error(f"Error completing multipart upload: {str(e)}")
            raise

    def abort_multipart_upload(self, key: str, upload_id: str) -> None:
        """
        Abort a multipart upload.
        
        Args:
            key: The S3 object key
            upload_id: The multipart upload ID
            
        Raises:
            Exception: If abort fails
        """
        try:
            self.s3_client.abort_multipart_upload(
                Bucket=self.bucket_name,
                Key=key,
                UploadId=upload_id
            )
        except Exception as e:
            logger.error(f"Error aborting multipart upload: {str(e)}")
            raise

    def file_exists(self, key: str) -> bool:
        """
        Check if a file exists in S3.
        
        Args:
            key: The S3 object key
            
        Returns:
            bool: True if the file exists, False otherwise
        """
        try:
            self.s3_client.head_object(
                Bucket=self.bucket_name,
                Key=key
            )
            return True
        except ClientError as e:
            if e.response['Error']['Code'] == '404':
                return False
            raise
        except Exception as e:
            logger.error(f"Error checking file existence: {str(e)}")
            raise

    def get_file_metadata(self, key: str) -> Dict[str, Any]:
        """
        Get metadata for a file in S3.
        
        Args:
            key: S3 object key
            
        Returns:
            Dict containing file metadata including:
                - content_type: MIME type of the file
                - size: File size in bytes
                - last_modified: Last modified timestamp
                - e_tag: S3 ETag of the file
                - custom_metadata: Any custom metadata attached to the file
                
        Raises:
            FileNotFoundError: If the file doesn't exist
            ClientError: If access is denied
        """
        try:
            # Get object metadata
            response = self.s3_client.head_object(
                Bucket=self.bucket_name,
                Key=key
            )
            
            # Extract custom metadata (all metadata keys that don't start with 'x-amz-')
            custom_metadata = {
                k: v for k, v in response.get('Metadata', {}).items()
                if not k.startswith('x-amz-')
            }
            
            return {
                'content_type': response.get('ContentType', 'application/octet-stream'),
                'size': response.get('ContentLength', 0),
                'last_modified': response.get('LastModified').isoformat(),
                'e_tag': response.get('ETag', '').strip('"'),
                'custom_metadata': custom_metadata
            }
            
        except ClientError as e:
            if e.response['Error']['Code'] == '404':
                logger.error(f"File not found: {key} in bucket {self.bucket_name}")
                raise FileNotFoundError(f"The file {key} does not exist in bucket {self.bucket_name}")
            else:
                logger.error(f"Error getting file metadata: {str(e)}")
                raise
        except Exception as e:
            logger.error(f"Error getting file metadata: {str(e)}")
            raise