import redis
import os
import json
import logging
from datetime import timedelta

class CacheService:
    """
    A generic service for interacting with Redis-compatible cache systems
    (ElastiCache or Valkey).
    """
    
    def __init__(self, config=None):
        """
        Initialize the cache service.
        
        Args:
            config (dict, optional): Cache configuration. If not provided, 
                                    will use environment variables.
        """
        self.logger = logging.getLogger('CacheService')
        self.client = None
        self.connected = False
        
        # Default configuration from environment variables
        self.config = {
            'host': os.environ.get('CACHE_ENDPOINT', 'localhost'),
            'port': int(os.environ.get('CACHE_PORT', '6379')),
            'password': os.environ.get('CACHE_PASSWORD'),
            'ssl': os.environ.get('CACHE_SSL', 'false').lower() == 'true',
            'db': int(os.environ.get('CACHE_DB', '0')),
            'socket_timeout': int(os.environ.get('CACHE_TIMEOUT', '5')),
            'decode_responses': True
        }
        
        # Override with provided config if any
        if config:
            self.config.update(config)
        
        # Initialize the connection
        self._connect()
    
    def _connect(self):
        """Establish connection to the cache service"""
        try:
            self.client = redis.Redis(**self.config)
            # Test connection with a ping
            self.client.ping()
            self.connected = True
            self.logger.info(f"Connected to cache at {self.config['host']}:{self.config['port']}")
        except Exception as e:
            self.connected = False
            self.logger.error(f"Failed to connect to cache: {str(e)}")
    
    def is_connected(self):
        """Check if connected to cache"""
        if not self.connected or not self.client:
            return False
            
        try:
            self.client.ping()
            return True
        except:
            self.connected = False
            return False
    
    def get(self, key):
        """
        Get a value from cache.
        
        Args:
            key (str): The cache key
            
        Returns:
            The cached value, or None if not found or error
        """
        if not self.is_connected():
            return None
            
        try:
            value = self.client.get(key)
            if value is None:
                return None
                
            # Try to decode JSON if possible
            try:
                return json.loads(value)
            except (TypeError, json.JSONDecodeError):
                # Not JSON, return as is
                return value
                
        except Exception as e:
            self.logger.error(f"Error getting key {key}: {str(e)}")
            return None
    
    def set(self, key, value, expire_seconds=None):
        """
        Set a value in cache with optional expiration.
        
        Args:
            key (str): The cache key
            value: The value to cache (will be JSON encoded if not a string)
            expire_seconds (int, optional): Expiration time in seconds
            
        Returns:
            bool: Success status
        """
        if not self.is_connected():
            return False
            
        try:
            # Convert non-string values to JSON
            if not isinstance(value, (str, bytes)):
                value = json.dumps(value)
                
            if expire_seconds:
                return self.client.setex(key, expire_seconds, value)
            else:
                return self.client.set(key, value)
                
        except Exception as e:
            self.logger.error(f"Error setting key {key}: {str(e)}")
            return False
    
    def delete(self, key):
        """
        Delete a key from cache.
        
        Args:
            key (str): The cache key
            
        Returns:
            bool: Success status
        """
        if not self.is_connected():
            return False
            
        try:
            return bool(self.client.delete(key))
        except Exception as e:
            self.logger.error(f"Error deleting key {key}: {str(e)}")
            return False
    
    def exists(self, key):
        """
        Check if a key exists in cache.
        
        Args:
            key (str): The cache key
            
        Returns:
            bool: True if key exists, False otherwise
        """
        if not self.is_connected():
            return False
            
        try:
            return bool(self.client.exists(key))
        except Exception as e:
            self.logger.error(f"Error checking existence of key {key}: {str(e)}")
            return False
    
    def hset(self, key, field, value):
        """
        Set a field in a hash.
        
        Args:
            key (str): The hash key
            field (str): The field name
            value: The value to set
            
        Returns:
            bool: Success status
        """
        if not self.is_connected():
            return False
            
        try:
            # Convert non-string values to JSON
            if not isinstance(value, (str, bytes)):
                value = json.dumps(value)
                
            return bool(self.client.hset(key, field, value))
        except Exception as e:
            self.logger.error(f"Error setting hash field {key}.{field}: {str(e)}")
            return False
    
    def hget(self, key, field):
        """
        Get a field from a hash.
        
        Args:
            key (str): The hash key
            field (str): The field name
            
        Returns:
            The field value, or None if not found or error
        """
        if not self.is_connected():
            return None
            
        try:
            value = self.client.hget(key, field)
            if value is None:
                return None
                
            # Try to decode JSON if possible
            try:
                return json.loads(value)
            except (TypeError, json.JSONDecodeError):
                # Not JSON, return as is
                return value
                
        except Exception as e:
            self.logger.error(f"Error getting hash field {key}.{field}: {str(e)}")
            return None
    
    def hmset(self, key, mapping, expire_seconds=None):
        """
        Set multiple fields in a hash.
        
        Args:
            key (str): The hash key
            mapping (dict): Field-value mapping
            expire_seconds (int, optional): Expiration time in seconds
            
        Returns:
            bool: Success status
        """
        if not self.is_connected():
            return False
            
        try:
            # Convert non-string values to JSON
            processed_mapping = {}
            for field, value in mapping.items():
                if not isinstance(value, (str, bytes)):
                    processed_mapping[field] = json.dumps(value)
                else:
                    processed_mapping[field] = value
            
            result = self.client.hset(key, mapping=processed_mapping)
            
            # Set expiration if provided
            if expire_seconds and result:
                self.client.expire(key, expire_seconds)
                
            return bool(result)
        except Exception as e:
            self.logger.error(f"Error setting multiple hash fields for {key}: {str(e)}")
            return False
    
    def hgetall(self, key):
        """
        Get all fields from a hash.
        
        Args:
            key (str): The hash key
            
        Returns:
            dict: All fields and values, or empty dict if not found or error
        """
        if not self.is_connected():
            return {}
            
        try:
            result = self.client.hgetall(key)
            if not result:
                return {}
                
            # Try to decode JSON for each value
            processed_result = {}
            for field, value in result.items():
                try:
                    processed_result[field] = json.loads(value)
                except (TypeError, json.JSONDecodeError):
                    # Not JSON, use as is
                    processed_result[field] = value
                    
            return processed_result
        except Exception as e:
            self.logger.error(f"Error getting all hash fields for {key}: {str(e)}")
            return {}
    
    def expire(self, key, seconds):
        """
        Set an expiration time on a key.
        
        Args:
            key (str): The cache key
            seconds (int): Expiration time in seconds
            
        Returns:
            bool: Success status
        """
        if not self.is_connected():
            return False
            
        try:
            return bool(self.client.expire(key, seconds))
        except Exception as e:
            self.logger.error(f"Error setting expiration for {key}: {str(e)}")
            return False
    
    def ttl(self, key):
        """
        Get the remaining time to live for a key.
        
        Args:
            key (str): The cache key
            
        Returns:
            int: Time to live in seconds, or -1 if key has no expiry, 
                 or -2 if key doesn't exist
        """
        if not self.is_connected():
            return -2
            
        try:
            return self.client.ttl(key)
        except Exception as e:
            self.logger.error(f"Error getting TTL for {key}: {str(e)}")
            return -2