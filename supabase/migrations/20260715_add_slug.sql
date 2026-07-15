-- Enable unaccent extension for accent-insensitive slug generation
CREATE EXTENSION IF NOT EXISTS unaccent;

-- ── posts ──────────────────────────────────────────────────────────────────
ALTER TABLE posts ADD COLUMN IF NOT EXISTS slug text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'posts_slug_unique'
  ) THEN
    ALTER TABLE posts ADD CONSTRAINT posts_slug_unique UNIQUE (slug);
  END IF;
END;
$$;

-- Generate slugs for existing posts without one
DO $$
DECLARE
  rec      RECORD;
  base_slug text;
  final_slug text;
  counter  integer;
BEGIN
  FOR rec IN
    SELECT id, titre FROM posts WHERE slug IS NULL OR slug = '' ORDER BY published_at ASC NULLS LAST
  LOOP
    base_slug := trim(
      both '-' from
      regexp_replace(
        lower(unaccent(coalesce(rec.titre, 'ressource'))),
        '[^a-z0-9]+', '-', 'g'
      )
    );
    IF base_slug = '' THEN base_slug := 'ressource'; END IF;

    final_slug := base_slug;
    counter    := 2;
    WHILE EXISTS (SELECT 1 FROM posts WHERE slug = final_slug) LOOP
      final_slug := base_slug || '-' || counter;
      counter    := counter + 1;
    END LOOP;

    UPDATE posts SET slug = final_slug WHERE id = rec.id;
  END LOOP;
END;
$$;

-- ── comptes ─────────────────────────────────────────────────────────────────
ALTER TABLE comptes ADD COLUMN IF NOT EXISTS slug text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'comptes_slug_unique'
  ) THEN
    ALTER TABLE comptes ADD CONSTRAINT comptes_slug_unique UNIQUE (slug);
  END IF;
END;
$$;

-- Generate slugs for existing comptes without one
DO $$
DECLARE
  rec       RECORD;
  base_slug text;
  final_slug text;
  counter   integer;
BEGIN
  FOR rec IN
    SELECT id, titre FROM comptes WHERE slug IS NULL OR slug = '' ORDER BY published_at ASC NULLS LAST
  LOOP
    base_slug := trim(
      both '-' from
      regexp_replace(
        lower(unaccent(coalesce(rec.titre, 'compte'))),
        '[^a-z0-9]+', '-', 'g'
      )
    );
    IF base_slug = '' THEN base_slug := 'compte'; END IF;

    final_slug := base_slug;
    counter    := 2;
    WHILE EXISTS (SELECT 1 FROM comptes WHERE slug = final_slug) LOOP
      final_slug := base_slug || '-' || counter;
      counter    := counter + 1;
    END LOOP;

    UPDATE comptes SET slug = final_slug WHERE id = rec.id;
  END LOOP;
END;
$$;
