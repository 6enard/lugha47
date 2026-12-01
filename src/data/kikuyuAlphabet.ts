export interface AlphabetLesson {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  languageId: string;
}

export interface AlphabetContent {
  id: string;
  lessonId: string;
  section: 'alphabet';
  kind: 'letter' | 'vowel' | 'syllable';
  kalenjin: string;
  kikuyu: string;
  luo: string;
  kamba: string;
  luhya: string;
  gusii: string;
  somali: string;
  english: string;
  orderIndex: number;
}

import {
  kikuyuVowelRowAudio,
  kikuyuSyllableSetAudio,
} from '../lib/audio';

export interface AlphabetQuiz {
  id: string;
  lessonId: string;
  question: string;
  prompt?: string;
  options: {
    kalenjin: string;
    kikuyu: string;
    luo: string;
    kamba: string;
    luhya: string;
    gusii: string;
    somali: string;
  };
  orderIndex: number;
}

const LESSON_ID = 'kikuyu-alphabet';

const consonants = ['b', 'c', 'g', 'h', 'k', 'm', 'n', 'r', 't', 'y', 'mb', 'nd', 'nj', "ng'a", 'ny', 'ng', 'th', 'mw'];
const baseVowels = ['a', 'e', 'i', 'o', 'u'];
const syllableVowels = [...baseVowels, 'î', 'û'];
const vowels = syllableVowels;
const letters = ['A', 'B', 'C', 'G', 'H', 'K', 'M', 'N', 'R', 'T', 'W', 'Y'];

function buildSyllables(consonant: string): string[] {
  // For combos like ng'a, only the final vowel changes: ng'a, ng'e, ng'i, ng'o, ng'u, ng'î, ng'û
  const base = consonant.replace(/[aeiou]$/, '');
  return syllableVowels.map((v) => `${base}${v}`);
}

const empty = { kalenjin: '', luo: '', kamba: '', luhya: '', gusii: '', somali: '' };

export const kikuyuAlphabetLesson: AlphabetLesson = {
  id: LESSON_ID,
  title: 'The Kikuyu Alphabet',
  description: 'Learn the Kikuyu letters, vowels, and syllables',
  orderIndex: 0,
  languageId: 'kikuyu',
};

export const kikuyuAlphabetContent: AlphabetContent[] = (() => {
  const rows: AlphabetContent[] = [];
  let order = 1;

  for (const letter of letters) {
    rows.push({
      id: `content-kika-letter-${letter.toLowerCase()}`,
      lessonId: LESSON_ID,
      section: 'alphabet',
      kind: 'letter',
      kikuyu: letter,
      english: `Letter ${letter}`,
      orderIndex: order++,
      ...empty,
    });
  }

  for (const vowel of vowels) {
    rows.push({
      id: `content-kika-vowel-${vowel.charCodeAt(0)}`,
      lessonId: LESSON_ID,
      section: 'alphabet',
      kind: 'vowel',
      kikuyu: vowel,
      english: `Vowel ${vowel}`,
      orderIndex: order++,
      ...empty,
    });
  }

  for (const consonant of consonants) {
    for (const syllable of buildSyllables(consonant)) {
      rows.push({
        id: `content-kika-syllable-${syllable.replace(/[^a-zîû]/gi, '')}-${order}`,
        lessonId: LESSON_ID,
        section: 'alphabet',
        kind: 'syllable',
        kikuyu: syllable,
        english: `Syllable ${syllable}`,
        orderIndex: order++,
        ...empty,
      });
    }
  }

  return rows;
})();

interface QuizSample {
  prompt: string;
  question: string;
  answer: string;
  pool: string[];
  /** Group recording played before answering (listen-and-match questions). */
  audioSrc?: string;
}

const audioSamples: QuizSample[] = [
  // Listen-and-match: play a group recording, pick the syllable set it reads.
  // Distractors are same-vowel syllables from other consonants.
  ...(['b', 'c', 'k', 'mb', "ng'a", 'ng', 'th', 'mw'] as const).map((consonant) => {
    const label = consonant.endsWith("'") ? `${consonant}a` : consonant;
    const distractorConsonants = consonants.filter((c) => c !== consonant).slice(0, 8);
    return {
      prompt: 'Listen and match',
      question: `Listen to the recording. Which syllable set is being read?`,
      answer: buildSyllables(consonant)[0],
      pool: distractorConsonants.map((c) => buildSyllables(c)[0]),
      audioSrc: kikuyuSyllableSetAudio(consonant),
    };
  }),
  {
    prompt: 'Listen and match',
    question: 'Listen to the recording. Which vowel row is being read?',
    answer: 'a',
    pool: ['ba', 'ca', 'ka', 'mba'],
    audioSrc: kikuyuVowelRowAudio(),
  },
];

