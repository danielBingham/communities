/******************************************************************************
 *
 *  Communities -- Non-profit, cooperative social media
 *  Copyright (C) 2022 - 2024 Daniel Bingham
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU Affero General Public License as published
 *  by the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU Affero General Public License for more details.
 *
 *  You should have received a copy of the GNU Affero General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 ******************************************************************************/

/****************************************************************************
 *      DATABASE SCHEMA
 *
 * This is the database schema file that defines the current state of the
 * database (with all currently defined migrations run).
 *
 * Run it as the `app` user, so `app` owns the tables and can alter them when
 * migrations run.
 *
 ****************************************************************************/

/*****************************************************************************
 * Feature Flags
 *****************************************************************************/

/**
 * NOTE: When adding a new status, make sure to update it in
 * FeatureController::patchFeature()
 */
CREATE TYPE feature_status AS ENUM(
    'created', /* the feature's row has been inserted into the databse table */
    'initializing',
    'initialized', /* the feature has been initialized */
    'migrating', /* the feature's data migration is being run */
    'migrated', /* the feature's data has been successfully migrated */
    'enabled',
    'disabled',
    'rolling-back',
    'rolled-back',
    'uninitializing',
    'uninitialized'
);
CREATE TABLE features (
    name text PRIMARY KEY,
    status feature_status DEFAULT 'created',
    created_date timestamptz,
    updated_date timestamptz
);

/**
 * Insert those features that have already been migrated in the schema.
 */
INSERT INTO features (name, status, created_date, updated_date)
    VALUES
        ('issue-198-auto-generate-link-previews', 'enabled', now(), now()),
        ('issue-165-subgroups', 'enabled', now(), now()),
        ('issue-330-group-short-description-and-rules', 'enabled', now(), now()),
        ('issue-252-group-subscriptions', 'enabled', now(), now()),
        ('feat-408-flag-profiles-and-groups', 'enabled', now(), now()),
        ('fix-486-unique-constraint', 'enabled', now(), now()),
        ('feat-484-find-active-groups', 'enabled', now(), now()),
        ('feat-491-mutual-friends', 'enabled', now(), now()),
        ('fix-495-slow-friends-list', 'enabled', now(), now()),
        ('feat-377-improved-file-pipelines', 'enabled', now(), now()),
        ('feat-61-multifactor-authentication', 'enabled', now(), now()),
        ('fix-563-video-poster-fails-on-mobile', 'enabled', now(), now()),
        ('video-uploads', 'enabled', now(), now()),
        ('feat-268-comment-reactions', 'enabled', now(), now()),
        ('recovery-codes-primary-key', 'enabled', now(), now()),
        ('feat-292-mau-tracking', 'enabled', now(), now()),
        ('feat-627-v1-contribution-page', 'enabled', now(), now());



/******************************************************************************
 * Users
 *****************************************************************************/

CREATE TYPE user_privacy AS ENUM('me', 'friends', 'friends-of-friends', 'public');

CREATE TYPE user_status AS ENUM('invited', 'unconfirmed', 'confirmed', 'banned');
CREATE TYPE user_permissions AS ENUM('user', 'moderator', 'admin', 'superadmin');
CREATE TYPE user_site_role AS ENUM('user', 'moderator', 'admin', 'superadmin');
CREATE TYPE user_multifactor_state AS ENUM('disabled', 'pending', 'enabled');

CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    name text DEFAULT '',
    username text DEFAULT '' UNIQUE,

    email text NOT NULL UNIQUE,
    password text,
    birthdate text DEFAULT '',

    status user_status DEFAULT 'unconfirmed',
    permissions user_permissions DEFAULT 'user', /* Deprecated */
    site_role user_site_role DEFAULT 'user',

    about text DEFAULT NULL,

    location geography(POINT),

    invitations int DEFAULT 50, /* Deprecated */

    settings jsonb NOT NULL DEFAULT '{}'::jsonb,
    notices jsonb NOT NULL DEFAULT '{}'::jsonb,

    site_moderation_id uuid DEFAULT NULL, /* REFERENCES site_moderation (id) ON DELETE SET NULL -- defined below*/

    privacy__view_friends user_privacy DEFAULT 'friends',
    privacy__view_mutual_friends user_privacy DEFAULT 'friends-of-friends',

    failed_authentication_attempts int DEFAULT 0,
    last_authentication_attempt_date timestamptz,

    authentication__multifactor_state user_multifactor_state NOT NULL DEFAULT 'disabled',
    authentication__multifactor_secret text DEFAULT NULL,
    authentication__multifactor_failed_attempts int DEFAULT 0,
    authentication__multifactor_last_attempt_date timestamptz,

    created_date timestamptz,
    updated_date timestamptz,

    /* The last time the user's socket checked in.  Deliberately not indexed,
     * so the frequent updates stay HOT. */
    active_date timestamptz
);
CREATE INDEX users__name ON users (name);
CREATE INDEX users_username ON users (username);
CREATE INDEX users__name_trgm ON users USING GIN (name gin_trgm_ops);

CREATE TABLE user_recovery_codes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text,
    user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL
);
CREATE INDEX user_recovery_codes__user_id ON user_recovery_codes (user_id);

/* One row per user per UTC day they were active: what the admin stats count
 * for Daily and Monthly Active Users. */
CREATE TABLE user_activity_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,
    active_date date NOT NULL,

    CONSTRAINT user_activity_history__user_id_active_date_unique UNIQUE (user_id, active_date)
);
CREATE INDEX user_activity_history__active_date_user_id ON user_activity_history (active_date, user_id);

