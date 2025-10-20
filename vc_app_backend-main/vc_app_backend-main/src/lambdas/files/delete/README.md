# Delete File Lambda Function

This Lambda function deletes files by removing both the database record and the entire file folder (UUID directory) from S3, ensuring complete cleanup of all related files.

## Functionality

- Retrieves file information from the database for validation
- Deletes the entire file folder (UUID directory) from S3
- Removes the file record from the database
- Enforces organization-based access control
- Provides detailed deletion status in response

## Common Folder Usage

This function follows the **Check Common Folder Before Lambda Function Changes** rule by utilizing shared utilities:

### ✅ **Common Modules Used:**

- **`vc.storage.S3OrganizationStorage`** - For S3 folder deletion instead of direct boto3
- **`vc.utils.FronteggHandler`** - For authentication and response handling
- **`vc.utils.SecretsManager`** - For AWS secrets management
- **`vc.utils.constants`** - For shared constants (imported for future use)
- **`vc.dataservices.DatabaseConnector`** - For database connections
- **`vc.models.File`** - For database model definitions

### 🔧 **Design Decisions:**

1. **Uses S3OrganizationStorage.delete_organization_directory()** instead of direct boto3 S3 operations
2. **Folder-based deletion** - Deletes entire UUID folder, not individual files
3. **Two-phase deletion** - S3 first, then database (with fallback handling)
4. **Comprehensive logging** - Tracks both S3 and database deletion status
5. **Clean imports** - Only imports what's needed from common folder

## File Structure Understanding

Files are stored in S3 with this structure:
```
organizations/{organization_id}/files/{file_id}/
├── original-filename.ext     # Original uploaded file
└── preview-filename.pdf      # Generated preview (if applicable)
```

The function deletes the entire `{file_id}/` folder, ensuring all related files are removed.

## Request Format

**API Endpoint**: `DELETE /files/{fileId}`

**Path Parameters**:
- `fileId` (required): UUID of the file to delete

## Response Format

### Success Response (200)
```json
{
  "file_id": "uuid",
  "deleted": true,
  "s3_deletion_success": true,
  "database_deletion_success": true
}
```

**Note**: Both S3 and database deletion status are reported. The operation is considered successful if the database record is deleted, even if S3 deletion encounters issues.

### Error Responses

**404 - File Not Found**
```json
{
  "message": "File not found"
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

**500 - Internal Server Error**
```json
{
  "message": "Internal server error: [details]"
}
```

## Flow

1. **Authentication & Authorization**
   - Validates user authentication via Frontegg
   - Extracts organization ID from authentication context

2. **Input Validation**
   - Validates file ID is present in path parameters
   - Converts file ID to UUID format

3. **Database Verification**
   - Retrieves file record from database
   - Validates file belongs to user's organization
   - Stores file info for logging and audit trail

4. **S3 Folder Deletion**
   - Constructs folder prefix: `organizations/{org_id}/files/{file_id}/`
   - Uses `S3OrganizationStorage.delete_organization_directory()`
   - Logs success/failure status

5. **Database Record Deletion**
   - Deletes file record from database
   - Commits transaction
   - Continues even if S3 deletion failed (with warning)

6. **Response**
   - Returns detailed status of both deletion operations
   - Provides audit information for tracking

## Security Features

- **Authentication Required**: All requests must include valid user authentication
- **Organization Isolation**: Users can only delete files from their organization
- **Input Validation**: File ID format validation and existence checks
- **Audit Trail**: Comprehensive logging of deletion operations
- **Graceful Degradation**: Database cleanup continues even if S3 fails

## Environment Variables

- `BUCKET_NAME`: S3 bucket name for file storage
- `AWS_REGION`: AWS region (default: us-east-1)
- `DB_SECRET_NAME`: AWS Secrets Manager secret name for database credentials

## Dependencies

- **AWS Services**: S3 (via S3OrganizationStorage), RDS, Secrets Manager
- **Common Modules**: All S3, database, and authentication operations use shared utilities
- **External Libraries**: None (all AWS operations abstracted through common modules)

## Error Handling

The function implements robust error handling:

- **ValueError**: File not found → 404 response
- **Authentication Errors**: Invalid or missing auth → 401 response
- **Database Errors**: Connection or query failures → 500 response
- **S3 Errors**: Logged as warnings, doesn't fail the entire operation
- **Transaction Management**: Proper rollback on database errors

## Deletion Strategy

### **Two-Phase Approach:**

1. **S3 Deletion First**: Removes all files from the folder
2. **Database Deletion Second**: Removes the record after S3 cleanup

### **Failure Handling:**

- **S3 Fails, DB Succeeds**: Warning logged, operation considered successful
- **S3 Succeeds, DB Fails**: Transaction rolled back, operation fails
- **Both Fail**: Error response with details

### **Why Folder Deletion:**

- **Complete Cleanup**: Removes both original and preview files
- **Atomic Operation**: S3 folder deletion is more reliable than individual file deletion
- **Simplified Logic**: No need to track individual file paths
- **Future-Proof**: Handles any additional files that might be added to the folder

## Best Practices Demonstrated

1. **Code Reuse**: Leverages common folder utilities instead of duplicating functionality
2. **Error Handling**: Comprehensive error handling with appropriate HTTP status codes
3. **Security**: Organization-based access control and input validation
4. **Documentation**: Clear function documentation and type hints
5. **Logging**: Structured logging for debugging and audit trails
6. **Resource Management**: Proper database session cleanup with rollback support
7. **Graceful Degradation**: Continues operation when possible despite partial failures

## Usage Examples

### Frontend Integration
```javascript
// Delete file
const response = await fetch(`/api/files/${fileId}`, {
  method: 'DELETE',
  headers: { 'Authorization': `Bearer ${token}` }
});

const result = await response.json();

if (result.deleted) {
  console.log('File deleted successfully');
  if (!result.s3_deletion_success) {
    console.warn('S3 cleanup may be incomplete');
  }
}
```

### Error Handling
```javascript
try {
  const response = await deleteFile(fileId);
  
  if (response.deleted) {
    // Update UI to remove file
    removeFileFromList(fileId);
  }
} catch (error) {
  if (error.status === 404) {
    console.log('File already deleted or not found');
  } else {
    console.error('Deletion failed:', error.message);
  }
}
```

## Audit and Logging

The function provides comprehensive logging for:

- **File Information**: Original file details before deletion
- **S3 Operations**: Folder deletion attempts and results
- **Database Operations**: Record deletion and transaction status
- **Error Conditions**: Detailed error messages and stack traces
- **Security Events**: Authentication failures and unauthorized access attempts

## Future Enhancements

- **Soft Delete**: Option to mark files as deleted instead of permanent removal
- **Batch Deletion**: Support for deleting multiple files in a single operation
- **Deletion Confirmation**: Two-step deletion process for important files
- **Retention Policies**: Automatic cleanup based on file age or organization policies
- **Audit Reports**: Detailed deletion history and statistics
- **Recovery Options**: Backup before deletion for potential recovery 