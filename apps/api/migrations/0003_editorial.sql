CREATE TABLE editorial_posts (
    slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    translations text NOT NULL,
    published boolean NOT NULL DEFAULT false,
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE admin_sessions (
    token_hash text PRIMARY KEY,
    expires_at timestamptz NOT NULL
);
CREATE TABLE admin_attempts (
    bucket bigint PRIMARY KEY,
    attempts integer NOT NULL
);
CREATE TABLE editorial_settings (
    name text PRIMARY KEY,
    encrypted_value text NOT NULL
);
