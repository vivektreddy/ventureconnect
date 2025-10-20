-- Create the user if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'vcgress_test') THEN
        CREATE USER vcgress_test WITH PASSWORD 'password';
    END IF;
END
$$;

-- Create the database with the correct owner
CREATE DATABASE venture_connect WITH OWNER = vcgress_test;

-- Connect to the venture_connect database and set up permissions
\connect venture_connect;

-- Grant all privileges on all tables in the public schema
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO vcgress_test;

-- Grant all privileges on all sequences in the public schema
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO vcgress_test;

-- Set the search path to include the public schema
ALTER DATABASE venture_connect SET search_path TO public;

-- ============================================
-- Content from: ../../dbs/sql/2025-08-22_00-extensions-and-functions.sql
-- ============================================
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



-- ============================================
-- Content from: ../../dbs/sql/2025-08-22_01-initial-schema.sql
-- ============================================
-- liquibase formatted sql

-- changeset venture-connect:001 runOnChange:true runInTransaction:true context:dev,prod
-- comment: Initial schema extracted from dbs/initial.sql

-- Create a new database
-- NOTE: Liquibase typically targets an existing database. If database creation is managed outside Liquibase, you can remove the next two lines.
-- CREATE DATABASE venture_connect;
-- \c venture_connect;

-- Functions are created in 2025-08-22_00-extensions-and-functions.sql

-- Create ENUM types for improved type safety and validation
CREATE TYPE view_mode_type AS ENUM ('Public', 'Private');

CREATE TYPE source_type AS ENUM (
  'email',   -- Within an e-mail received inbound
  'platform', -- Forwarded wtihin the platform
  'internal' -- Created within the organization
);

CREATE TYPE field_data_type AS ENUM (
    'text',
    'number',
    'date',
    'boolean',
    'url',
    'tag',
    'dropdown'
);

-- New ENUM for funding stage
CREATE TYPE funding_stage_type AS ENUM (
    'pre-seed',
    'seed',
    'series A',
    'series B',
    'series C+',
    'IPO',
    'other'
);

-- New ENUM for status
CREATE TYPE deal_status_type AS ENUM (
    'active',
    'monitor',
    'closed'
);

-- Organization Table
CREATE TABLE organization (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    org_name VARCHAR(255) NOT NULL,
    entity_type VARCHAR(30),
    local_part VARCHAR(64) NOT NULL UNIQUE,
    CONSTRAINT valid_local_part CHECK (local_part ~ '^[a-zA-Z0-9._%+-]+$')
);

-- Users Contact Table (Must come before users to fix circular reference)
CREATE TABLE users_contact (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    email VARCHAR(255) NOT NULL UNIQUE,
    first_name VARCHAR(30) NOT NULL,
    last_name VARCHAR(30) NOT NULL,
    avatar_image TEXT,
    user_type VARCHAR(30)
);

-- User Table
CREATE TABLE users (
    id UUID PRIMARY KEY,
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    username VARCHAR(50) NOT NULL,
    is_enabled BOOLEAN DEFAULT FALSE,
    CONSTRAINT unique_username_per_organization UNIQUE (organization_id, username),
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    FOREIGN KEY (id) REFERENCES users_contact(id) ON DELETE CASCADE
);

-- When an organization invites a user, an (temporary) invite is created
CREATE TABLE user_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- Changed to use consistent function
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    user_id UUID NOT NULL,
    invitation_expiry TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Files Table
CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    filepath_original VARCHAR(1024) NOT NULL,
    filepath_preview VARCHAR(1024),
    file_type TEXT,
    file_size BIGINT,
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE
);

-- Deal Flow Stage Table
CREATE TABLE deal_flow_stage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    stage_name VARCHAR(255) NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT unique_org_stage_name UNIQUE (organization_id, stage_name),
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE
);

