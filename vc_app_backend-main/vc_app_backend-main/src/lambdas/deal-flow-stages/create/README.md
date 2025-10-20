# Create Deal Flow Stage Lambda

## Purpose
This Lambda function handles the creation of new deal flow stages within an organization. Deal flow stages represent different phases in the deal pipeline (e.g., "Inbound", "Screening", "Diligence", etc.).

## Specific Aspects
1. **Authentication & Authorization**
   - Validates user authentication using Frontegg
   - Ensures the user belongs to the requesting organization

2. **Input Validation**
   - Requires a `stage_name` in the request body
   - Validates that the stage name is not empty

3. **Display Order Management**
   - Automatically assigns the next available display order
   - If no stages exist, starts with display order 0
   - Otherwise, uses the highest existing display order + 1

4. **Database Operations**
   - Creates a new stage with a unique UUID
   - Associates the stage with the organization
   - Commits the transaction atomically

5. **Response**
   - Returns the created stage's ID, name, and display order
   - Includes a success message
   - Handles errors with appropriate status codes 