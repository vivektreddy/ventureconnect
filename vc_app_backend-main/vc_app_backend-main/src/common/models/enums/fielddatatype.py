from enum import Enum

# Define the enum class for field data types
class FieldDataType(Enum):
    text = "text"
    number = "number"
    date = "date"
    boolean = "boolean"
    url = "url"
    tag = "tag"
    dropdown = "dropdown"
