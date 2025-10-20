#!/usr/bin/env python3

import boto3
import json
from typing import Dict, List

def get_role_policies() -> List[Dict]:
    """
    Retrieves all IAM roles and their attached policies.
    
    Returns:
        List[Dict]: A list of dictionaries containing role names and their attached policies
    """
    iam = boto3.client('iam')
    roles_policies = []

    # Get all roles
    roles = iam.list_roles()
    
    for role in roles['Roles']:
        role_name = role['RoleName']
        print(f"Getting policy for role: {role_name}")
        attached_policies = []
        
        # Get inline policies
        inline_policies = iam.list_role_policies(RoleName=role_name)
        for policy_name in inline_policies['PolicyNames']:
            
            policy_document = iam.get_role_policy(
                RoleName=role_name,
                PolicyName=policy_name
            )
            attached_policies.append({
                'PolicyName': policy_name,
                'PolicyType': 'Inline',
                'PolicyDocument': policy_document['PolicyDocument']
            })
        
        # Get managed policies
        managed_policies = iam.list_attached_role_policies(RoleName=role_name)
        for policy in managed_policies['AttachedPolicies']:
            policy_arn = policy['PolicyArn']
            policy_version = iam.get_policy(PolicyArn=policy_arn)['Policy']['DefaultVersionId']
            policy_document = iam.get_policy_version(
                PolicyArn=policy_arn,
                VersionId=policy_version
            )['PolicyVersion']['Document']
            
            attached_policies.append({
                'PolicyName': policy['PolicyName'],
                'PolicyType': 'Managed',
                'PolicyArn': policy_arn,
                'PolicyDocument': policy_document
            })
        
        roles_policies.append({
            'RoleName': role_name,
            'RoleArn': role['Arn'],
            'AttachedPolicies': attached_policies
        })
    
    return roles_policies

def main():
    with open('current-roles.json', 'w') as f:
        try:
            roles_policies = get_role_policies()
            f.write(json.dumps(roles_policies, indent=2, default=str))
        except Exception as e:
            print(f"Error: {str(e)}", file=sys.stderr)
            sys.exit(1)

if __name__ == "__main__":
    import sys
    main() 