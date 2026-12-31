CREATE TABLE news_snapshots (
    name text PRIMARY KEY,
    payload text NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);
