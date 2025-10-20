# IAM Management Scripts

This directory contains scripts for managing and analyzing AWS Identity and Access Management (IAM) resources.

## Available Scripts

### get_role_policies.py

A Python script that retrieves all IAM roles and their attached policies (both inline and managed) from an AWS account.

#### Features
- Retrieves all IAM roles in the account
- For each role, gets:
  - Inline policies and their policy documents
  - Managed policies and their policy documents
- Outputs results in JSON format
- Handles pagination for large numbers of roles
- Includes error handling and proper exit codes

#### Output Format
The script outputs a JSON array of role objects, where each object contains:
```json
{
  "RoleName": "example-role",
  "RoleArn": "arn:aws:iam::123456789012:role/example-role",
  "AttachedPolicies": [
    {
      "PolicyName": "inline-policy-name",
      "PolicyType": "Inline",
      "PolicyDocument": {
        "Version": "2012-10-17",
        "Statement": [...]
      }
    },
    {
      "PolicyName": "managed-policy-name",
      "PolicyType": "Managed",
      "PolicyArn": "arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess",
      "PolicyDocument": {
        "Version": "2012-10-17",
        "Statement": [...]
      }
    }
  ]
}
```

## Prerequisites

1. Python 3.6 or higher
2. AWS CLI configured with appropriate credentials
3. Required Python packages:
   - boto3
   - typing (included in Python 3.5+ standard library)

## Setup

1. Ensure AWS credentials are configured:
   ```bash
   # Option 1: Using AWS CLI
   aws configure
   
   # Option 2: Environment variables
   export AWS_ACCESS_KEY_ID=your_access_key
   export AWS_SECRET_ACCESS_KEY=your_secret_key
   export AWS_REGION=your_region
   ```

2. Install required Python packages:
   ```bash
   pip install boto3
   ```

3. Make the script executable:
   ```bash
   chmod +x get_role_policies.py
   ```

## Usage

### Basic Usage
```bash
./get_role_policies.py
```

### Output to File
```bash
./get_role_policies.py > role_policies.json
```

### Using with AWS CLI
```bash
# Get roles and policies for a specific profile
AWS_PROFILE=myprofile ./get_role_policies.py

# Get roles and policies for a specific region
AWS_REGION=us-west-2 ./get_role_policies.py
```

## Error Handling

The script includes error handling for common issues:
- AWS credential issues
- Permission problems
- Network connectivity issues
- Invalid policy documents

Errors are written to stderr and the script exits with a non-zero status code.

## Security Considerations

1. The script requires IAM permissions to:
   - `iam:ListRoles`
   - `iam:ListRolePolicies`
   - `iam:GetRolePolicy`
   - `iam:ListAttachedRolePolicies`
   - `iam:GetPolicy`
   - `iam:GetPolicyVersion`

2. Consider using a role with least privilege access when running this script.

3. Be cautious when storing the output, as it may contain sensitive information.

## Troubleshooting

Common issues and solutions:

1. **Permission Denied**
   - Ensure your AWS credentials have the necessary IAM permissions
   - Check if you're using the correct AWS profile

2. **No Roles Found**
   - Verify you're in the correct AWS account
   - Check if you have permission to list roles

3. **Invalid JSON Output**
   - Ensure you're using Python 3.6 or higher
   - Check if the AWS credentials are valid

## Contributing

Feel free to submit issues and enhancement requests! 