# File Management System

This directory contains the Lambda functions that handle file operations for the Venture Connect application. The system provides a complete file lifecycle management solution including upload, storage, preview generation, retrieval, and deletion.

## Overview

The file management system is built around AWS Lambda functions that interact with S3 for storage, RDS for metadata, and CloudConvert for preview generation. The system supports secure file uploads, automatic preview generation for supported file types, and controlled access through organization-based permissions.

## Directory Structure

```
src/lambdas/files/
├── initiate-upload-file/     # Step 1: Generate pre-signed upload URLs
├── create-file-record/       # Step 2: Create database records after upload
├── initiate-create-file-preview/  # Step 3: Generate file previews
├── show-preview/             # Generate pre-signed URLs for file previews
├── initiate-download-file/   # Generate pre-signed URLs for file downloads
└── delete/                   # Delete files and cleanup S3 folders
```

## File Creation Process

The file creation process is split into three sequential steps that ensure data integrity and provide a smooth user experience:

### 1. Initiate Upload File (`initiate-upload-file/`)

**Purpose**: Generates pre-signed URLs for secure file uploads to S3.

**Trigger**: Direct API call from frontend
**Input**: File metadata (filename, content_type, file_size)
**Output**: Pre-signed upload URL and file record details

**Process**:
1. Validates user authentication and organization permissions
2. Validates file metadata (size, type, filename)
3. Generates a unique file ID
4. Creates pre-signed S3 upload URL with appropriate permissions
5. Returns upload URL and file metadata to client

**Key Features**:
- Secure pre-signed URLs with expiration
- File size and type validation
- Organization-based access control
- UUID-based file identification

### 2. Create File Record (`create-file-record/`)

**Purpose**: Creates database records after successful file upload to S3.

**Trigger**: S3 event notification (automatic after upload completion)
**Input**: S3 event data with file details
**Output**: Database record creation and preview initiation

**Process**:
1. Receives S3 upload completion event
2. Extracts file metadata from S3 event
3. Creates file record in database with metadata
4. Checks if file is eligible for preview generation
5. If eligible, triggers the preview generation process

**Key Features**:
- Event-driven processing
- Automatic database record creation
- Preview eligibility checking
- Error handling for failed uploads

### 3. Initiate Create File Preview (`initiate-create-file-preview/`)

**Purpose**: Generates preview versions of uploaded files using CloudConvert.

**Trigger**: Invoked by create-file-record Lambda (automatic)
**Input**: File details and S3 location
**Output**: CloudConvert job initiation and preview file generation

**Process**:
1. Validates file type for preview eligibility
2. Generates pre-signed URLs for original file access
3. Creates CloudConvert job with conversion parameters
4. Configures preview file storage location
5. Updates database with conversion job details

**Key Features**:
- Support for multiple file formats (PDF, images, documents)
- CloudConvert integration for high-quality previews
- Asynchronous processing
- Job tracking and status updates

## File Operations

### Show Preview (`show-preview/`)

**Purpose**: Generates pre-signed URLs for viewing file previews.

**Functionality**:
- Fetches preview file path from database
- Generates pre-signed URLs for preview file viewing
- Enforces organization-based access control
- Returns minimal response with preview URL

**API Endpoint**: `GET /files/{fileId}/preview`

