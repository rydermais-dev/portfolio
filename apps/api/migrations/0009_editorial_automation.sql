CREATE TABLE editorial_automation (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    enabled boolean NOT NULL DEFAULT false,
    min_hours integer NOT NULL DEFAULT 24 CHECK (min_hours BETWEEN 1 AND 720),
    max_hours integer NOT NULL DEFAULT 72 CHECK (max_hours BETWEEN min_hours AND 720),
    daily_request_limit integer NOT NULL DEFAULT 10 CHECK (daily_request_limit BETWEEN 1 AND 1000),
    model text NOT NULL DEFAULT 'gemini-helium',
    topics text NOT NULL DEFAULT '',
    auto_translate boolean NOT NULL DEFAULT false,
    auto_publish boolean NOT NULL DEFAULT false,
    next_run_at timestamptz,
    last_run_at timestamptz,
    last_status text NOT NULL DEFAULT 'never'
);
INSERT INTO editorial_automation(singleton) VALUES (true);
CREATE TABLE editorial_ai_usage (
    day date PRIMARY KEY,
    requests integer NOT NULL CHECK (requests >= 0)
);
