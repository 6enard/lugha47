const AUDIO_BASE = '/audio';

// Kikuyu number word audio: files live in /audio/kikuyu/numbers/, named after
// the phrase with underscores and plain letters (accents are stripped, e.g.
// "Igĩrĩ" → "igiri.m4a"). Files are added gradually; missing ones surface as
// "Audio not added yet".
export function kikuyuNumberAudio(phrase: string): string {
  const file = phrase
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .replace(/\s+/g, '_');
  return `${AUDIO_BASE}/kikuyu/numbers/${file}.m4a`;
}

// Read-through of the numbers 0-10, played from the 0-10 table page.
export function kikuyuNumbersReadThroughAudio(): string {
  return `${AUDIO_BASE}/kikuyu/numbers/zero_to_ten.m4a`;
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

// App-wide exclusive playback: every player registers a stop function before
// it starts, and starting a new clip pauses all others so two recordings can
// never overlap.
const activeStops = new Set<() => void>();

export function trackAudioPlayer(stop: () => void): void {
  activeStops.add(stop);
}

export function untrackAudioPlayer(stop: () => void): void {
  activeStops.delete(stop);
}

export function pauseOtherAudioPlayers(self?: () => void): void {
  for (const stop of Array.from(activeStops)) {
    if (stop === self) continue;
    activeStops.delete(stop);
    try {
      stop();
    } catch {
      // A stale stop function must never block the new clip from playing.
    }
  }
}

// Starts downloading audio files into the browser cache so they play
// instantly later. Uses fetch so parallel requests share connections and the
// browser's HTTP cache serves the later <audio> playback from disk. Resolves
// when every file in the batch has landed; a repeated call for a file still
// downloading waits on the original download instead of starting a second one.
// Failures are dropped from the cache so a later call can retry them.
const prefetchJobs = new Map<string, Promise<unknown>>();

export function prefetchAudio(urls: string[]): Promise<void> {
  const jobs = urls
    .filter(Boolean)
    .map((url) => {
      let job = prefetchJobs.get(url);
      if (!job) {
        job = fetch(url)
          .then((res) => {
            if (!res.ok) prefetchJobs.delete(url);
          })
          .catch(() => prefetchJobs.delete(url));
        prefetchJobs.set(url, job);
      }
      return job;
    });
  return Promise.all(jobs).then(() => undefined);
}

// Checks whether an audio file exists by trying to load its metadata.
// A slow connection can miss the deadline, so we retry before declaring the
// file missing, and remember files that were already confirmed once.
const confirmedAvailable = new Set<string>();

function probeOnce(src: string, timeoutMs: number): Promise<boolean> {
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
    setTimeout(() => done(false), timeoutMs);
    audio.src = src;
  });
}

export async function probeAudio(src: string): Promise<boolean> {
  if (confirmedAvailable.has(src)) return true;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (await probeOnce(src, 10000)) {
      confirmedAvailable.add(src);
      return true;
    }
  }
  return false;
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