**Response**:
```json
{
  "file_id": "uuid",
  "preview_url": "https://s3.amazonaws.com/...",
  "file_type": "application/pdf",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**Error Handling**:
- Returns 404 if file not found or preview not available
- Returns 401/403 for authentication/authorization issues

### Initiate Download File (`initiate-download-file/`)

**Purpose**: Generates pre-signed URLs for downloading original files.

**Functionality**:
- Fetches original file path from database
- Generates pre-signed URLs for original file download
- Enforces organization-based access control
- Returns complete file metadata with download URL

**API Endpoint**: `GET /files/{fileId}/download`

**Response**:
```json
{
  "file_id": "uuid",
  "download_url": "https://s3.amazonaws.com/...",
  "file_type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "file_size": 1024000,
  "created_at": "2024-01-01T00:00:00Z"
}
```

**Key Features**:
- Returns original file type and size
- Includes file size for download progress tracking
- Time-limited secure URLs (1 hour expiration)
- Organization-based access control

### Delete File (`delete/`)

**Purpose**: Deletes files by removing both database records and entire S3 file folders.

**Functionality**:
- Validates file ownership and existence
- Deletes entire UUID folder from S3 (includes original and preview files)
- Removes file record from database
- Provides detailed deletion status
- Enforces organization-based access control

**API Endpoint**: `DELETE /files/{fileId}`

**Response**:
```json
{
  "file_id": "uuid",
  "deleted": true,
  "s3_deletion_success": true,
  "database_deletion_success": true
}
```

**Key Features**:
- **Folder-based deletion**: Removes entire UUID directory from S3
- **Two-phase approach**: S3 cleanup first, then database removal
- **Comprehensive status**: Reports success/failure of both operations
- **Audit trail**: Detailed logging for compliance and debugging
- **Graceful degradation**: Continues with database cleanup even if S3 fails

## Security Features

- **Authentication**: All operations require valid user authentication via Frontegg
- **Authorization**: Organization-based access control ensures users can only access their organization's files
- **Pre-signed URLs**: Temporary, secure URLs for S3 operations with configurable expiration
- **Input Validation**: Comprehensive validation of file metadata and user permissions
- **Audit Trail**: Database records track file operations and metadata changes

## Error Handling

The system implements comprehensive error handling:

- **400 Bad Request**: Invalid input parameters or malformed requests
- **401 Unauthorized**: Missing or invalid authentication
- **403 Forbidden**: Insufficient permissions for the requested operation
- **404 Not Found**: File or organization not found
- **500 Internal Server Error**: S3, database, or CloudConvert service errors

## Environment Variables

Each Lambda function requires the following environment variables:

- `BUCKET_NAME`: S3 bucket for file storage
- `AWS_REGION`: AWS region for services
- `DB_SECRET_NAME`: AWS Secrets Manager secret name for database credentials
- `CLOUDCONVERT_API_KEY`: CloudConvert API key for preview generation (preview function only)

## Dependencies

- **AWS Services**: S3, RDS, Lambda, Secrets Manager
- **External Services**: CloudConvert for file preview generation
- **Custom Modules**: 
  - `vc.utils`: Authentication and utility functions
  - `vc.dataservices`: Database connection management
  - `vc.models`: Database model definitions

## File Storage Structure

Files are stored in S3 with the following structure:
```
bucket-name/
└── organizations/
    └── {organization_id}/
        └── files/
            └── {file_id}/
                ├── original_filename.ext
                └── preview_filename.pdf (if applicable)
```

## Supported File Types

### Upload Support
- Documents: PDF, DOC, DOCX, TXT, RTF
- Images: JPG, JPEG, PNG, GIF, BMP, TIFF
- Spreadsheets: XLS, XLSX, CSV
- Presentations: PPT, PPTX
- Archives: ZIP, RAR (metadata only)

### Preview Generation Support
- PDF documents
- Microsoft Office documents (DOC, DOCX, XLS, XLSX, PPT, PPTX)
- Image files (JPG, PNG, GIF, BMP, TIFF)
- Text files (TXT, RTF)

## Monitoring and Logging

All Lambda functions include comprehensive logging for:
- Request/response tracking
- Error conditions and stack traces
- Performance metrics
- Security events (authentication failures, unauthorized access attempts)
- File operation audit trails

## Future Enhancements

- **Virus Scanning**: Integration with AWS GuardDuty or third-party antivirus
- **File Versioning**: Support for multiple versions of the same file
- **Bulk Operations**: Batch upload and download capabilities
- **Advanced Previews**: Video and audio file preview support
- **Content Search**: Full-text search within document contents
- **Retention Policies**: Automated file archival and deletion based on policies 