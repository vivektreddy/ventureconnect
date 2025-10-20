from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql.expression import text

Base = declarative_base()
# Define UUIDv7 generator as a SQL expression
# This will map to the PostgreSQL uuid_generate_v7() function we created
uuid_generate_v7 = text("uuid_generate_v7()")
gen_random_uuid = text("gen_random_uuid()")

# Import all models to make them available when importing from models
from .organization import Organization
from .user import User
from .users_contact import UserContact
from .user_invitations import UserInvitation
from .files import File
from .deal_flow_stage import DealFlowStage
from .deal_card import DealCard
from .deal_card_fieldset import DealCardFieldset
from .deal_card_custom_field import DealCardCustomField
from .deal_files import DealFile
from .user_deal_involvement import UserDealInvolvement
from .comment import Comment
from .appointment import Appointment
from .appointment_user import AppointmentUser
from .tag import Tag
from .dropdown_choice import DropdownChoice
from .deal_card_tag import DealCardTag
from .founder import Founder
from .deal_card_founder import DealCardFounder
