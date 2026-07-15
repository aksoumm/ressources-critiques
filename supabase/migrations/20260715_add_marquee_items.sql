-- Table des messages du bandeau défilant
CREATE TABLE IF NOT EXISTS marquee_items (
  id      uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  contenu text        NOT NULL DEFAULT '',
  ordre   integer     NOT NULL DEFAULT 0,
  actif   boolean     NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Lecture publique (front public)
ALTER TABLE marquee_items ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'marquee_items' AND policyname = 'marquee_public_read'
  ) THEN
    CREATE POLICY "marquee_public_read" ON marquee_items FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'marquee_items' AND policyname = 'marquee_auth_write'
  ) THEN
    CREATE POLICY "marquee_auth_write" ON marquee_items FOR ALL USING (auth.role() = 'authenticated');
  END IF;
END $$;

-- Données initiales (correspond aux messages actuellement en dur)
INSERT INTO marquee_items (contenu, ordre, actif) VALUES
  ('Mise à jour 2026', 0, true),
  ('Open source · GPL-3.0', 1, true),
  ('Contre l''oubli, contre la rente, contre l''inertie', 2, true),
  ('Lectures, podcasts, films, archives', 3, true),
  ('Savoir & action · bien commun', 4, true)
ON CONFLICT DO NOTHING;
