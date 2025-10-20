# Initiate Upload File Lambda

This Lambda function generates pre-signed URLs for file uploads to S3 and creates a file record in the database.

## Functionality

- Generates pre-signed URLs for S3 file uploads
- Creates a file record in the database
- Handles both direct API calls and S3 event triggers
- Validates file metadata and organization permissions
- Returns the pre-signed URL and file record details

## Request Format

### API Request
```json
{
    "filename": "uuid",
    "content_type": "mime/type",
    "file_size": 12345
}
```

## Response Format

```json
{
    "statusCode": 200,
    "body": {
        "message": "Upload URL generated successfully",
        "file_id": "uuid",
        "upload_url": "https://s3.amazonaws.com/...",
        "filepath_original": "organizations/{org_id}/files/{file_id}",
        "organization_id": "uuid",
        "file_type": "mime/type",
        "file_size": 12345
    }
}
```

## Flow

1. **Request Processing**
   - Receives API request with file details
   - Extracts file metadata (file_id, organization_id, content_type, file_size)

2. **Validation**
   - Validates required fields are present
   - Checks if file_id is a valid UUID
   - Verifies organization exists and user has access
   - Validates file size and content type

3. **S3 Operations**
   - Generates pre-signed URL for file upload
   - Sets appropriate content type and metadata
   - Configures URL expiration time

4. **Database Operation**
   - Creates new file record in database
   - Sets initial status and metadata
   - Commits transaction

5. **Response**
   - Returns success response with upload URL and file details
   - Returns error response if validation or operations fail

## Error Handling

- Returns 400 for invalid requests
- Returns 404 if organization not found
- Returns 403 if user lacks organization access
- Returns 500 for S3 or database errors 