-- Deal Card Table
CREATE TABLE deal_card (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    title TEXT NOT NULL, -- company name/title
    description TEXT NOT NULL,
    deal_flow_stage_id UUID,
    deal_source source_type DEFAULT 'internal',
    user_source_id UUID,
    industry TEXT,
    location TEXT,
    website TEXT,
    funding_stage funding_stage_type,
    last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    one_liner TEXT,
    status deal_status_type DEFAULT 'active',
    business_model TEXT,
    traction_highlights TEXT,
    next_steps TEXT,
    last_action TEXT,
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    FOREIGN KEY (deal_flow_stage_id) REFERENCES deal_flow_stage(id) ON DELETE SET NULL
);

-- Trigger to automatically update last_updated timestamp
CREATE TRIGGER update_deal_card_last_updated 
    BEFORE UPDATE ON deal_card 
    FOR EACH ROW 
    EXECUTE FUNCTION update_last_updated_column();

-- Founders Table
CREATE TABLE founders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    linkedin_url TEXT,
    bio TEXT,
    role_at_company VARCHAR(100),
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    CONSTRAINT unique_org_founder_email UNIQUE (organization_id, email)
);

-- Founders junction table
CREATE TABLE deal_card_founders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deal_card_id UUID NOT NULL,
    founder_id UUID NOT NULL,
    FOREIGN KEY (deal_card_id) REFERENCES deal_card(id) ON DELETE CASCADE,
    FOREIGN KEY (founder_id) REFERENCES founders(id) ON DELETE CASCADE,
    CONSTRAINT unique_deal_founder UNIQUE (deal_card_id, founder_id)
);

-- Deal Card Fieldset Table. Applies at organization level
CREATE TABLE deal_card_fieldset (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    field_name VARCHAR(255) NOT NULL,
    field_description TEXT,
    data_type field_data_type NOT NULL,
    CONSTRAINT unique_org_fieldset_name UNIQUE (organization_id, field_name),
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE
);

-- Tags Table
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    tag_name VARCHAR(255) NOT NULL,
    tag_description TEXT,
    color VARCHAR(7), -- Hex color code
    CONSTRAINT unique_org_tag_name UNIQUE (organization_id, tag_name),
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE
);

-- Dropdown Choices Table
CREATE TABLE dropdown_choices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    fieldset_id UUID NOT NULL,
    choice_value VARCHAR(255) NOT NULL,
    choice_label VARCHAR(255) NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT unique_fieldset_choice UNIQUE (fieldset_id, choice_value),
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    FOREIGN KEY (fieldset_id) REFERENCES deal_card_fieldset(id) ON DELETE CASCADE
);

-- Deal Card Tags Junction Table
CREATE TABLE deal_card_tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    deal_card_id UUID NOT NULL,
    tag_id UUID NOT NULL,
    fieldset_id UUID NOT NULL,
    CONSTRAINT unique_deal_tag_fieldset UNIQUE (deal_card_id, tag_id, fieldset_id),
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    FOREIGN KEY (deal_card_id) REFERENCES deal_card(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE,
    FOREIGN KEY (fieldset_id) REFERENCES deal_card_fieldset(id) ON DELETE CASCADE
);

-- Deal Card Custom Field Table
CREATE TABLE deal_card_custom_field (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    deal_card_id UUID NOT NULL,
    deal_card_fieldset_id UUID NOT NULL,
    field_value TEXT,
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    FOREIGN KEY (deal_card_id) REFERENCES deal_card(id) ON DELETE CASCADE,
    FOREIGN KEY (deal_card_fieldset_id) REFERENCES deal_card_fieldset(id) ON DELETE CASCADE
);

-- Deal Files Junction Table
CREATE TABLE deal_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    deal_card_id UUID NOT NULL,
    file_id UUID NOT NULL,
    CONSTRAINT unique_deal_file UNIQUE (deal_card_id, file_id), -- Added constraint to prevent duplicates
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    FOREIGN KEY (deal_card_id) REFERENCES deal_card(id) ON DELETE CASCADE,
    FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE
);