CREATE TYPE user_relationship_status AS ENUM('pending', 'confirmed', 'blocked');
CREATE TABLE user_relationships (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    friend_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,

    status user_relationship_status NOT NULL,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX user_relationships__user_id ON user_relationships (user_id);
CREATE INDEX user_relationships__friend_id ON user_relationships (friend_id);

CREATE TABLE mutual_relationships (
    current_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    target_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    mutual_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    PRIMARY KEY (current_id, target_id, mutual_id)
);
CREATE INDEX mutual_relationships__current_id ON mutual_relationships (current_id);
CREATE INDEX mutual_relationships__target_id ON mutual_relationships (target_id);
CREATE INDEX mutual_relationships__mutual_id ON mutual_relationships (mutual_id);

/******************************************************************************
 * Contributions
 *****************************************************************************/

/* The Stripe Customers linked to each user. Stripe owns the contributions
 * themselves; `amount` keeps each Customer's current monthly contribution, in
 * cents, so contributions can be totaled from here. Payment Links create a
 * new Customer for every checkout, so a user can have several. */
CREATE TYPE stripe_customer_link_type AS ENUM('checkout-session', 'email');
CREATE TABLE stripe_customers (
    stripe_customer_id text PRIMARY KEY,
    user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,
    linked_by stripe_customer_link_type NOT NULL,

    amount integer NOT NULL DEFAULT 0,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX stripe_customers__user_id ON stripe_customers (user_id);

/******************************************************************************
 * Notifications
 *****************************************************************************/

CREATE TABLE notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,

    type text,
    description text,
    path text,
    is_read boolean,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX notifications__user_id ON notifications (user_id);

/******************************************************************************
 * Email Domain Blocklist
 ******************************************************************************/

CREATE TABLE blocklist (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users(id) ON DELETE SET NULL DEFAULT NULL,
    domain text NOT NULL,
    notes text DEFAULT '',
    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX blocklist__user_id ON blocklist (user_id);
CREATE INDEX blocklist__domain ON blocklist (domain);

/******************************************************************************
 * Tokens
 *****************************************************************************/

CREATE TYPE token_type AS ENUM('email-confirmation', 'reset-password', 'invitation');
CREATE TABLE tokens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,

    /** User who created the token, for invitations. **/
    creator_id uuid REFERENCES users (id) ON DELETE SET NULL,

    token text,
    type token_type NOT NULL,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX tokens__user_id ON tokens (user_id);
CREATE INDEX tokens__creator_id ON tokens (creator_id);
CREATE INDEX tokens__token ON tokens (token);

/******************************************************************************
 * Files
 *****************************************************************************/

CREATE TYPE file_state as ENUM('pending', 'processing', 'error', 'ready');
CREATE TYPE supported_file_types as ENUM('image', 'video');
CREATE TABLE files (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users(id) ON DELETE CASCADE,

    state file_state DEFAULT 'pending',
    job_id int DEFAULT NULL,
    variants text[] DEFAULT '{}',

    kind supported_file_types,
    mimetype text,
    type text, /* Deprecated.  Use mimetype instead. */

    thumb_id uuid REFERENCES files(id) ON DELETE SET NULL DEFAULT NULL,

    location text, /* This is the S3/Spaces bucket URL. */
    filepath text,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX files__user_id ON files (user_id);
CREATE INDEX files__thumb_id ON files (thumb_id);

/*  Now that we've created the files table, we can add the link to the users table. */
/* This is for the user's profile picture. */
ALTER TABLE users ADD COLUMN file_id uuid REFERENCES files(id) ON DELETE SET NULL;
CREATE INDEX users__file_id ON users (file_id);

/******************************************************************************
 *
 ******************************************************************************/

CREATE TABLE link_previews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    url text,

    title text,
    type text,
    site_name text,
    description text,
    image_url text,
    file_id uuid REFERENCES files (id) ON DELETE SET NULL,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX link_previews__url ON link_previews (url);

/******************************************************************************
 * Tags
 *****************************************************************************/

CREATE TABLE tags (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text,
    description text,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX tags__name ON tags (name);
CREATE INDEX tags__name_trgm ON tags USING GIN (name gin_trgm_ops);

/******************************************************************************
 * Groups
 ******************************************************************************/

CREATE TYPE group_type as ENUM('open', 'private', 'hidden', 'private-open', 'hidden-open', 'hidden-private');
CREATE TYPE group_post_permissions as ENUM('anyone', 'members', 'approval', 'restricted');
CREATE TABLE groups (
    id uuid primary key DEFAULT gen_random_uuid(),
    post_permissions group_post_permissions DEFAULT 'members',
    type group_type DEFAULT 'hidden',
    title text,
    slug text,
    short_description text,
    about text,
    rules text,

    parent_id uuid REFERENCES groups (id) ON DELETE CASCADE DEFAULT NULL,
    file_id uuid REFERENCES files (id) ON DELETE SET NULL DEFAULT NULL,

    entrance_questions jsonb DEFAULT '{}'::jsonb,

    site_moderation_id uuid DEFAULT NULL, /* REFERENCES site_moderation (id) ON DELETE SET NULL -- defined below*/

    /* Group activity metrics */
    total_members int DEFAULT 1,
    total_posts int DEFAULT 0,
    most_recent_post_date timestamptz,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX groups__file_id ON groups (file_id);
CREATE INDEX groups_title ON groups (title);
CREATE INDEX groups_title_trgm ON groups USING GIN (title gin_trgm_ops);

CREATE TYPE group_member_status AS ENUM('pending-invited', 'pending-requested', 'member', 'banned');
CREATE TYPE group_member_role AS ENUM('admin', 'moderator', 'member');
CREATE TABLE group_members (
    id uuid primary key DEFAULT gen_random_uuid(),
    group_id uuid REFERENCES groups (id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,

    status group_member_status DEFAULT 'pending-requested',
    entrance_answers jsonb DEFAULT '{}'::jsonb,
    role group_member_role, /* TODO migrate and add the default 'member' */

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX group_members__group_id ON group_members (group_id);
CREATE INDEX group_members__user_id ON group_members (user_id);

CREATE TYPE group_subscription_status AS ENUM('unsubscribed', 'mentions', 'posts');
CREATE TABLE IF NOT EXISTS group_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,
    group_id uuid REFERENCES groups (id) ON DELETE CASCADE NOT NULL,
    status group_subscription_status DEFAULT 'mentions',

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX group_subscriptions__user_id ON group_subscriptions (user_id);
CREATE INDEX group_subscriptions__group_id ON group_subscriptions (group_id);


/******************************************************************************
 * Tags
 *****************************************************************************/

CREATE TYPE post_type as ENUM('feed', 'group', 'event', 'announcement', 'info');
CREATE TYPE post_visibility as ENUM('public', 'private');

CREATE TABLE posts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,

    group_id uuid REFERENCES groups (id) ON DELETE CASCADE DEFAULT NULL,

    type post_type NOT NULL DEFAULT 'feed' ,
    visibility post_visibility NOT NULL DEFAULT 'private',

    file_id uuid REFERENCES files (id) ON DELETE SET NULL DEFAULT NULL,
    link_preview_id uuid REFERENCES link_previews (id) DEFAULT NULL,
    shared_post_id uuid REFERENCES posts (id) ON DELETE SET NULL DEFAULT NULL,


    site_moderation_id uuid DEFAULT NULL, /* REFERENCES site_moderation (id) ON DELETE SET NULL -- defined below*/
    group_moderation_id uuid DEFAULT NULL, /* REFERENCES group_moderation (id) ON DELETE SET NULL -- defined below */

    activity bigint DEFAULT 1,
    content text,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX posts__user_id ON posts (user_id);
CREATE INDEX posts__file_id ON posts (file_id);
CREATE INDEX posts__group_id ON posts (group_id);

CREATE TABLE post_files (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
    file_id uuid REFERENCES files(id) ON DELETE CASCADE NOT NULL,

    position int NOT NULL DEFAULT 1,
    UNIQUE(post_id, file_id)
);
CREATE INDEX post_files__post_id ON post_files (post_id);
CREATE INDEX post_files__file_id ON post_files (file_id);

CREATE TABLE post_versions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts (id) ON DELETE CASCADE NOT NULL,

    file_id uuid REFERENCES files (id) ON DELETE SET NULL DEFAULT NULL,

    content text,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX post_versions__post_id ON post_versions (post_id);
CREATE INDEX post_versions__file_id ON post_versions (file_id);

CREATE TABLE post_tags (
    post_id uuid REFERENCES posts (id) NOT NULL,
    tag_id uuid REFERENCES tags (id) NOT NULL,

    created_date timestamptz,

    PRIMARY KEY(post_id, tag_id)
);

/* Used by both posts and post_comments */
CREATE TYPE reaction_type AS ENUM(
    /** positive **/
    'like',

    /** negative **/
    'dislike',

    /** block **/
    'block'
);
CREATE TABLE post_reactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts (id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,

    reaction reaction_type NOT NULL,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX post_reactions__post_id ON post_reactions (post_id);
CREATE INDEX post_reactions__user_id ON post_reactions (user_id);

CREATE TABLE post_comments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts (id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,

    content text,

    site_moderation_id uuid DEFAULT NULL, /* REFERENCES site_moderation (id) ON DELETE SET NULL -- defined below*/
    group_moderation_id uuid DEFAULT NULL, /* REFERENCES group_moderation (id) ON DELETE SET NULL -- defined below */

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX post_comments__post_id ON post_comments (post_id);
CREATE INDEX post_comments__user_id ON post_comments (user_id);

CREATE TABLE post_comment_versions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_comment_id uuid REFERENCES post_comments (id) ON DELETE CASCADE NOT NULL,

    content text,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX post_comment_versions__post_comment_id ON post_comment_versions (post_comment_id);

CREATE TYPE comment_reaction_type AS ENUM(
    /** positive **/
    'like'
);
CREATE TABLE comment_reactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts (id) ON DELETE CASCADE NOT NULL,
    comment_id uuid REFERENCES post_comments (id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,

    reaction comment_reaction_type NOT NULL,

    created_date timestamptz,
    updated_date timestamptz,

    /* A user may only react to a comment once.  This also indexes comment_id. */
    CONSTRAINT comment_reactions__comment_id_user_id_unique UNIQUE (comment_id, user_id)
);
CREATE INDEX comment_reactions__post_id ON comment_reactions (post_id);
CREATE INDEX comment_reactions__user_id ON comment_reactions (user_id);

CREATE TABLE post_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users (id) ON DELETE CASCADE NOT NULL,
    post_id uuid REFERENCES posts (id) ON DELETE CASCADE NOT NULL,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX post_subscriptions__user_id ON post_subscriptions (user_id);
CREATE INDEX post_subscriptions__post_id ON post_subscriptions (post_id);

/******************************************************************************
 * Group Moderation
 ******************************************************************************/
CREATE TYPE group_moderation_status AS ENUM('flagged', 'approved', 'rejected', 'pending');
CREATE TABLE group_moderation (
    id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users (id) ON DELETE SET NULL,
    group_id uuid REFERENCES groups (id) ON DELETE CASCADE NOT NULL,

    status group_moderation_status NOT NULL DEFAULT 'flagged',
    reason text,

    post_id uuid REFERENCES posts (id) ON DELETE CASCADE DEFAULT NULL ,
    post_comment_id uuid REFERENCES post_comments (id) ON DELETE CASCADE DEFAULT NULL,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX group_moderation__user_id ON group_moderation (user_id);
CREATE INDEX group_moderation__post_id ON group_moderation (post_id);
CREATE INDEX group_moderation__post_comment_id ON group_moderation (post_comment_id);

CREATE TABLE group_moderation_events (
    id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    group_moderation_id uuid REFERENCES group_moderation (id) ON DELETE SET NULL,
    user_id uuid REFERENCES users (id) ON DELETE SET NULL,
    group_id uuid REFERENCES groups (id) ON DELETE CASCADE NOT NULL,

    status group_moderation_status NOT NULL,
    reason text,

    post_id uuid REFERENCES posts(id) ON DELETE CASCADE DEFAULT NULL,
    post_comment_id uuid REFERENCES post_comments(id) ON DELETE CASCADE DEFAULT NULL,

    created_date timestamptz
);
CREATE INDEX group_moderation_events__group_moderation_id ON group_moderation_events (group_moderation_id);
CREATE INDEX group_moderation_events__user_id ON group_moderation_events (user_id);
CREATE INDEX group_moderation_events__post_id ON group_moderation_events (post_id);
CREATE INDEX group_moderation_events__post_comment_id ON group_moderation_events (post_comment_id);

ALTER TABLE posts ADD CONSTRAINT posts_group_moderation_id_fkey FOREIGN KEY (group_moderation_id) REFERENCES group_moderation (id) ON DELETE SET NULL;
ALTER TABLE post_comments ADD CONSTRAINT post_comments_group_moderation_id_fkey FOREIGN KEY (group_moderation_id) REFERENCES group_moderation (id) ON DELETE SET NULL;

/******************************************************************************
 * Site administration
 ******************************************************************************/

CREATE TYPE site_moderation_status AS ENUM('flagged', 'approved', 'rejected');
CREATE TABLE site_moderation (
    id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users (id) ON DELETE SET NULL,

    status site_moderation_status NOT NULL DEFAULT 'flagged',
    reason text,

    post_id uuid REFERENCES posts (id) ON DELETE CASCADE DEFAULT NULL ,
    post_comment_id uuid REFERENCES post_comments (id) ON DELETE CASCADE DEFAULT NULL,
    group_id uuid REFERENCES groups (id) ON DELETE CASCADE DEFAULT NULL,
    user_profile_id uuid REFERENCES users (id) ON DELETE CASCADE DEFAULT NULL,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX site_moderation__user_id ON site_moderation (user_id);
CREATE INDEX site_moderation__post_id ON site_moderation (post_id);
CREATE INDEX site_moderation__post_comment_id ON site_moderation (post_comment_id);
CREATE INDEX site_moderation__group_id ON site_moderation (group_id);
CREATE INDEX site_moderation__user_profile_id ON site_moderation (user_profile_id);

CREATE TABLE site_moderation_events (
    id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    site_moderation_id uuid REFERENCES site_moderation (id) ON DELETE SET NULL,
    user_id uuid REFERENCES users (id) ON DELETE SET NULL,

    status site_moderation_status NOT NULL,
    reason text,

    post_id uuid REFERENCES posts(id) ON DELETE CASCADE DEFAULT NULL,
    post_comment_id uuid REFERENCES post_comments(id) ON DELETE CASCADE DEFAULT NULL,
    group_id uuid REFERENCES groups (id) ON DELETE CASCADE DEFAULT NULL,
    user_profile_id uuid REFERENCES users (id) ON DELETE CASCADE DEFAULT NULL,

    created_date timestamptz
);
CREATE INDEX site_moderation_events__site_moderation_id ON site_moderation_events (site_moderation_id);
CREATE INDEX site_moderation_events__user_id ON site_moderation_events (user_id);
CREATE INDEX site_moderation_events__post_id ON site_moderation_events (post_id);
CREATE INDEX site_moderation_events__post_comment_id ON site_moderation_events (post_comment_id);
CREATE INDEX site_moderation_events__group_id ON site_moderation_events (group_id);
CREATE INDEX site_moderation_events__user_profile_id ON site_moderation_events (user_profile_id);

ALTER TABLE posts ADD CONSTRAINT posts_site_moderation_id_fkey FOREIGN KEY (site_moderation_id) REFERENCES site_moderation (id) ON DELETE SET NULL;
ALTER TABLE post_comments ADD CONSTRAINT post_comments_site_moderation_id_fkey FOREIGN KEY (site_moderation_id) REFERENCES site_moderation (id) ON DELETE SET NULL;
ALTER TABLE groups ADD CONSTRAINT groups_site_moderation_id_fkey FOREIGN KEY (site_moderation_id) REFERENCES site_moderation (id) ON DELETE SET NULL;
ALTER TABLE users ADD CONSTRAINT users_site_moderation_id_fkey FOREIGN KEY (site_moderation_id) REFERENCES site_moderation (id) ON DELETE SET NULL;

/******************************************************************************
 * Permissions
 ******************************************************************************/

CREATE TABLE roles (
    id  uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    name    text NOT NULL,
    display_name text NOT NULL,
    description text NOT NULL,
    programattic boolean NOT NULL DEFAULT false,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX roles__name ON roles (name);

INSERT INTO roles (name, display_name, description, programattic) VALUES ('public', 'Public', 'The general public.', true);

CREATE TABLE user_roles (
    role_id uuid REFERENCES roles(id) NOT NULL,
    user_id uuid REFERENCES users(id) NOT NULL,

    created_date timestamptz,

    PRIMARY KEY(role_id, user_id)
);

CREATE TABLE permissions (
    id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),

    entity text NOT NULL,
    action text NOT NULL,

    user_id uuid REFERENCES users(id) DEFAULT NULL,
    role_id uuid REFERENCES roles(id) DEFAULT NULL,

    post_id uuid REFERENCES posts(id) DEFAULT NULL,

    created_date timestamptz,
    updated_date timestamptz
);
CREATE INDEX permissions__entity ON permissions (entity);
CREATE INDEX permissions__action ON permissions (action);

CREATE INDEX permissions__user_id ON permissions (user_id);
CREATE INDEX permissions__role_id ON permissions (role_id);

CREATE INDEX permissions__post_id ON permissions (post_id);

/******************************************************************************
 * Migrations: These are tables created to backup data for data migrations
 ******************************************************************************/

/* feat-61-multifactor-authentication */
/* Backup the unhash tokens for the token hash migration */
CREATE TABLE tokens_hash_migration (
    id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    token text
)


