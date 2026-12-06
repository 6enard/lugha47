# Project memory

## Product intent & audience

- Language learning app teaching Kalenjin (Kenyan language) through lessons with conversations, translation tables, flashcards, and quizzes.
- Audience: English speakers learning Kalenjin phrases and greetings.
- Lessons combine bilingual content: English meaning alongside Kalenjin translation.
- Audio pronunciation feature added to Kalenjin Lesson 1: users listen to real pronunciation, record themselves, and compare side-by-side.
- Scoring system tracks correct responses across practice (conversation/table lines) and quiz questions, with a combined summary shown on the results screen at the end of each lesson.

## Brand personality & voice

- Conversational, practical, and friendly — content uses real dialogues between named speakers (Kiprono, Chelimo) to teach everyday phrases.
- Kalenjin phrases are presented in informal/phonetic romanization (e.g. "Imi komye?", "Mwa?"), not strict orthography.
- Score feedback uses friendly encouragement ("Nice — sounds like the original!" / "Keep practicing — try another take").

## Visual design & UX direction

- LessonViewer renders different section types: conversation (chat bubbles per speaker), translation tables (numbered rows), and flashcards.
- Matching exercise: users pair Kalenjin phrase cards with English meaning cards across two columns; matched pairs get curved colored connector lines (distinct color per pair: blue, green, orange, purple, red, teal, …).
- Connector lines update automatically on layout shifts (record/play buttons appearing, window resize); on narrow stacked layouts they curve down instead of across.
- Full-conversation slide inserted before the translation table in Lesson 1 — shows entire Kiprono/Chelimo exchange with Listen/Record/Compare panel.
- Per-line audio controls on conversation lines (Listen, Record, Playback, Compare); per-row audio on table rows (Listen + Record).
- Missing audio files show "Audio not added yet" instead of an error.
- Quizzes accessible via a button at the bottom of a lesson page.
- Conversation speakers shown as deterministic cartoon avatars (face, skin tone, shirt color, hairstyle derived from name) — consistent across lines and full-conversation view.
- Scoring UX: after Compare during practice, learners self-report via "Did you match the original?" Yes / Not yet buttons with friendly confirmation feedback. Results screen shows two side-by-side summary cards (speaking practice: matched/attempted; quiz: correct/total). Speaking card only appears if at least one line was practiced.

## Decisions, constraints & rationale

- Vite + React framework.
- Lesson data lives in a seed service with a version number; seed version is bumped when lesson content changes.
- Data model supports `conversation` sections, `table` sections, flashcards, and quizzes; quizzes are generated from the lesson's translation table and conversation content.
- Audio files stored in `public/audio/` as `.m4a`. Conversation audio naming: `kalenjin conversation N.m4a` (1–7), file 7 is the full read-through. Translation word audio: lowercase Kalenjin phrase, first variant only (e.g. `iyamune.m4a`).
- Audio feature is scoped to Lesson 1 only (per user request).
- Microphone recording requires HTTPS or localhost — browsers block mic access otherwise.
- User manually adds audio files; code gracefully handles missing files.
- "Dynamic sounds": conversation lines auto-play as revealed, with a Sound on/off toggle; autoplay only works after user interaction (browser policy).
- Fixed a database sync bug: empty audio fields on quiz questions caused "Auto-seed failed"; empty audio fields no longer break syncing.
- Scoring: practice tally resets when opening a different lesson so each summary reflects that lesson. Speaking score is self-checked by the learner after comparing recordings — deliberately avoids speech-recognition services.
- Practice scoring is wired via the lesson screen (lines report results) and passed into the Quiz component to combine with quiz answers on the results screen.

## Open questions & assumptions

- Whether audio features and scoring will be extended to lessons beyond Lesson 1.
- Whether practice summaries should be persisted/stored alongside quiz results so progress is visible across sessions (suggested as possible future step, not yet requested).
- Whether additional Kalenjin lessons will follow the same sections pattern or revert to flashcards.
- Whether the matching exercise is specific to Lesson 1 or will appear in other lessons.
- Whether the app will support other languages beyond Kalenjin (structure is language-agnostic but only Kalenjin is seeded).
- Whether auto-play of conversation lines should apply to other lesson sections or future lessons.
- No explicit styling system or design tokens requested; UI uses default component styling plus the avatar component.