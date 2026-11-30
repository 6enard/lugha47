const AUDIO_BASE = '/audio';

// Per-line conversation audio: "kalenjin conversation 1.m4a" ... "kalenjin conversation 7.m4a",
// where the last file is the full conversation read-through.
export function kalenjinConversationAudio(lineNumber: number): string {
  return `${AUDIO_BASE}/${encodeURIComponent(`kalenjin conversation ${lineNumber}`)}.m4a`;
}

// Word audio named after the Kalenjin phrase, e.g. "iyamune.m4a".
// Uses the first variant of phrases like "Ru komye / Rune tala" and drops parenthetical notes.
export function kalenjinWordAudio(phrase: string): string {
  const name = phrase
    .split('/')[0]
    .replace(/\([^)]*\)/g, '')
    .trim()
    .toLowerCase();
  return `${AUDIO_BASE}/${encodeURIComponent(name)}.m4a`;
}
