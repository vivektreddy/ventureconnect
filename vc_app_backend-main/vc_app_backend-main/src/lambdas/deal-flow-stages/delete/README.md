# Delete Deal Flow Stage Lambda

## Purpose
This Lambda function handles the deletion of a deal flow stage, including moving any associated deal cards to the backlog and maintaining the sequential order of remaining stages.

## Specific Aspects
1. **Authentication & Authorization**
   - Validates user authentication using Frontegg
   - Ensures the user belongs to the requesting organization

2. **Pre-deletion Validation**
   - Verifies the stage exists
   - Ensures the stage has a positive display order
   - Prevents deletion of special stages (display order ≤ 0)

3. **Deal Card Management**
   - Moves all deal cards from the deleted stage to the backlog
   - Uses the backlog stage (display_order = -1)
   - Maintains data integrity by preserving deal card relationships

4. **Display Order Management**
   - Shifts back display orders of subsequent stages
   - Maintains sequential ordering without gaps
   - Updates are performed atomically

5. **Transaction Safety**
   - All operations (card movement, stage deletion, order updates) are performed in a single transaction
   - Rolls back all changes if any operation fails
   - Ensures database consistency

6. **Response**
   - Returns a success message upon completion
   - Handles errors with appropriate status codes
   - Provides clear error messages for validation failures 