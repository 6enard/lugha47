// Kikuyu text helpers.
//
// Content authors type circumflexes as ^ after a letter (e.g. "ki^bu^gu^").
// The display converts each ^ onto the previous vowel using precomposed
// characters: a→â, e→ê, i→ĩ, o→ô, u→ũ.
const CIRCUMFLEX: Record<string, string> = {
  a: 'â',
  e: 'ê',
  i: 'ĩ',
  o: 'ô',
  u: 'ũ',
  A: 'Â',
  E: 'Ê',
  I: 'Ĩ',
  O: 'Ô',
  U: 'Û',
};

export function applyCircumflex(text: string): string {
  if (!text.includes('^')) return text;
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '^') {
      const prev = out[out.length - 1];
      const mapped = prev ? CIRCUMFLEX[prev] : undefined;
      if (mapped) out = out.slice(0, -1) + mapped;
      continue;
    }
    out += ch;
  }
  return out;
}
