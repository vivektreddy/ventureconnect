from enum import Enum

class SourceType(Enum):
    email = "email"      # Within an e-mail received inbound
    platform = "platform" # Forwarded within the platform
    internal = "internal" # Created within the organization 