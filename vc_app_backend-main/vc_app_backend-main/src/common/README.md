## About

This folder is to hold common code that would be used by other lambda functions.

__NOTE:__ When running in docker containers, all common packages are referenced via vc.*

### ORM Models

Stored in vc.models, this package holds the SQLAlchemy ORM models for numerous lambda functions to use.

### Data Services

Stored in vc.dataservices, this package should consolidate accessing either the cache or the database

### Storage

Stored in vc.storage, this package allows for handling file based storage

### Util

Stored in vc.utils, this is a miscellaneous folder for other important functionality.  There's two current functions

* AWS Secret Manager class
* Frontegg class