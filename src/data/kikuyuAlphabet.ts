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

const consonants = ['b', 'c', 'g', 'h', 'm', 'r', 'w', 'k', 'n', 't', 'y', 'mb', 'nd', 'ny', "ng'a", 'th', 'mw'];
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
}

const syllableSets = consonants.map((c) => ({ c, syllables: buildSyllables(c) }));
const allSyllables = syllableSets.flatMap((s) => s.syllables);

const quizSamples: QuizSample[] = [
  // Letters that do not exist in Kikuyu (real letters as options)
  ...['D', 'F', 'J', 'L', 'P'].map((fake) => ({
    prompt: 'Know the alphabet',
    question: 'Which of these letters is NOT in the Kikuyu alphabet?',
    answer: fake,
    pool: letters,
  })),
  // Vowels that do not exist in Kikuyu (real vowels as options)
  ...['ê', 'õ'].map((fake) => ({
    prompt: 'Know the vowels',
    question: 'Which of these is NOT a Kikuyu vowel?',
    answer: fake,
    pool: vowels,
  })),
  {
    prompt: 'Vowel order',
    question: 'In the Kikuyu vowel row a, e, i, o, u, î, û — which vowel comes right after "o"?',
    answer: 'u',
    pool: vowels,
  },
  {
    prompt: 'The two special vowels',
    question: 'Kikuyu writes two of its vowels with a circumflex (ˆ). Which of these is one of them?',
    answer: 'û',
    pool: [...vowels, 'ê', 'õ'],
  },
  // Complete the syllable set (one syllable hidden from the full set shown in the lesson)
  ...syllableSets.map(({ c, syllables }, i) => {
    const missingIndex = i % syllables.length;
    const answer = syllables[missingIndex];
    const shown = syllables.filter((_, idx) => idx !== missingIndex);
    const sameVowelElsewhere = consonants
      .filter((other) => other !== c)
      .map((other) => buildSyllables(other)[missingIndex]);
    const label = c.endsWith("'") ? `${c}a` : c;
    return {
      prompt: `The "${label}" syllable set`,
      question: `Which syllable completes this set: ${shown.join(', ')}?`,
      answer,
      pool: [...syllables, ...sameVowelElsewhere],
    };
  }),
  // Syllables that cannot exist in Kikuyu (impossible consonants)
  ...['la', 'da', 'fa', 'pa', 'sa', 'va'].map((fake) => ({
    prompt: 'Know the syllables',
    question: 'Which of these syllables is NOT in the Kikuyu alphabet?',
    answer: fake,
    pool: allSyllables,
  })),
  // Circumflex syllables vs plain ones
  ...([
    ['bû', 0],
    ['rî', 5],
    ['thû', 15],
  ] as const).map(([answer, setIndex]) => {
    const plain = syllableSets[setIndex].syllables.filter((s) => !/[îû]/.test(s));
    const plainMb = buildSyllables('mb').filter((s) => !/[îû]/.test(s));
    return {
      prompt: 'Circumflex vowels',
      question: 'Which of these syllables uses a circumflex vowel (ˆ)?',
      answer,
      pool: [...plain, ...plainMb],
    };
  }),
  {
    prompt: "The ng'a rule",
    question: "ng'a keeps its base and only changes the final vowel. Which of these is NOT a real ng'a syllable?",
    answer: "ng'ê",
    pool: buildSyllables("ng'a"),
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

export const kikuyuAlphabetQuiz: AlphabetQuiz[] = quizSamples.map((sample, idx) => {
  const distractors = pickDistractors(sample.answer, sample.pool, 6);
  return {
    id: `quiz-kika-${idx + 1}`,
    lessonId: LESSON_ID,
    question: sample.question,
    prompt: sample.prompt,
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