-- User Deal Involvement Junction Table
CREATE TABLE user_deal_involvement (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    user_id UUID NOT NULL,
    deal_card_id UUID NOT NULL,
    involvement_role VARCHAR(50),
    CONSTRAINT unique_user_deal_role UNIQUE (user_id, deal_card_id, involvement_role), -- Added constraint
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (deal_card_id) REFERENCES deal_card(id) ON DELETE CASCADE
);

-- Comments Table
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    message_text TEXT NOT NULL,
    user_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    deal_card_id UUID NOT NULL,
    parent_comment_id UUID,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    FOREIGN KEY (deal_card_id) REFERENCES deal_card(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- Appointment Table
CREATE TABLE appointment (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    organization_id UUID NOT NULL,
    appointment_name VARCHAR(255) NOT NULL,
    date_time TIMESTAMP WITH TIME ZONE NOT NULL,
    appointment_description TEXT,
    meeting_type VARCHAR(50) NOT NULL,
    deal_card_id UUID DEFAULT NULL,
    view_mode view_mode_type NOT NULL,
    FOREIGN KEY (organization_id) REFERENCES organization(id) ON DELETE CASCADE,
    FOREIGN KEY (deal_card_id) REFERENCES deal_card(id) ON DELETE CASCADE
);

-- Appointment User Junction Table
CREATE TABLE appointment_user (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    appointment_id UUID NOT NULL,
    user_id UUID NOT NULL,
    is_organizer BOOLEAN DEFAULT FALSE,
    CONSTRAINT unique_appointment_user UNIQUE (appointment_id, user_id), -- Added uniqueness constraint
    FOREIGN KEY (appointment_id) REFERENCES appointment(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Covering indexes for frequently accessed views and queries
CREATE INDEX idx_users_organization ON users(organization_id) INCLUDE (username, is_enabled);
CREATE INDEX idx_users_org_username ON users(organization_id, username);

-- New index for users_contact
CREATE INDEX idx_users_contact_email ON users_contact(email) INCLUDE (first_name, last_name);
CREATE INDEX idx_users_contact_names ON users_contact(last_name, first_name);

-- Fix reference to user_id in index
CREATE INDEX idx_user_invitations_organization ON user_invitations(organization_id, user_id) 
  INCLUDE (created, invitation_expiry);

CREATE INDEX idx_files_organization ON files(organization_id) 
  INCLUDE (filepath_original, filepath_preview, file_type);
CREATE INDEX idx_files_type ON files(file_type, organization_id);

CREATE INDEX idx_deal_flow_stage_organization ON deal_flow_stage(organization_id) 
  INCLUDE (stage_name, display_order);
CREATE INDEX idx_deal_flow_stage_order ON deal_flow_stage(organization_id, display_order);

-- Deal card indexes with more comprehensive coverage
CREATE INDEX idx_deal_card_organization ON deal_card(organization_id, deal_flow_stage_id) 
  INCLUDE (created, title, description);
CREATE INDEX idx_deal_card_title ON deal_card(organization_id, title);
CREATE INDEX idx_deal_card_stage ON deal_card(deal_flow_stage_id) 
  INCLUDE (organization_id, title);
CREATE INDEX idx_deal_card_created ON deal_card(organization_id, created DESC);

-- Deal card indexing - All files associated with a deal card
CREATE INDEX idx_deal_files_org_deal ON deal_files(organization_id, deal_card_id, file_id);
CREATE INDEX idx_deal_files_file ON deal_files(file_id) INCLUDE (deal_card_id);

-- Indexing on comments with comprehensive coverage
CREATE INDEX idx_comments_org_deal ON comments(organization_id, deal_card_id, created DESC) 
  INCLUDE (message_text, user_id);
CREATE INDEX idx_comments_user ON comments(user_id, created DESC) 
  INCLUDE (deal_card_id, message_text);
CREATE INDEX idx_comments_parent ON comments(parent_comment_id, created DESC) 
  INCLUDE (user_id, message_text);
CREATE INDEX idx_comments_created ON comments(organization_id, created DESC) 
  INCLUDE (deal_card_id, user_id);

-- Indexing on user deal involvement with improved coverage
CREATE INDEX idx_user_deal ON user_deal_involvement(deal_card_id, user_id) 
  INCLUDE (involvement_role);
CREATE INDEX idx_user_involvement ON user_deal_involvement(user_id) 
  INCLUDE (deal_card_id, involvement_role);
CREATE INDEX idx_involvement_role ON user_deal_involvement(involvement_role, deal_card_id);

-- Fieldset and custom field covering indexes with improved coverage
CREATE INDEX idx_deal_card_fieldset_organization ON deal_card_fieldset(organization_id) 
  INCLUDE (field_name, data_type, field_description);
CREATE INDEX idx_deal_card_fieldset_type ON deal_card_fieldset(organization_id, data_type) 
  INCLUDE (field_name);

CREATE INDEX idx_deal_card_custom_field_deal ON deal_card_custom_field(deal_card_id, deal_card_fieldset_id) 
  INCLUDE (field_value);
CREATE INDEX idx_deal_card_custom_field_composite ON deal_card_custom_field(organization_id, deal_card_id, deal_card_fieldset_id) 
  INCLUDE (field_value);
CREATE INDEX idx_deal_card_custom_field_fieldset ON deal_card_custom_field(deal_card_fieldset_id) 
  INCLUDE (field_value);

-- Appointment related covering indexes with improved coverage for time-based queries
CREATE INDEX idx_appointment_organization ON appointment(organization_id) 
  INCLUDE (appointment_name, date_time, meeting_type, view_mode);
CREATE INDEX idx_appointment_datetime ON appointment(organization_id, date_time) 
  INCLUDE (appointment_name, meeting_type);
CREATE INDEX idx_appointment_user_composite ON appointment_user(appointment_id, user_id);
CREATE INDEX idx_appointment_deal ON appointment(deal_card_id) 
  INCLUDE (organization_id, date_time);
CREATE INDEX idx_appointment_user_lookup ON appointment_user(user_id, appointment_id);
CREATE INDEX idx_appointment_type ON appointment(organization_id, meeting_type) 
  INCLUDE (date_time);

-- Indexes for tags and dropdown choices
CREATE INDEX idx_tags_organization ON tags(organization_id) 
  INCLUDE (tag_name, color);
CREATE INDEX idx_tags_name ON tags(organization_id, tag_name);

CREATE INDEX idx_dropdown_choices_fieldset ON dropdown_choices(fieldset_id) 
  INCLUDE (choice_value, choice_label, display_order);
CREATE INDEX idx_dropdown_choices_order ON dropdown_choices(fieldset_id, display_order);

CREATE INDEX idx_deal_card_tags_deal ON deal_card_tags(deal_card_id) 
  INCLUDE (tag_id, fieldset_id);
CREATE INDEX idx_deal_card_tags_fieldset ON deal_card_tags(fieldset_id) 
  INCLUDE (deal_card_id, tag_id);
CREATE INDEX idx_deal_card_tags_tag ON deal_card_tags(tag_id) 
  INCLUDE (deal_card_id, fieldset_id);

-- Grant necessary permissions (adjust as needed)
-- These GRANT statements may fail depending on environment; include conditionally in separate changeSet if needed.
-- GRANT ALL PRIVILEGES ON DATABASE venture_connect TO vcgress_test;
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO vcgress_test;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO vcgress_test;

-- To verify the database setup
-- SELECT table_name FROM information_schema.tables 
-- WHERE table_schema = 'public';

-- rollback: DROP SCHEMA public CASCADE; CREATE SCHEMA public;

