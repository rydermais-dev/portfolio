CREATE TABLE editorial_media (
    id text PRIMARY KEY CHECK (id ~ '^[a-f0-9]{64}$'),
    filename text NOT NULL,
    ready boolean NOT NULL DEFAULT false,
    variants jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE editorial_post_media (
    slug text NOT NULL REFERENCES editorial_posts(slug) ON DELETE CASCADE,
    media_id text NOT NULL REFERENCES editorial_media(id),
    PRIMARY KEY (slug, media_id)
);
CREATE INDEX editorial_post_media_id ON editorial_post_media(media_id);

