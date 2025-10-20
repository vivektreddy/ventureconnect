-- liquibase formatted sql

-- changeset venture-connect:000 runOnChange:true runInTransaction:true context:dev,prod
-- comment: Create required extension and helper functions

-- Ensure pgcrypto is available for gen_random_uuid()
-- CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create function for UUIDv7 generation
CREATE OR REPLACE FUNCTION uuid_generate_v7()
RETURNS uuid
AS $$
SELECT encode(
    set_bit(
      set_bit(
        overlay(uuid_send(gen_random_uuid())
                placing substring(int8send(floor(extract(epoch from clock_timestamp()) * 1000)::bigint) from 3)
                from 1 for 6
        ),
        52, 1
      ),
      53, 1
    ),
    'hex')::uuid;
$$
LANGUAGE SQL
VOLATILE;

-- Function to automatically update last_updated timestamp
CREATE OR REPLACE FUNCTION update_last_updated_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_updated = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';


