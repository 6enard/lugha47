const AUDIO_BASE = '/audio';

// Kikuyu number word audio: files live in /audio/kikuyu/lesson-numbers/, named
// after the phrase with underscores and plain letters (accents are stripped,
// e.g. "Igĩrĩ" → "igiri.m4a"). Files are added gradually; missing ones surface
// as "Audio not added yet".
export function kikuyuNumberAudio(phrase: string): string {
  const file = phrase
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .replace(/\s+/g, '_');
  return `${AUDIO_BASE}/kikuyu/lesson-numbers/${file}.m4a`;
}

// Per-line conversation audio, namespaced by language and lesson:
//   lesson 1: "kalenjin_conversation_1.m4a" ... "kalenjin_conversation_7.m4a"
//   lesson 2+: "kalenjin_lesson_2_conversation_1.m4a" ... (last file = full read-through)
export function kalenjinConversationAudio(lineNumber: number): string {
  return `${AUDIO_BASE}/kalenjin/lesson-1/kalenjin_conversation_${lineNumber}.m4a`;
}

export function kalenjinLessonConversationAudio(lessonNumber: number, lineNumber: number): string {
  if (lessonNumber === 1) return kalenjinConversationAudio(lineNumber);
  return `${AUDIO_BASE}/kalenjin/lesson-${lessonNumber}/kalenjin_lesson_${lessonNumber}_conversation_${lineNumber}.m4a`;
}

// Kikuyu alphabet group audio: one file for the whole vowel row, one per
// consonant's syllable set (ng' and ng are distinct files), one for the full
// alphabet read-through.
export function kikuyuVowelRowAudio(): string {
  return `${AUDIO_BASE}/kikuyu/alphabet/kikuyu_vowels.m4a`;
}

export function kikuyuSyllableSetAudio(consonant: string): string {
  return `${AUDIO_BASE}/kikuyu/alphabet/kikuyu_${consonant}_syllables.m4a`;
}

export function kikuyuAlphabetAudio(): string {
  return `${AUDIO_BASE}/kikuyu/alphabet/kikuyu_alphabet.m4a`;
}

// Checks whether an audio file exists by trying to load its metadata.
export function probeAudio(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      audio.removeAttribute('src');
      resolve(ok);
    };
    audio.onloadedmetadata = () => done(true);
    audio.onerror = () => done(false);
    setTimeout(() => done(false), 5000);
    audio.src = src;
  });
}

export interface WordVariant {
  label: string;
  src: string;
}

export interface WordAudioOptions {
  /** Lesson folder to look in, e.g. 2 for "lesson-2". Defaults to lesson 1. */
  lessonNumber?: number;
}

// One audio entry per synonym variant, e.g. "Ichamegei / Imi komye" yields
// two entries so both pronunciations can be offered when files exist.
// File names drop punctuation (files are named without it) and use underscores.
function cleanVariantName(phrase: string): { label: string; file: string } {
  const noParens = phrase.replace(/\([^)]*\)/g, '').trim();
  const file = noParens
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_');
  return { label: noParens, file };
}

export function kalenjinWordVariants(
  phrase: string,
  options: WordAudioOptions = {}
): WordVariant[] {
  const folder = options.lessonNumber
    ? `lesson-${options.lessonNumber}`
    : 'lesson-1';
  return phrase
    .split('/')
    .map((p) => cleanVariantName(p))
    .filter((v) => v.file.length > 0)
    .map((v) => ({ label: v.label, src: `${AUDIO_BASE}/kalenjin/${folder}/${v.file}.m4a` }));
}
