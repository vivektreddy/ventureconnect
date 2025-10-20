import unittest
import json
import os
import boto3
import pytest
from unittest.mock import patch, MagicMock, ANY
import uuid
from datetime import datetime

# Import the lambda function
from lambda_function import lambda_handler, validate_custom_fields, validate_users
from lambda_function import validate_files, create_deal_card, find_or_create_user, validate_data_type
from vc.test.models import MockDealFlowStage, MockDealCard, MockDealCardCustomField
from vc.test.models import MockDealCardFieldset, MockDealFile, MockUserDealInvolvement
from vc.test.models import MockUser, MockFile, MockUserContact
from vc.test.fixtures import secrets_manager, aws_credentials
from vc.models.enums import FieldDataType

## TODO: Come back to this

class TestLambdaFunction(unittest.TestCase):

    @patch('lambda_function.get_db_session')
    @patch('lambda_function.FronteggHandler')
    def test_lambda_handler_success(self, mock_frontegg, mock_get_db_session):
        """Test successful deal card creation through lambda_handler"""
        # Mock the return values
        deal_card_id = str(uuid.uuid4())
        user_id = str(uuid.uuid4())
        organization_id = str(uuid.uuid4())

        # Mock Frontegg handler
        mock_frontegg_instance = MagicMock()
        mock_frontegg_instance.is_authenticated.return_value = True
        mock_frontegg_instance.get_user.return_value = user_id
        mock_frontegg_instance.get_organization.return_value = organization_id
        mock_frontegg_instance.get_body.return_value = {
            'name': 'Test Company',
            'description': 'Test Description',
            'custom': {'field1': 'value1'},
            'users': [{'user_id': str(uuid.uuid4()), 'organization_id': organization_id}],
            'files': [str(uuid.uuid4())]
        }
        mock_frontegg.return_value = mock_frontegg_instance

        # Mock database session
        mock_session = MagicMock()
        mock_get_db_session.return_value = mock_session

        # Mock create_deal_card function
        with patch('lambda_function.create_deal_card') as mock_create_deal_card, \
                patch('lambda_function.validate_custom_fields') as mock_validate_custom_fields, \
                patch('lambda_function.validate_users') as mock_validate_users, \
                patch('lambda_function.validate_files') as mock_validate_files:
            mock_validate_custom_fields.return_value = True
            mock_validate_users.return_value = True
            mock_validate_files.return_value = True
            mock_create_deal_card.return_value = deal_card_id

            # Call lambda handler
            response = lambda_handler({}, {})

            # Verify response
            mock_frontegg_instance.success_response.assert_called_once_with(
                data={'id': deal_card_id},
                message='Deal card created successfully',
                status_code=201
            )

            # Verify validation functions were called
            mock_validate_custom_fields.assert_called_once_with(
                mock_session, organization_id, {'field1': 'value1'})
            mock_validate_users.assert_called_once()
            mock_validate_files.assert_called_once()
            mock_create_deal_card.assert_called_once_with(
                mock_session, organization_id, mock_frontegg_instance.get_body.return_value)

            # Verify the session was closed
            mock_session.close.assert_called_once()

    @patch('lambda_function.get_db_session')
    @patch('lambda_function.FronteggHandler')
    def test_lambda_handler_unauthenticated(self, mock_frontegg, mock_get_db_session):
        """Test unauthorized access handling in lambda_handler"""
        # Mock Frontegg handler for unauthenticated case
        mock_frontegg_instance = MagicMock()
        mock_frontegg_instance.is_authenticated.return_value = False
        mock_frontegg.return_value = mock_frontegg_instance

        # Call lambda handler
        lambda_handler({}, {})

        # Verify unauthorized response
        mock_frontegg_instance.unauthorized_response.assert_called_once_with(
            "User is not authenticated")

        # Verify no DB session was created
        mock_get_db_session.assert_not_called()

    @patch('lambda_function.get_db_session')
    @patch('lambda_function.FronteggHandler')
    def test_lambda_handler_missing_name(self, mock_frontegg, mock_get_db_session):
        """Test missing required name field"""
        # Mock Frontegg handler
        mock_frontegg_instance = MagicMock()
        mock_frontegg_instance.is_authenticated.return_value = True
        mock_frontegg_instance.get_body.return_value = {
            'description': 'Test Description',
        }
        mock_frontegg.return_value = mock_frontegg_instance

        # Call lambda handler
        lambda_handler({}, {})

        # Verify bad request response for missing name
        mock_frontegg_instance.bad_request_response.assert_called_once_with(
            "Field 'name' is required")

    @patch('lambda_function.get_db_session')
    @patch('lambda_function.FronteggHandler')
    def test_lambda_handler_missing_description(self, mock_frontegg, mock_get_db_session):
        """Test missing required description field"""
        # Mock Frontegg handler
        mock_frontegg_instance = MagicMock()
        mock_frontegg_instance.is_authenticated.return_value = True
        mock_frontegg_instance.get_body.return_value = {
            'name': 'Test Company',
        }
        mock_frontegg.return_value = mock_frontegg_instance

        # Call lambda handler
        lambda_handler({}, {})

        # Verify bad request response for missing description
        mock_frontegg_instance.bad_request_response.assert_called_once_with(
            "Field 'description' is required")

    @patch('lambda_function.get_db_session')
    @patch('lambda_function.FronteggHandler')
    def test_lambda_handler_invalid_custom_fields(self, mock_frontegg, mock_get_db_session):
        """Test handling of invalid custom fields"""
        # Mock Frontegg handler
        mock_frontegg_instance = MagicMock()
        mock_frontegg_instance.is_authenticated.return_value = True
        mock_frontegg_instance.get_body.return_value = {
            'name': 'Test Company',
            'description': 'Test Description',
            'custom': {'invalid_field': 'value'}
        }
        mock_frontegg.return_value = mock_frontegg_instance

        # Mock database session
        mock_session = MagicMock()
        mock_get_db_session.return_value = mock_session

        # Mock validate_custom_fields to return False (invalid)
        with patch('lambda_function.validate_custom_fields') as mock_validate:
            mock_validate.return_value = False

            # Call lambda handler
            lambda_handler({}, {})

            # Verify bad request response
            mock_frontegg_instance.bad_request_response.assert_called_once_with(
                "Invalid custom fields")

            # Verify session was closed
            mock_session.close.assert_called_once()

    @patch('lambda_function.get_db_session')
    @patch('lambda_function.FronteggHandler')
    def test_lambda_handler_database_error(self, mock_frontegg, mock_get_db_session):
        """Test handling of database errors"""
        # Mock Frontegg handler
        mock_frontegg_instance = MagicMock()
        mock_frontegg_instance.is_authenticated.return_value = True
        mock_frontegg_instance.get_body.return_value = {
            'name': 'Test Company',
            'description': 'Test Description'
        }
        mock_frontegg.return_value = mock_frontegg_instance

        # Mock database session to raise exception
        mock_get_db_session.side_effect = Exception("Database connection error")

        # Call lambda handler
        response = lambda_handler({}, {})

        # Verify error response
        mock_frontegg_instance.create_response.assert_called_once_with(
            500, {'message': ANY})

    def test_validate_custom_fields_success(self):
        """Test successful validation of custom fields"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUID
        org_id = str(uuid.uuid4())

        # Mock the fieldsets query
        fieldset1 = MagicMock()
        fieldset1.id = uuid.uuid4()
        fieldset1.data_type = FieldDataType.text

        fieldset2 = MagicMock()
        fieldset2.id = uuid.uuid4()
        fieldset2.data_type = FieldDataType.number

        mock_session.query.return_value.filter.return_value.all.return_value = [fieldset1, fieldset2]

        # Create custom fields that match the fieldsets
        custom_fields = {
            str(fieldset1.id): "test value",
            str(fieldset2.id): 123
        }

        # Call validate_custom_fields
        result = validate_custom_fields(mock_session, org_id, custom_fields)

        # Verify result
        self.assertTrue(result)

        # Verify query was made correctly
        mock_session.query.assert_called_once()

    def test_validate_custom_fields_invalid_field(self):
        """Test validation fails for non-existent custom field"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUID
        org_id = str(uuid.uuid4())

        # Mock the fieldsets query
        fieldset = MagicMock()
        fieldset.id = uuid.uuid4()
        fieldset.data_type = FieldDataType.text

        mock_session.query.return_value.filter.return_value.all.return_value = [fieldset]

        # Create custom fields with an invalid field ID
        custom_fields = {
            str(fieldset.id): "valid value",
            str(uuid.uuid4()): "invalid field"
        }

        # Call validate_custom_fields
        result = validate_custom_fields(mock_session, org_id, custom_fields)

        # Verify result
        self.assertFalse(result)

    def test_validate_custom_fields_invalid_data_type(self):
        """Test validation fails for incorrect data type"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUID
        org_id = str(uuid.uuid4())

        # Mock the fieldsets query
        fieldset = MagicMock()
        fieldset.id = uuid.uuid4()
        fieldset.data_type = FieldDataType.number

        mock_session.query.return_value.filter.return_value.all.return_value = [fieldset]

        # Create custom fields with an invalid data type
        custom_fields = {
            str(fieldset.id): "not a number"  # String instead of number
        }

        # Call validate_custom_fields
        result = validate_custom_fields(mock_session, org_id, custom_fields)

        # Verify result
        self.assertFalse(result)

    def test_validate_data_type_text(self):
        """Test validation of text data type"""
        self.assertTrue(validate_data_type(FieldDataType.text, "text value"))
        self.assertFalse(validate_data_type(FieldDataType.text, 123))

    def test_validate_data_type_number(self):
        """Test validation of number data type"""
        self.assertTrue(validate_data_type(FieldDataType.number, 123))
        self.assertTrue(validate_data_type(FieldDataType.number, 123.45))
        self.assertFalse(validate_data_type(FieldDataType.number, "not a number"))

    def test_validate_data_type_boolean(self):
        """Test validation of boolean data type"""
        self.assertTrue(validate_data_type(FieldDataType.boolean, True))
        self.assertTrue(validate_data_type(FieldDataType.boolean, False))
        self.assertFalse(validate_data_type(FieldDataType.boolean, "not a boolean"))

    def test_validate_data_type_date(self):
        """Test validation of date data type"""
        self.assertTrue(validate_data_type(FieldDataType.date, "2023-01-01T12:00:00"))
        self.assertFalse(validate_data_type(FieldDataType.date, "not a date"))

    def test_validate_data_type_url(self):
        """Test validation of URL data type"""
        self.assertTrue(validate_data_type(FieldDataType.url, "https://example.com"))
        self.assertTrue(validate_data_type(FieldDataType.url, "http://example.com"))
        self.assertFalse(validate_data_type(FieldDataType.url, "example.com"))

    def test_validate_data_type_null_values(self):
        """Test validation with null values (should be allowed for all types)"""
        self.assertTrue(validate_data_type(FieldDataType.text, None))
        self.assertTrue(validate_data_type(FieldDataType.number, None))
        self.assertTrue(validate_data_type(FieldDataType.boolean, None))
        self.assertTrue(validate_data_type(FieldDataType.date, None))
        self.assertTrue(validate_data_type(FieldDataType.url, None))

    def test_validate_users_success(self):
        """Test successful validation of users"""
        # Mock session
        mock_session = MagicMock()

        # Create valid user data
        users = [
            {
                'user_id': str(uuid.uuid4()),
                'organization_id': str(uuid.uuid4())
            },
            {
                'email': 'test@example.com',
                'first_name': 'John',
                'last_name': 'Doe',
                'type': 'Contact'
            }
        ]

        # Call validate_users
        result = validate_users(mock_session, users)

        # Verify result
        self.assertTrue(result)

    def test_validate_users_invalid_format(self):
        """Test validation fails for incorrect user data format"""
        # Mock session
        mock_session = MagicMock()

        # Create invalid user data (missing required fields)
        users = [
            {
                'user_id': str(uuid.uuid4()),
                'unexpected_field': 'value'  # Unexpected field
            },
            {
                'email': 'test@example.com',
                # Missing first_name and last_name
            }
        ]

        # Call validate_users
        result = validate_users(mock_session, users)

        # Verify result
        self.assertFalse(result)

    def test_find_or_create_user_existing(self):
        """Test finding an existing user"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUIDs
        org_id = uuid.uuid4()
        user_id = uuid.uuid4()

        # Mock the user contact query
        mock_user_contact = MagicMock()
        mock_user_contact.id = user_id

        # Mock the user query
        mock_user = MagicMock()
        mock_user.id = user_id
        mock_user.organization_id = org_id

        # Set up query chain for user contact
        mock_session.query.return_value.filter.return_value.first.side_effect = [
            mock_user_contact,  # First call returns user contact
            mock_user  # Second call returns user
        ]

        # Call find_or_create_user
        user_data = {
            'user_id': str(user_id),
            'organization_id': str(org_id)
        }

        contact_id, found_user_id = find_or_create_user(mock_session, org_id, user_data)

        # Verify results
        self.assertEqual(contact_id, user_id)
        self.assertEqual(found_user_id, user_id)

    def test_find_or_create_user_new_contact(self):
        """Test creating a new user contact"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUID
        org_id = uuid.uuid4()

        # Mock the query to return no existing contact
        mock_session.query.return_value.filter.return_value.first.return_value = None

        # Setup mock for the new contact
        new_contact_id = uuid.uuid4()

        # Define side effect to set the ID on the new contact
        def add_side_effect(obj):
            if hasattr(obj, 'id'):
                obj.id = new_contact_id

        mock_session.add.side_effect = add_side_effect

        # Call find_or_create_user with new contact data
        user_data = {
            'email': 'new@example.com',
            'first_name': 'New',
            'last_name': 'User',
            'type': 'Contact'
        }

        contact_id, found_user_id = find_or_create_user(mock_session, org_id, user_data)

        # Verify results
        self.assertEqual(contact_id, new_contact_id)
        self.assertIsNone(found_user_id)

        # Verify add was called
        mock_session.add.assert_called_once()
        mock_session.flush.assert_called_once()

    def test_validate_files_success(self):
        """Test successful validation of files"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUIDs
        org_id = str(uuid.uuid4())
        file_id = str(uuid.uuid4())

        # Mock file query to return success
        mock_session.query.return_value.filter.return_value.first.return_value = MagicMock()

        # Call validate_files
        result = validate_files(mock_session, org_id, [file_id])

        # Verify result
        self.assertTrue(result)

        # Verify query was made correctly
        mock_session.query.assert_called_once()

    def test_validate_files_nonexistent(self):
        """Test validation fails for nonexistent file"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUIDs
        org_id = str(uuid.uuid4())
        file_id = str(uuid.uuid4())

        # Mock file query to return None (file doesn't exist)
        mock_session.query.return_value.filter.return_value.first.return_value = None

        # Call validate_files
        result = validate_files(mock_session, org_id, [file_id])

        # Verify result
        self.assertFalse(result)

    @patch('lambda_function.UUID')
    def test_create_deal_card_success(self, mock_uuid):
        """Test successful deal card creation"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUIDs
        org_id = str(uuid.uuid4())
        deal_flow_stage_id = uuid.uuid4()
        deal_card_id = uuid.uuid4()

        # Mock UUID conversion
        mock_uuid.side_effect = lambda x: uuid.UUID(x) if isinstance(x, str) else x

        # Mock deal flow stage query
        mock_deal_flow_stage = MagicMock()
        mock_deal_flow_stage.id = deal_flow_stage_id
        mock_session.query.return_value.filter.return_value.first.return_value = mock_deal_flow_stage

        # Setup mock for deal card
        mock_deal_card = MagicMock()
        mock_deal_card.id = deal_card_id

        # Define side effect to return the correct mock objects
        def query_side_effect(*args):
            mock_query = MagicMock()
            if args[0] == MockDealFlowStage:
                mock_filter = MagicMock()
                mock_filter.first.return_value = mock_deal_flow_stage
                mock_query.filter.return_value = mock_filter
            return mock_query

        mock_session.query.side_effect = query_side_effect

        # Define side effect to set IDs on created objects
        def add_side_effect(obj):
            if isinstance(obj, MockDealCard):
                obj.id = deal_card_id

        mock_session.add.side_effect = add_side_effect

        # Call create_deal_card with minimal data
        data = {
            'name': 'Test Company',
            'description': 'Test Description'
        }

        result = create_deal_card(mock_session, org_id, data)

        # Verify result
        self.assertEqual(result, str(deal_card_id))

        # Verify commit was called
        mock_session.commit.assert_called_once()

    @patch('lambda_function.UUID')
    def test_create_deal_card_with_custom_fields(self, mock_uuid):
        """Test deal card creation with custom fields"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUIDs
        org_id = str(uuid.uuid4())
        deal_flow_stage_id = uuid.uuid4()
        deal_card_id = uuid.uuid4()
        field_id = str(uuid.uuid4())

        # Mock UUID conversion
        mock_uuid.side_effect = lambda x: uuid.UUID(x) if isinstance(x, str) else x

        # Mock deal flow stage
        mock_deal_flow_stage = MagicMock()
        mock_deal_flow_stage.id = deal_flow_stage_id

        # Mock fieldset
        mock_fieldset = MagicMock()
        mock_fieldset.id = field_id

        # Setup query to return appropriate objects
        def query_side_effect(*args):
            mock_query = MagicMock()
            mock_filter = MagicMock()

            if args[0] == MockDealFlowStage:
                mock_filter.first.return_value = mock_deal_flow_stage
            elif args[0] == MockDealCardFieldset:
                mock_filter.first.return_value = mock_fieldset

            mock_query.filter.return_value = mock_filter
            return mock_query

        mock_session.query.side_effect = query_side_effect

        # Define side effect to set IDs on created objects
        def add_side_effect(obj):
            if isinstance(obj, MockDealCard):
                obj.id = deal_card_id

        mock_session.add.side_effect = add_side_effect

        # Call create_deal_card with custom fields
        data = {
            'name': 'Test Company',
            'description': 'Test Description',
            'custom': {
                field_id: 'test value'
            }
        }

        result = create_deal_card(mock_session, org_id, data)

        # Verify result
        self.assertEqual(result, str(deal_card_id))

        # Verify custom field was added
        self.assertEqual(mock_session.add.call_count, 2)  # Deal card + custom field

    @patch('lambda_function.UUID')
    @patch('lambda_function.find_or_create_user')
    def test_create_deal_card_with_users(self, mock_find_user, mock_uuid):
        """Test deal card creation with users"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUIDs
        org_id = str(uuid.uuid4())
        deal_flow_stage_id = uuid.uuid4()
        deal_card_id = uuid.uuid4()
        user_contact_id = uuid.uuid4()
        user_id = uuid.uuid4()

        # Mock UUID conversion
        mock_uuid.side_effect = lambda x: uuid.UUID(x) if isinstance(x, str) else x

        # Mock find_or_create_user to return user IDs
        mock_find_user.return_value = (user_contact_id, user_id)

        # Mock deal flow stage
        mock_deal_flow_stage = MagicMock()
        mock_deal_flow_stage.id = deal_flow_stage_id

        # Setup query to return appropriate objects
        def query_side_effect(*args):
            mock_query = MagicMock()
            mock_filter = MagicMock()

            if args[0] == MockDealFlowStage:
                mock_filter.first.return_value = mock_deal_flow_stage

            mock_query.filter.return_value = mock_filter
            return mock_query

        mock_session.query.side_effect = query_side_effect

        # Define side effect to set IDs on created objects
        def add_side_effect(obj):
            if isinstance(obj, MockDealCard):
                obj.id = deal_card_id

        mock_session.add.side_effect = add_side_effect

        # Call create_deal_card with users
        data = {
            'name': 'Test Company',
            'description': 'Test Description',
            'users': [
                {
                    'user_id': str(user_id),
                    'organization_id': org_id,
                    'involvement_role': 'Lead'
                }
            ]
        }

        result = create_deal_card(mock_session, org_id, data)

        # Verify result
        self.assertEqual(result, str(deal_card_id))

        # Verify user involvement was added
        self.assertEqual(mock_session.add.call_count, 2)  # Deal card + user involvement

        # Verify find_or_create_user was called
        mock_find_user.assert_called_once()

    @patch('lambda_function.UUID')
    def test_create_deal_card_with_files(self, mock_uuid):
        """Test deal card creation with files"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUIDs
        org_id = str(uuid.uuid4())
        deal_flow_stage_id = uuid.uuid4()
        deal_card_id = uuid.uuid4()
        file_id = str(uuid.uuid4())

        # Mock UUID conversion
        mock_uuid.side_effect = lambda x: uuid.UUID(x) if isinstance(x, str) else x

        # Mock deal flow stage
        mock_deal_flow_stage = MagicMock()
        mock_deal_flow_stage.id = deal_flow_stage_id

        # Setup query to return appropriate objects
        def query_side_effect(*args):
            mock_query = MagicMock()
            mock_filter = MagicMock()

            if args[0] == MockDealFlowStage:
                mock_filter.first.return_value = mock_deal_flow_stage

            mock_query.filter.return_value = mock_filter
            return mock_query

        mock_session.query.side_effect = query_side_effect

        # Define side effect to set IDs on created objects
        def add_side_effect(obj):
            if isinstance(obj, MockDealCard):
                obj.id = deal_card_id

        mock_session.add.side_effect = add_side_effect

        # Call create_deal_card with files
        data = {
            'name': 'Test Company',
            'description': 'Test Description',
            'files': [file_id]
        }

        result = create_deal_card(mock_session, org_id, data)

        # Verify result
        self.assertEqual(result, str(deal_card_id))

        # Verify file was added
        self.assertEqual(mock_session.add.call_count, 2)  # Deal card + deal file

    @patch('lambda_function.UUID')
    def test_create_deal_card_error_rollback(self, mock_uuid):
        """Test rollback on error during deal card creation"""
        # Mock session
        mock_session = MagicMock()

        # Create test UUIDs
        org_id = str(uuid.uuid4())

        # Mock UUID conversion to raise exception
        mock_uuid.side_effect = ValueError("Invalid UUID")

        # Call create_deal_card
        data = {
            'name': 'Test Company',
            'description': 'Test Description'
        }

        result = create_deal_card(mock_session, org_id, data)

        # Verify result is None
        self.assertIsNone(result)

        # Verify rollback was called
        mock_session.rollback.assert_called_once()


if __name__ == '__main__':
    unittest.main()