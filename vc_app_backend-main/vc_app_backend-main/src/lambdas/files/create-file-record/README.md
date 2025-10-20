# Create File Record Lambda

This Lambda function creates a new file record in the database when a file is uploaded to S3.

## Functionality

- Creates a new file record in the database with metadata about the uploaded file
- Handles the S3 event triggers
- Validates file metadata and organization permissions
- If eligible, invokes a lambda to create a file preview
- Returns the created file record details

## Request Format

**NOTE**: This has no API endpoint to invoke.  Only invoked by event trigger.

### API Request
```json
{
    "file_id": "uuid",
    "organization_id": "uuid",
    "s3_key": "organizations/{org_id}/files/{file_id}",
    "content_type": "mime/type",
    "file_size": 12345
}
```

## Response Format

```json
{
    "statusCode": 200,
    "body": {
        "message": "File record created successfully",
        "file_id": "uuid",
        "filepath_original": "organizations/{org_id}/files/{file_id}",
        "organization_id": "uuid",
        "file_type": "mime/type",
        "file_size": 12345
    }
}
```

## Flow

1. **Event Processing**
   - Receives either an API request or S3 event
   - Extracts file details (file_id, organization_id, s3_key, content_type, file_size)

2. **Validation**
   - Validates required fields are present
   - Checks if file_id is a valid UUID
   - Verifies organization exists and user has access

3. **Database Operation**
   - Creates new file record in database
   - Sets initial status and metadata
   - Commits transaction

4. **Invoke Create Preview Operation**
   - Checks whether the file is eligible for preview
   - If the above is true, invoke lambda function to do this

4. **Response**
   - Returns success response with file details
   - Returns error response if validation or database operation fails

## Error Handling

- Returns 400 for invalid requests
- Returns 404 if organization not found
- Returns 403 if user lacks organization access
- Returns 500 for database or other internal errors 