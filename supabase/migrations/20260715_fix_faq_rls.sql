-- Fix: allow authenticated users to delete FAQ entries
-- Without this policy, Supabase silently ignores DELETE (returns error: null, data: [])
-- which caused optimistic UI updates to fire while the DB row was never deleted.

ALTER TABLE faq ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'faq' AND policyname = 'faq_public_read'
  ) THEN
    CREATE POLICY "faq_public_read" ON faq FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'faq' AND policyname = 'faq_auth_write'
  ) THEN
    CREATE POLICY "faq_auth_write" ON faq FOR ALL USING (auth.role() = 'authenticated');
  END IF;
END $$;
