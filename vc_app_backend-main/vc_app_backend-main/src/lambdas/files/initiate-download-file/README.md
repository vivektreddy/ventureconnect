# Download File Lambda Function

This Lambda function generates pre-signed URLs for downloading original files stored in S3.

## Functionality

- Retrieves file information from the database
- Generates secure pre-signed URLs for original file download
- Enforces organization-based access control
- Returns original file metadata along with download URL

## Common Folder Usage

This function follows the **Check Common Folder Before Lambda Function Changes** rule by utilizing shared utilities:

### ✅ **Common Modules Used:**

- **`vc.storage.S3OrganizationStorage`** - For S3 operations instead of direct boto3
- **`vc.utils.FronteggHandler`** - For authentication and response handling
- **`vc.utils.SecretsManager`** - For AWS secrets management
- **`vc.utils.constants`** - For shared constants (imported for future use)
- **`vc.dataservices.DatabaseConnector`** - For database connections
- **`vc.models.File`** - For database model definitions

### 🔧 **Design Decisions:**

1. **Uses S3OrganizationStorage** instead of direct boto3 S3 operations
2. **Constants defined** for default values (`DEFAULT_URL_EXPIRATION`)
3. **Clean imports** - only imports what's needed from common folder
4. **Consistent patterns** - follows same structure as show-preview function
5. **Original file focus** - specifically designed for downloading original files, not previews

## Request Format

**API Endpoint**: `GET /files/{fileId}/download`

**Path Parameters**:
- `fileId` (required): UUID of the file to download

## Response Format

### Success Response (200)
```json
{
  "file_id": "uuid",
  "download_url": "https://s3.amazonaws.com/bucket/path/to/original-file.docx",
  "file_type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "file_size": 1024000,
  "created_at": "2024-01-01T00:00:00Z"
}
```

**Note**: The `file_type` field returns the **original** file type, and the `download_url` points to the original file in S3, not any preview version.

### Error Responses

**404 - File Not Found**
```json
{
  "message": "File not found"
}
```

**404 - Original File Not Available**
```json
{
  "message": "Original file not available"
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
   - Checks if original file path exists

4. **URL Generation**
   - Uses `S3OrganizationStorage` to generate secure pre-signed URL
   - Sets appropriate expiration time (1 hour default)
   - Targets the `filepath_original` from database

5. **Response**
   - Returns download URL with complete file metadata
   - Includes file size for download progress tracking
   - Handles errors gracefully with appropriate HTTP status codes

## Security Features

- **Authentication Required**: All requests must include valid user authentication
- **Organization Isolation**: Users can only download files from their organization
- **Time-Limited URLs**: Pre-signed URLs expire after 1 hour
- **Input Validation**: File ID format validation and existence checks
- **Original File Access**: Only provides access to original files, not derived content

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

- **ValueError**: File not found or original file not available → 404 response
- **Authentication Errors**: Invalid or missing auth → 401 response
- **Database Errors**: Connection or query failures → 500 response
- **S3 Errors**: URL generation failures → 500 response

## Constants

```python
DEFAULT_URL_EXPIRATION = 3600  # 1 hour in seconds
```

## Comparison with Show Preview Function

| Feature | Download Function | Show Preview Function |
|---------|------------------|----------------------|
| **Target File** | Original file (`filepath_original`) | Preview file (`filepath_preview`) |
| **File Type** | Original MIME type | Preview MIME type (mapped) |
| **Use Case** | File download | File viewing/preview |
| **Response Size** | Includes file size | Minimal response |
| **URL Purpose** | Download with proper filename | View in browser |

## Best Practices Demonstrated

1. **Code Reuse**: Leverages common folder utilities instead of duplicating functionality
2. **Error Handling**: Comprehensive error handling with appropriate HTTP status codes
3. **Security**: Organization-based access control and time-limited URLs
4. **Documentation**: Clear function documentation and type hints
5. **Logging**: Structured logging for debugging and monitoring
6. **Resource Management**: Proper database session cleanup in finally block
7. **Separation of Concerns**: Focused specifically on download functionality

## Usage Examples

### Frontend Integration
```javascript
// Get download URL
const response = await fetch(`/api/files/${fileId}/download`, {
  headers: { 'Authorization': `Bearer ${token}` }
});

const { download_url, file_type, file_size } = await response.json();

// Trigger download
const link = document.createElement('a');
link.href = download_url;
link.download = 'filename'; // Optional: specify filename
link.click();
```

### Mobile App Integration
```javascript
// Get download URL and metadata
const { download_url, file_size } = await getDownloadInfo(fileId);

// Download with progress tracking
const response = await fetch(download_url);
const reader = response.body.getReader();
// Use file_size for progress calculation
```

## Future Enhancements

- **Download Analytics**: Track download counts and access patterns
- **Virus Scanning**: Integrate antivirus scanning before download URL generation
- **Custom Expiration**: Allow clients to specify URL expiration time
- **Bandwidth Throttling**: Implement download speed limiting for large files
- **Download Resume**: Support for resumable downloads using HTTP range requests
- **Filename Preservation**: Include original filename in response or URL metadata 