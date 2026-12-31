CREATE TABLE admin_login_limits (
    identity text NOT NULL,
    bucket bigint NOT NULL,
    attempts integer NOT NULL,
    PRIMARY KEY (identity, bucket)
);
CREATE INDEX admin_login_limits_bucket ON admin_login_limits(bucket);
