# Project memory

## Product intent & audience

- Language learning app teaching African languages — Kalenjin (Kenyan) and Kikuyu — through lessons with conversations, translation tables, flashcards, and quizzes.
- Audience: English speakers learning everyday phrases, greetings, and numbers.
- Lessons combine bilingual content: English meaning alongside target-language translation.
- Audio pronunciation feature: users listen to real recordings, record themselves, and compare side-by-side. Covers Kalenjin Lesson 1 and Kikuyu Numbers lesson.
- Scoring tracks correct responses across practice and quiz questions; results screen shows combined summary.
- Results screen: 1–3 star rating (gold stars pop in staggered): 3 stars at ≥90% combined, 2 at ≥70%, 1 otherwise. Combined % counts speaking lines practiced + quiz questions.
- Best quiz scores per lesson are persisted online and shown as percentage badges on lesson list items.
- App has a sign-in flow ("Start Learning" requires being signed in); guest browsing is possible when sign-in can't be verified.

## Brand personality & voice

- Conversational, practical, friendly — real dialogues between named speakers teach everyday phrases.
- Phrases presented in informal/phonetic romanization, not strict orthography.
- Score feedback uses friendly encouragement ("Nice — sounds like the original!" / "Keep practicing — try another take").

## Visual design & UX direction

- LessonViewer renders section types: conversation (chat bubbles per speaker), translation tables (numbered rows), flashcards.
- Matching exercise: pair phrase/meaning cards across two columns; matched pairs get curved colored connector lines (distinct color per pair); lines curve down on narrow stacked layouts.
- Full-conversation/read-through slide with Listen/Record/Compare panel; per-line audio controls on conversation lines, per-row on table rows.
- Synonym table cells render each variant as its own listen button.
- Missing audio files show "Audio not added yet" instead of an error.
- Quizzes accessible via a button at the bottom of a lesson page.
- Deterministic cartoon avatars derived from speaker names, consistent across views.
- Results screen: staggered pop-in stars, then side-by-side summary cards (speaking card only if at least one line practiced).
- Kikuyu Numbers lesson uses grouped pages (0–10, 11–19, 20s, hundreds and beyond) with a 15-question quiz.
- Per-audio-button loading feedback: pulsing icon + "Loading…" on the tapped Listen button, plus a "Loading audio…" status note next to buttons (also on quiz Play audio) so slow clips never look broken.

## Decisions, constraints & rationale

- Vite + React framework.
- Lesson data lives in a seed service with a version number; version bumped when lesson content changes. Lesson/language lists come from bundled data and should render instantly — no screen may block on network before showing them.
- Non-blocking best-scores: lesson list renders immediately; score badges hydrate in the background from the online database.
- Data model supports `conversation` sections, `table` sections, flashcards, quizzes; quizzes generated from lesson tables/conversation.
- Audio files stored as `.m4a` under `public/audio/`. Kalenjin: `kalenjin conversation N.m4a`; word audio uses lowercase phrase filename. Kikuyu numbers audio in a `numbers` folder; compound numbers use underscores in filenames. A `zero_to_ten.m4a` read-through wired atop the 0–10 page.
- Exclusive audio playback (app-wide): starting any clip instantly stops any currently playing clip. Shared helper wired into all playback sites.
- Audio loading strategy: no bulk prefetch; each clip loads individually on first tap with visible per-button loading feedback; played clips are browser-cached.
- Microphone recording requires HTTPS or localhost.
- User manually adds audio files; code gracefully handles missing files. Some compound numbers (e.g. 21–29) still lack recordings.
- "Dynamic sounds": conversation lines auto-play as revealed, with Sound on/off toggle; autoplay only after user interaction.
- Speaking score is self-checked ("Did you match the original?" Yes / Not yet) — deliberately avoids speech recognition.
- Practice scoring wired via lesson screen into Quiz component; tally resets when opening a different lesson.
- Auth gate must not block the app: a timeout opens the app as guest if the auth check doesn't answer in a few seconds; sign-in works normally when reachable.
- **Supabase is the sole backend** (auth + data); Firebase fully removed. Sign-up/log-in use Supabase email/password auth. Tables: quiz results, lesson completion, and per-user language choice. RLS: each signed-in user reads/writes only their own rows; anonymous privileges revoked.
- **Backend pointed at the user's own Supabase project `ivrulbhjczeyeiouwwxe` (`https://ivrulbhjczeyeiouwwxe.supabase.co`). Confirmed reachable; all tables exist.**
- Connection settings live in a `.env` file (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`). App crashes with "supabaseUrl is required" if `.env` is missing.
- **Auth blocker (current): "email rate limit exceeded" on sign-up/login.** Cause: Supabase's "Confirm email" is ON and free-tier confirmation-email quota was exhausted by repeated attempts; no accounts were created. **Fix given to user: disable "Confirm email" in Supabase dashboard (Authentication → Sign In / Providers → Email → toggle off)** — the app doesn't rely on email confirmation, and this permanently avoids the email quota. Alternative: wait ~1 hour and retry.
- The anon key in `.env` is now accepted (requests reach the project), so the earlier wrong-key issue appears resolved.
- Users must (re-)sign-up on this project; no data migration from the old project.

## Open questions & assumptions

- **Awaiting user confirmation** that "Confirm email" was disabled and sign-up now works; verify end to end once they respond.
- Whether audio/scoring/star ratings will extend to all Kikuyu lessons and remaining Kalenjin lessons.
- Whether practice summaries should be persisted across sessions (best scores already persist online).
- Whether future lessons follow the same sections pattern or revert to flashcards.
- Whether the matching exercise appears beyond its current lesson(s).
- Whether the app will support more languages beyond Kalenjin and Kikuyu (structure is language-agnostic).
- User has not added recordings for some compound Kikuyu numbers yet; may add later.
- Whether fully on-demand audio is acceptable on very slow connections — revisit if first-play latency complaints return.
- Offline behavior of the online best-scores store not yet specified.
- Exact guest-mode behavior details (e.g. whether guests should be prompted again to sign in before scoring/practice) not yet specified.