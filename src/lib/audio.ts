const AUDIO_BASE = '/audio';

// Per-line conversation audio: "kalenjin_conversation_1.m4a" ... "kalenjin_conversation_7.m4a",
// where the last file is the full conversation read-through.
export function kalenjinConversationAudio(lineNumber: number): string {
  return `${AUDIO_BASE}/kalenjin_conversation_${lineNumber}.m4a`;
}

export interface WordVariant {
  label: string;
  src: string;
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

export function kalenjinWordVariants(phrase: string): WordVariant[] {
  return phrase
    .split('/')
    .map((p) => cleanVariantName(p))
    .filter((v) => v.file.length > 0)
    .map((v) => ({ label: v.label, src: `${AUDIO_BASE}/${v.file}.m4a` }));
}
