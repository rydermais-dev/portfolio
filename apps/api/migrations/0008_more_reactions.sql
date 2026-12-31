ALTER TABLE editorial_reactions DROP CONSTRAINT editorial_reactions_kind_check;
ALTER TABLE editorial_reactions ADD CONSTRAINT editorial_reactions_kind_check
    CHECK (kind IN ('like','useful','insightful','exciting','love','laugh','wow','brilliant','curious'));
