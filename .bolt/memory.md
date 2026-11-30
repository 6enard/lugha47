# Project memory

## Product intent & audience

- Language learning app teaching Kalenjin (Kenyan language) through lessons with conversations, translation tables, flashcards, and quizzes.
- Audience: English speakers learning Kalenjin phrases and greetings.
- Lessons combine bilingual content: English meaning alongside Kalenjin translation.

## Brand personality & voice

- Conversational, practical, and friendly — content uses real dialogues between named speakers (e.g. Kiprono, Chelimo) to teach everyday phrases.
- Kalenjin phrases are presented in informal/phonetic romanization (e.g. "Imi komye?", "Mwa?"), not strict orthography.

## Visual design & UX direction

- LessonViewer renders different section types: conversation (chat bubbles per speaker), translation tables (numbered rows), and flashcards.
- Quizzes accessible via a button at the bottom of a lesson page.
- Lessons can use either traditional flashcard flow or newer "sections" structure (conversation + table) — both code paths maintained.
- Clean table layout for phrase lists; numbered rows pairing Kalenjin phrase with English meaning.

## Decisions, constraints & rationale

- Vite + React framework.
- Lesson data lives in a seed service with a version number; seed version is bumped when lesson content changes.
- Data model extended to support `conversation` sections (speaker + English + Kalenjin lines) and `table` sections (numbered Kalenjin→English rows) alongside existing flashcards and quizzes.
- Quizzes are generated from the lesson's translation table and conversation content.
- LessonContent component stays in its own module — not inlined into Quiz.tsx.
- User provides raw content in the format `Speaker: English phrase - Kalenjin phrase`; this is structured into lesson data programmatically.

## Open questions & assumptions

- Whether additional Kalenjin lessons beyond the first will follow the same sections pattern or revert to flashcards.
- Whether the app will support other languages beyond Kalenjin (current structure appears language-agnostic but only Kalenjin is seeded).
- No explicit styling system or design tokens have been requested; UI uses default component styling.