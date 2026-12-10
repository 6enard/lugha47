/*
# Store user progress, quiz results and language choices in Supabase

1. Fixed tables
- `quiz_results` (existing): its four row-security rules compared the row owner
  against the database role name (`CURRENT_USER`), which never matches a real
  user id, so every read and write was blocked. The rules are replaced with
  owner checks that compare the row's `user_id` against the signed-in user's
  auth id.

2. New tables
- `user_progress` — one row per user per lesson: whether it is completed, when
  it was completed, and when it was last updated. Primary key: (user_id, lesson_id).
- `user_languages` — which language(s) each user has picked. Primary key:
  (user_id, language_id).

3. Security
- Row Level Security enabled on all three tables.
- New rules scoped to `authenticated` only: each signed-in user can read and
  change ONLY their own rows (user_id must equal their auth id). Anonymous
  visitors can do nothing on these tables.
- Privileges: SELECT, INSERT, UPDATE, DELETE granted to `authenticated` only;
  the over-broad anonymous grant previously on `quiz_results` is revoked.
- Added an index on `quiz_results.user_id` for fast per-user score lookups.

4. Notes
- `user_id` columns are text (the app uses Firebase-style string user ids) and
  default to the signed-in user's id, so inserts omitting user_id still pass
  the ownership check.
- Safe to re-run: table creation uses IF NOT EXISTS, policies are dropped
  before recreation.
*/

-- ── quiz_results: replace broken owner rules ─────────────────────────────
DROP POLICY IF EXISTS "Users can delete own quiz results" ON quiz_results;
DROP POLICY IF EXISTS "Users can insert own quiz results" ON quiz_results;
DROP POLICY IF EXISTS "Users can update own quiz results" ON quiz_results;
DROP POLICY IF EXISTS "Users can view own quiz results" ON quiz_results;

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

CREATE INDEX IF NOT EXISTS idx_quiz_results_user_id ON quiz_results (user_id);

-- ── user_progress: lesson completion per user ────────────────────────────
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

-- ── user_languages: selected language per user ───────────────────────────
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