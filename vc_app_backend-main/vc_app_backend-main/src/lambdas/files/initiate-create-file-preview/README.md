# Initiate Create File Preview Lambda

This Lambda function initiates the creation of a preview version of an uploaded file using CloudConvert.

## Functionality

- Generates pre-signed URLs for S3 file access
- Creates a CloudConvert job for file conversion
- Updates the file record with preview path and job ID
- Handles both direct API calls and S3 event triggers
- Validates file type and conversion eligibility

## Request Format

**NOTE**: This has no API endpoint to invoke.

### API Request

```json
{
    "file_id": "uuid",
    "organization_id": "uuid",
    "s3_key": "organizations/{org_id}/files/{file_id}",
    "content_type": "mime/type"
}
```

## Response Format

```json
{
    "statusCode": 200,
    "body": {
        "message": "File record updated and conversion initiated",
        "file_id": "uuid",
        "job_id": "cloudconvert-job-id",
        "conversion_status": "pending"
    }
}
```

## Flow

1. **Request Processing**
   - Receives request with file details
   - Extracts file metadata (file_id, organization_id, s3_key, content_type)

2. **Validation**
   - Validates required fields are present
   - Checks if file type is eligible for conversion
   - Verifies file exists in S3

3. **S3 Operations**
   - Generates pre-signed URL for original file download
   - Generates pre-signed URL for preview file upload
   - Sets appropriate content type and metadata

4. **CloudConvert Job Creation**
   - Creates CloudConvert job with import/convert/export tasks
   - Configures job with pre-signed URLs
   - Sets appropriate conversion parameters

5. **Response**
   - Returns success response with job details
   - Returns error response if operations fail

## Error Handling

- Returns 400 for invalid requests
- Returns 404 if file not found
- Returns 500 for S3, CloudConvert, or other internal errors

## Notes

- Only certain file types are eligible for conversion (defined in constants)
- Preview files are stored in the same S3 bucket with modified extension
- CloudConvert job status can be tracked using the returned job_id 