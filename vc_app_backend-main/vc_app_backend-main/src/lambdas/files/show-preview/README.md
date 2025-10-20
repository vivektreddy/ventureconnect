# Show Preview Lambda Function

This Lambda function generates pre-signed URLs for viewing file previews stored in S3.

## Functionality

- Retrieves file preview information from the database
- Generates secure pre-signed URLs for preview file access
- Enforces organization-based access control
- Returns minimal response focused on preview functionality

## Common Folder Usage

This function follows the **Check Common Folder Before Lambda Function Changes** rule by utilizing shared utilities:

### ✅ **Common Modules Used:**

- **`vc.storage.S3OrganizationStorage`** - For S3 operations instead of direct boto3
- **`vc.utils.FronteggHandler`** - For authentication and response handling
- **`vc.utils.SecretsManager`** - For AWS secrets management
- **`vc.utils.constants`** - For file type mapping (CONVERTIBLE_TYPES_TABLE, FILE_TYPE_TO_MIME_TYPE_TABLE)
- **`vc.dataservices.DatabaseConnector`** - For database connections
- **`vc.models.File`** - For database model definitions

### 🔧 **Improvements Made:**

1. **Replaced direct boto3 S3 operations** with `S3OrganizationStorage.generate_upload_url()`
2. **Added constants** for default values (`DEFAULT_URL_EXPIRATION`)
3. **Added preview file type mapping** using `constants.CONVERTIBLE_TYPES_TABLE` and `constants.FILE_TYPE_TO_MIME_TYPE_TABLE`
4. **Removed unused imports** (`boto3`, `datetime`, `timedelta`)
5. **Simplified function signature** by removing bucket parameter (handled by S3OrganizationStorage)

## Request Format

**API Endpoint**: `GET /files/{fileId}/preview`

**Path Parameters**:
- `fileId` (required): UUID of the file to get preview for

## Response Format

### Success Response (200)
```json
{
  "file_id": "uuid",
  "preview_url": "https://s3.amazonaws.com/bucket/path/to/preview.pdf",
  "file_type": "application/pdf",
  "original_file_type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**Note**: The `file_type` field returns the **preview** file type (e.g., `application/pdf` for converted documents), while `original_file_type` contains the original file type (e.g., `application/vnd.openxmlformats-officedocument.wordprocessingml.document` for a DOCX file).

### Error Responses

**404 - File Not Found**
```json
{
  "message": "File not found"
}
```

**404 - Preview Not Available**
```json
{
  "message": "Preview not available for this file"
}
```

**401 - Unauthorized**
```json
{
  "message": "User is not authenticated"
}
```

**400 - Bad Request**
```json
{
  "message": "File ID is required"
}
```

## Flow

1. **Authentication & Authorization**
   - Validates user authentication via Frontegg
   - Extracts organization ID from authentication context

2. **Input Validation**
   - Validates file ID is present in path parameters
   - Converts file ID to UUID format

3. **Database Query**
   - Retrieves file record from database
   - Validates file belongs to user's organization
   - Checks if preview file path exists

4. **URL Generation**
   - Uses `S3OrganizationStorage` to generate secure pre-signed URL
   - Sets appropriate expiration time (1 hour default)
   - **File Type Mapping**: Determines preview file type from original file type using constants

5. **Response**
   - Returns minimal response with preview URL and metadata
   - **Returns preview file type**, not original file type
   - Includes both preview and original file types for client reference
   - Handles errors gracefully with appropriate HTTP status codes

## Security Features

- **Authentication Required**: All requests must include valid user authentication
- **Organization Isolation**: Users can only access files from their organization
- **Time-Limited URLs**: Pre-signed URLs expire after 1 hour
- **Input Validation**: File ID format validation and existence checks

## Environment Variables

- `BUCKET_NAME`: S3 bucket name for file storage
- `AWS_REGION`: AWS region (default: us-east-1)
- `DB_SECRET_NAME`: AWS Secrets Manager secret name for database credentials

## Dependencies

- **AWS Services**: S3 (via S3OrganizationStorage), RDS, Secrets Manager
- **Common Modules**: All S3, database, and authentication operations use shared utilities
- **External Libraries**: None (all AWS operations abstracted through common modules)

## Error Handling

The function implements comprehensive error handling:

- **ValueError**: File not found or preview not available → 404 response
- **Authentication Errors**: Invalid or missing auth → 401 response
- **Database Errors**: Connection or query failures → 500 response
- **S3 Errors**: URL generation failures → 500 response

## Constants

```python
DEFAULT_URL_EXPIRATION = 3600  # 1 hour in seconds
```

## Best Practices Demonstrated

1. **Code Reuse**: Leverages common folder utilities instead of duplicating functionality
2. **Error Handling**: Comprehensive error handling with appropriate HTTP status codes
3. **Security**: Organization-based access control and time-limited URLs
4. **Documentation**: Clear function documentation and type hints
5. **Logging**: Structured logging for debugging and monitoring
6. **Resource Management**: Proper database session cleanup in finally block

## Future Enhancements

- **Caching**: Add URL caching to reduce S3 API calls
- **File Type Validation**: Validate that preview files are appropriate types
- **Analytics**: Track preview access for usage statistics
- **Custom Expiration**: Allow clients to specify URL expiration time

## File Type Mapping

The function uses constants from the common folder to determine the correct preview file type:

### **Conversion Logic**:
1. **Check if original file type is convertible** using `constants.CONVERTIBLE_TYPES_TABLE`
2. **Map to preview format** (e.g., 'pdf', 'jpg') 
3. **Convert to MIME type** using `constants.FILE_TYPE_TO_MIME_TYPE_TABLE`
4. **Fallback to original type** if no mapping exists (e.g., for images or PDFs)

### **Examples**:
- **DOCX** → Preview: `application/pdf`
- **XLSX** → Preview: `application/pdf` 
- **JPG** → Preview: `image/jpeg` (no conversion needed)
- **PDF** → Preview: `application/pdf` (no conversion needed)

This ensures clients receive the correct MIME type for the actual preview file, not the original file. 