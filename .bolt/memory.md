# Project memory

## Product intent & audience

- Language learning app teaching Kalenjin (Kenyan language) through lessons with conversations, translation tables, flashcards, and quizzes.
- Audience: English speakers learning Kalenjin phrases and greetings.
- Lessons combine bilingual content: English meaning alongside Kalenjin translation.
- Audio pronunciation feature added to Kalenjin Lesson 1: users listen to real pronunciation, record themselves, and compare side-by-side.

## Brand personality & voice

- Conversational, practical, and friendly — content uses real dialogues between named speakers (Kiprono, Chelimo) to teach everyday phrases.
- Kalenjin phrases are presented in informal/phonetic romanization (e.g. "Imi komye?", "Mwa?"), not strict orthography.

## Visual design & UX direction

- LessonViewer renders different section types: conversation (chat bubbles per speaker), translation tables (numbered rows), and flashcards.
- Matching exercise: users pair Kalenjin phrase cards with English meaning cards across two columns.
- When a pair matches, a curved colored connector line is drawn from the edge of one card to the other; each pair uses a distinct color (blue, green, orange, purple, red, teal, …) for visual differentiation.
- Connector lines update automatically on layout shifts (e.g. record/play buttons appearing, window resize).
- On narrow screens where columns stack vertically, connector lines curve down instead of across.
- New full-conversation slide inserted before the translation table in Lesson 1 — shows entire Kiprono/Chelimo exchange in one view with Listen/Record/Compare panel.
- Per-line audio controls on conversation lines (Listen, Record, Playback, Compare).
- Per-row audio controls on translation table rows (Listen + Record).
- Missing audio files show "Audio not added yet" instead of an error — allows gradual file addition.
- Quizzes accessible via a button at the bottom of a lesson page.
- Clean table layout for phrase lists; numbered rows pairing Kalenjin phrase with English meaning.
- Conversation speakers now shown as cartoon avatar characters instead of letter-in-colored-circle; each speaker gets a consistent, deterministic character (face, skin tone, shirt color, hairstyle derived from their name) so the same person looks identical across all lines and the full-conversation view.

## Decisions, constraints & rationale

- Vite + React framework.
- Lesson data lives in a seed service with a version number; seed version is bumped when lesson content changes.
- Data model supports `conversation` sections, `table` sections, flashcards, and quizzes.
- Quizzes are generated from the lesson's translation table and conversation content.
- Audio files stored in `public/audio/` as `.m4a`.
- Conversation audio naming: `kalenjin conversation N.m4a` (1–7), where file 7 is the full read-through used on the full-conversation slide.
- Translation word audio naming: lowercase Kalenjin phrase, first variant only (e.g. `iyamune.m4a`, `koiru komye.m4a`, `mami ngal.m4a`).
- Audio feature is scoped to Lesson 1 only (per user request).
- Microphone recording requires HTTPS or localhost — browsers block mic access otherwise.
- User manually adds audio files; code gracefully handles missing files.
- "Dynamic sounds": conversation lines auto-play their recording as each line is revealed, with a Sound on/off toggle beside the conversation intro. Manual Listen/Record/Compare buttons unchanged.
- Browser autoplay policy: audio only plays automatically after user interaction with the page; opening a lesson via tap satisfies this, but the very first line on a fresh page load may need a tap.
- Fixed a database sync bug: a quiz question carried an empty audio field the database rejected, causing "Auto-seed failed" and blocking lesson/quiz saves; empty audio fields no longer break syncing.

## Open questions & assumptions

- Whether audio features will be extended to lessons beyond Lesson 1.
- Whether additional Kalenjin lessons will follow the same sections pattern or revert to flashcards.
- Whether the matching exercise is specific to Lesson 1 or will appear in other lessons.
- Whether the app will support other languages beyond Kalenjin (structure is language-agnostic but only Kalenjin is seeded).
- Whether auto-play of conversation lines should apply to other lesson sections or future lessons.
- No explicit styling system or design tokens requested; UI uses default component styling plus the new avatar component.