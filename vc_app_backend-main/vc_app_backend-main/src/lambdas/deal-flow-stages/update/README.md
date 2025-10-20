# Update Deal Flow Stages Lambda

## Purpose
This Lambda function handles the bulk update of deal flow stages, allowing for both name changes and reordering of stages within the pipeline. It ensures data consistency and maintains the sequential nature of display orders.

## Specific Aspects
1. **Authentication & Authorization**
   - Validates user authentication using Frontegg
   - Ensures the user belongs to the requesting organization

2. **Input Validation**
   - Validates stage IDs exist and have positive display orders
   - Ensures stage names are unique within the organization (case-insensitive)
   - Checks for duplicate stage names in the request
   - Validates display orders are non-negative

3. **Stage Updates**
   - Supports updating stage names
   - Handles display order changes with automatic reordering
   - When a stage's order changes:
     - Shifts intermediate stages up or down as needed
     - Maintains sequential display orders
     - Ensures no gaps in the ordering

4. **Data Consistency**
   - All updates are performed in a single transaction
   - Rolls back changes if any part of the update fails
   - Maintains referential integrity

5. **Response**
   - Returns all updated stages with their new values
   - Includes success/error messages
   - Handles validation errors with appropriate status codes 