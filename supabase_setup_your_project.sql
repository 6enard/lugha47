-- ══════════════════════════════════════════════════════════════════
-- LUGHA47 — Supabase database setup (run once, takes a few seconds)
-- ══════════════════════════════════════════════════════════════════
-- WHERE TO RUN:
--   1. Go to https://supabase.com/dashboard and open your project
--      (ivrulbhjczeyeiouwwxe).
--   2. In the left sidebar, click the "SQL Editor" icon.
--   3. Click "New query", paste this ENTIRE file, and click "Run".
--   4. You should see "Success. No rows returned".

-- ── 1. Quiz results ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quiz_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  lesson_id text NOT NULL,
  language_id text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  total_questions integer NOT NULL,
  percentage integer NOT NULL DEFAULT 0,
  completed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quiz_results_user_id ON quiz_results (user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_results_lesson_id ON quiz_results (lesson_id);
CREATE INDEX IF NOT EXISTS idx_quiz_results_user_lesson ON quiz_results (user_id, lesson_id);

ALTER TABLE quiz_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_quiz_results" ON quiz_results;
CREATE POLICY "select_own_quiz_results" ON quiz_results
FOR SELECT TO authenticated
USING (user_id = auth.uid()::text);

DROP POLICY IF EXISTS "insert_own_quiz_results" ON quiz_results;
CREATE POLICY "insert_own_quiz_results" ON quiz_results
FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid()::text);

DROP POLICY IF EXISTS "update_own_quiz_results" ON quiz_results;
CREATE POLICY "update_own_quiz_results" ON quiz_results
FOR UPDATE TO authenticated
USING (user_id = auth.uid()::text)
WITH CHECK (user_id = auth.uid()::text);

DROP POLICY IF EXISTS "delete_own_quiz_results" ON quiz_results;
CREATE POLICY "delete_own_quiz_results" ON quiz_results
FOR DELETE TO authenticated
USING (user_id = auth.uid()::text);

REVOKE ALL ON quiz_results FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON quiz_results TO authenticated;

-- ── 2. Lesson completion per user ──────────────────────────────────
CREATE TABLE IF NOT EXISTS user_progress (
  user_id text NOT NULL DEFAULT auth.uid()::text,
  lesson_id text NOT NULL,
  completed boolean NOT NULL DEFAULT true,
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON user_progress TO authenticated;

DROP POLICY IF EXISTS "select_own_user_progress" ON user_progress;
CREATE POLICY "select_own_user_progress" ON user_progress
FOR SELECT TO authenticated
USING (user_id = auth.uid()::text);

DROP POLICY IF EXISTS "insert_own_user_progress" ON user_progress;
CREATE POLICY "insert_own_user_progress" ON user_progress
FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid()::text);

DROP POLICY IF EXISTS "update_own_user_progress" ON user_progress;
CREATE POLICY "update_own_user_progress" ON user_progress
FOR UPDATE TO authenticated
USING (user_id = auth.uid()::text)
WITH CHECK (user_id = auth.uid()::text);

DROP POLICY IF EXISTS "delete_own_user_progress" ON user_progress;
CREATE POLICY "delete_own_user_progress" ON user_progress
FOR DELETE TO authenticated
USING (user_id = auth.uid()::text);

-- ── 3. Language selection per user ─────────────────────────────────
CREATE TABLE IF NOT EXISTS user_languages (
  user_id text NOT NULL DEFAULT auth.uid()::text,
  language_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, language_id)
);

ALTER TABLE user_languages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON user_languages TO authenticated;

DROP POLICY IF EXISTS "select_own_user_languages" ON user_languages;
CREATE POLICY "select_own_user_languages" ON user_languages
FOR SELECT TO authenticated
USING (user_id = auth.uid()::text);

DROP POLICY IF EXISTS "insert_own_user_languages" ON user_languages;
CREATE POLICY "insert_own_user_languages" ON user_languages
FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid()::text);

DROP POLICY IF EXISTS "update_own_user_languages" ON user_languages;
CREATE POLICY "update_own_user_languages" ON user_languages
FOR UPDATE TO authenticated
USING (user_id = auth.uid()::text)
WITH CHECK (user_id = auth.uid()::text);

DROP POLICY IF EXISTS "delete_own_user_languages" ON user_languages;
CREATE POLICY "delete_own_user_languages" ON user_languages
FOR DELETE TO authenticated
USING (user_id = auth.uid()::text);