const syllableSets = consonants.map((c) => ({ c, syllables: buildSyllables(c) }));
const allSyllables = syllableSets.flatMap((s) => s.syllables);

const quizSamples: QuizSample[] = [
  // NOT in the alphabet (letters Kikuyu doesn't use)
  ...['D', 'L'].map((fake) => ({
    prompt: 'Know the alphabet',
    question: 'Which of these letters is NOT in the Kikuyu alphabet?',
    answer: fake,
    pool: letters,
  })),
  // Alphabet order — Kikuyu skips letters English speakers expect
  ...([
    ['C', 'G'],
    ['T', 'W'],
  ] as const).map(([after, answer]) => ({
    prompt: 'Alphabet order',
    question: `In the Kikuyu alphabet, which letter comes right after "${after}"?`,
    answer,
    pool: letters,
  })),
  // Vowel row knowledge
  {
    prompt: 'The vowel row',
    question: 'Kikuyu vowels follow the row a, e, i, o, u, î, û. Which vowel comes right after "o"?',
    answer: 'u',
    pool: [...vowels, 'ê', 'õ'],
  },
  {
    prompt: 'Counting vowels',
    question: 'How many vowels does the Kikuyu alphabet have?',
    answer: '7',
    pool: ['5', '6', '7', '8'],
  },
  // Complete the syllable set (one syllable hidden from the full set shown in the lesson).
  // Distractors are same-vowel syllables from other consonants, never ones already shown.
  ...([syllableSets[0], syllableSets[14]]).map(({ c, syllables }, i) => {
    const missingIndex = i % syllables.length;
    const answer = syllables[missingIndex];
    const shown = syllables.filter((_, idx) => idx !== missingIndex);
    const sameVowelElsewhere = consonants
      .filter((other) => other !== c)
      .slice(0, 8)
      .map((other) => buildSyllables(other)[missingIndex]);
    const label = c.endsWith("'") ? `${c}a` : c;
    return {
      prompt: `The "${label}" syllable set`,
      question: `Which syllable completes this set: ${shown.join(', ')}?`,
      answer,
      pool: sameVowelElsewhere,
    };
  }),
  // Syllables that cannot exist in Kikuyu (impossible consonants)
  ...['la', 'fa'].map((fake) => ({
    prompt: 'Know the syllables',
    question: 'Which of these syllables is NOT in the Kikuyu alphabet?',
    answer: fake,
    pool: allSyllables,
  })),
  // Circumflex recognition — vowel and syllable level
  {
    prompt: 'The two special vowels',
    question: 'Two Kikuyu vowels are written with a circumflex (ˆ). Which of these is one of them?',
    answer: 'û',
    pool: [...vowels, 'ê', 'õ'],
  },
  {
    prompt: 'Circumflex syllables',
    question: 'Which of these syllables uses a circumflex vowel (ˆ)?',
    answer: 'bû',
    pool: [...syllableSets[0].syllables.filter((s) => !/[îû]/.test(s)), ...buildSyllables('mb').filter((s) => !/[îû]/.test(s))],
  },
];

function pickDistractors(correct: string, pool: string[], count: number): string[] {
  const candidates = pool.filter((d) => d !== correct);
  const unique = Array.from(new Set(candidates));
  if (unique.length <= count) return unique;
  const step = unique.length / count;
  const picked: string[] = [];
  for (let i = 0; i < count; i++) {
    picked.push(unique[Math.floor(i * step)]);
  }
  return picked;
}

export const kikuyuAlphabetQuiz: AlphabetQuiz[] = [...quizSamples, ...audioSamples].map((sample, idx) => {
  const distractors = pickDistractors(sample.answer, sample.pool, 6);
  return {
    id: `quiz-kika-${idx + 1}`,
    lessonId: LESSON_ID,
    question: sample.question,
    prompt: sample.prompt,
    audioSrc: sample.audioSrc,
    options: {
      kalenjin: distractors[0] ?? '',
      kikuyu: sample.answer,
      luo: distractors[1] ?? '',
      kamba: distractors[2] ?? '',
      luhya: distractors[3] ?? '',
      gusii: distractors[4] ?? '',
      somali: distractors[5] ?? '',
    },
    orderIndex: idx + 1,
  };
});
