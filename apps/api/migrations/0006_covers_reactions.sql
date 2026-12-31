ALTER TABLE editorial_posts ADD COLUMN cover_url text;

CREATE TABLE editorial_reactions (
    slug text NOT NULL REFERENCES editorial_posts(slug) ON DELETE CASCADE,
    visitor_hash text NOT NULL,
    kind text NOT NULL CHECK (kind IN ('like','useful','insightful','exciting')),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (slug, visitor_hash)
);
CREATE INDEX editorial_reactions_counts ON editorial_reactions(slug, kind);

CREATE TABLE reaction_limits (
    identity text NOT NULL,
    bucket bigint NOT NULL,
    attempts integer NOT NULL,
    PRIMARY KEY (identity, bucket)
);
CREATE INDEX reaction_limits_bucket ON reaction_limits(bucket);
