/*
# Grant anon SELECT on quiz_results

1. Modified Tables
- `quiz_results`: adds a SELECT grant for the `anon` role.

2. Security
- No RLS change: row level security stays enabled, and all four policies remain scoped to `authenticated` with ownership checks.
- The other two tables (`user_progress`, `user_languages`) already grant SELECT to `anon`; this brings `quiz_results` in line so pre-sign-in reads return empty results instead of permission errors.
- Since no policy targets `anon`, anonymous visitors still see zero rows.
*/

GRANT SELECT ON public.quiz_results TO anon;
