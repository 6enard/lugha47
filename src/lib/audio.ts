const AUDIO_BASE = '/audio';

// Per-line conversation audio: "kalenjin_conversation_1.m4a" ... "kalenjin_conversation_7.m4a",
// where the last file is the full conversation read-through.
export function kalenjinConversationAudio(lineNumber: number): string {
  return `${AUDIO_BASE}/kalenjin_conversation_${lineNumber}.m4a`;
}

// Word audio named after the Kalenjin phrase with underscores, e.g. "iyamune.m4a".
// Punctuation like "?" or "." is dropped (files are named without it), and the first
// variant of phrases like "Ru komye / Rune tala" is used.
export function kalenjinWordAudio(phrase: string): string {
  const name = phrase
    .split('/')[0]
    .replace(/\([^)]*\)/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_');
  return `${AUDIO_BASE}/${name}.m4a`;
}
