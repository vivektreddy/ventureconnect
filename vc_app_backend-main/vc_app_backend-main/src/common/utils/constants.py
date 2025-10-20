"""
This file is strictly for constants that are used in multiple files.
"""

"""
Table for determine the preview type for a given file type

For registry of media types, please refer to: https://www.iana.org/assignments/media-types/media-types.xhtml
"""
CONVERTIBLE_TYPES_TABLE = {
    # Office 365 formats
    # .docx
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'pdf', 
    # .xlsx
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'pdf',      
    # .pptx 
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pdf', 
    # .doc
    'application/msword': 'pdf',                                        
    # .xls              
    'application/vnd.ms-excel': 'pdf',                 
    # .ppt
    'application/vnd.ms-powerpoint': 'pdf',  


    # Text formats
     # .txt
    'text/plain': 'pdf',       
    # .csv                                                      
    'text/csv': 'pdf',
    # .rtf
    'text/rtf': 'pdf'
}

FILE_TYPE_TO_MIME_TYPE_TABLE = {
    'pdf': 'application/pdf',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    
}