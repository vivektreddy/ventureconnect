import uuid
from ..models.enums import ViewModeType, FieldDataType

# Mock models and classes
class MockOrganization:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.org_name = kwargs.get('org_name')
        self.entity_type = kwargs.get('entity_type')
        self.local_part = kwargs.get('local_part')

        # Relationships
        self.users = kwargs.get('users', [])
        self.deal_flow_stages = kwargs.get('deal_flow_stages', [])
        self.deal_cards = kwargs.get('deal_cards', [])
        self.custom_fields = kwargs.get('custom_fields', [])
        self.comments = kwargs.get('comments', [])
        self.fieldsets = kwargs.get('fieldsets', [])
        self.deal_files = kwargs.get('deal_files', [])
        self.files = kwargs.get('files', [])
        self.appointments = kwargs.get('appointments', [])
        self.user_invitations = kwargs.get('user_invitations', [])


class MockDealFlowStage:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.organization_id = kwargs.get('organization_id')
        self.stage_name = kwargs.get('stage_name')
        self.display_order = kwargs.get('display_order', 0)

        # Relationships
        self.organization = kwargs.get('organization')
        self.deal_cards = kwargs.get('deal_cards', [])


class MockUserContact:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.email = kwargs.get('email')
        self.first_name = kwargs.get('first_name')
        self.last_name = kwargs.get('last_name')
        self.avatar_image = kwargs.get('avatar_image')
        self.user_type = kwargs.get('user_type')

        # Relationships
        self.user = kwargs.get('user')
        self.deal_involvements = kwargs.get('deal_involvements', [])


class MockUser:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.organization_id = kwargs.get('organization_id')
        self.username = kwargs.get('username')
        self.is_enabled = kwargs.get('is_enabled', False)

        # Relationships
        self.organization = kwargs.get('organization')
        self.contact = kwargs.get('contact')
        self.comments = kwargs.get('comments', [])
        self.appointments = kwargs.get('appointments', [])
        self.user_invitations = kwargs.get('user_invitations', [])


class MockDealCard:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.organization_id = kwargs.get('organization_id')
        self.company_name = kwargs.get('company_name')
        self.deal_flow_stage_id = kwargs.get('deal_flow_stage_id')
        self.company_description = kwargs.get('company_description')

        # Relationships
        self.organization = kwargs.get('organization')
        self.deal_flow_stage = kwargs.get('deal_flow_stage')
        self.custom_fields = kwargs.get('custom_fields', [])
        self.user_involvements = kwargs.get('user_involvements', [])
        self.comments = kwargs.get('comments', [])
        self.deal_files = kwargs.get('deal_files', [])
        self.appointments = kwargs.get('appointments', [])


class MockComment:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.message_text = kwargs.get('message_text')
        self.user_id = kwargs.get('user_id')
        self.organization_id = kwargs.get('organization_id')
        self.deal_card_id = kwargs.get('deal_card_id')
        self.parent_comment_id = kwargs.get('parent_comment_id')

        # Relationships
        self.user = kwargs.get('user')
        self.organization = kwargs.get('organization')
        self.deal_card = kwargs.get('deal_card')
        self.parent_comment = kwargs.get('parent_comment')
        self.replies = kwargs.get('replies', [])


class MockDealCardFieldset:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.organization_id = kwargs.get('organization_id')
        self.field_name = kwargs.get('field_name')
        self.field_description = kwargs.get('field_description')
        self.data_type = kwargs.get('data_type')

        # Relationships
        self.organization = kwargs.get('organization')
        self.custom_fields = kwargs.get('custom_fields', [])


class MockDealCardCustomField:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.organization_id = kwargs.get('organization_id')
        self.deal_card_id = kwargs.get('deal_card_id')
        self.deal_card_fieldset_id = kwargs.get('deal_card_fieldset_id')
        self.field_value = kwargs.get('field_value')

        # Relationships
        self.organization = kwargs.get('organization')
        self.deal_card = kwargs.get('deal_card')
        self.fieldset = kwargs.get('fieldset')


class MockFile:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.organization_id = kwargs.get('organization_id')
        self.filepath_original = kwargs.get('filepath_original')
        self.filepath_preview = kwargs.get('filepath_preview')
        self.file_type = kwargs.get('file_type')
        self.file_size = kwargs.get('file_size')

        # Relationships
        self.organization = kwargs.get('organization')
        self.deal_files = kwargs.get('deal_files', [])


class MockDealFile:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.organization_id = kwargs.get('organization_id')
        self.deal_card_id = kwargs.get('deal_card_id')
        self.file_id = kwargs.get('file_id')

        # Relationships
        self.organization = kwargs.get('organization')
        self.deal_card = kwargs.get('deal_card')
        self.file = kwargs.get('file')


class MockAppointment:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.organization_id = kwargs.get('organization_id')
        self.appointment_name = kwargs.get('appointment_name')
        self.date_time = kwargs.get('date_time')
        self.appointment_description = kwargs.get('appointment_description')
        self.meeting_type = kwargs.get('meeting_type')
        self.deal_card_id = kwargs.get('deal_card_id')
        self.view_mode = kwargs.get('view_mode')

        # Relationships
        self.organization = kwargs.get('organization')
        self.deal_card = kwargs.get('deal_card')
        self.appointment_users = kwargs.get('appointment_users', [])
        self.users = kwargs.get('users', [])


class MockAppointmentUser:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.appointment_id = kwargs.get('appointment_id')
        self.user_id = kwargs.get('user_id')
        self.is_organizer = kwargs.get('is_organizer', False)

        # Relationships
        self.appointment = kwargs.get('appointment')
        self.user = kwargs.get('user')


class MockUserDealInvolvement:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.user_id = kwargs.get('user_id')
        self.deal_card_id = kwargs.get('deal_card_id')
        self.involvement_role = kwargs.get('involvement_role')

        # Relationships
        self.user = kwargs.get('user')
        self.deal_card = kwargs.get('deal_card')


class MockUserInvitation:
    def __init__(self, **kwargs):
        self.id = kwargs.get('id', uuid.uuid4())
        self.created = kwargs.get('created')
        self.organization_id = kwargs.get('organization_id')
        self.user_id = kwargs.get('user_id')
        self.invitation_expiry = kwargs.get('invitation_expiry')

        # Relationships
        self.organization = kwargs.get('organization')
        self.user = kwargs.get('user')
