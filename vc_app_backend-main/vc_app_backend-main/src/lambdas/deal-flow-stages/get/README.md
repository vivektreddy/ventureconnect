# Get Deal Flow Stages Lambda

## Purpose
This Lambda function retrieves all deal flow stages for an organization, ordered by their display order. It only returns stages with non-negative display orders, effectively excluding special stages like the backlog.

## Specific Aspects
1. **Authentication & Authorization**
   - Validates user authentication using Frontegg
   - Ensures the user belongs to the requesting organization

2. **Data Filtering**
   - Only returns stages with `display_order >= 0`
   - Orders stages by their display order
   - Filters by organization ID

3. **Response Structure**
   - Returns an array of stage objects
   - Each stage includes:
     - `id`: The stage's unique identifier
     - `stage_name`: The name of the stage
     - `display_order`: The stage's position in the pipeline

4. **Error Handling**
   - Handles database errors gracefully
   - Returns appropriate error messages and status codes
   - Ensures database sessions are properly closed 