-- Citations displayed in homepage hero section
CREATE TABLE IF NOT EXISTS citations (
  id         uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  contenu    text        NOT NULL DEFAULT '',
  ordre      integer     NOT NULL DEFAULT 0,
  actif      boolean     NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE citations ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'citations' AND policyname = 'citations_public_read'
  ) THEN
    CREATE POLICY "citations_public_read" ON citations FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'citations' AND policyname = 'citations_auth_write'
  ) THEN
    CREATE POLICY "citations_auth_write" ON citations FOR ALL USING (auth.role() = 'authenticated');
  END IF;
END $$;

INSERT INTO citations (contenu, ordre, actif) VALUES
  ('82% des richesses créées en 2017 ont profité au 1% les plus riches — Oxfam', 0, true),
  ('Les 10% les plus riches émettent 50% des émissions mondiales de CO₂ — World Inequality Lab', 1, true),
  ('63 milliardaires français émettent autant que 50% de la population — Greenpeace', 2, true)
ON CONFLICT DO NOTHING;
