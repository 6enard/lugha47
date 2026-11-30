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
const vowels = [...baseVowels, 'î', 'û'];
const letters = ['A', 'B', 'C', 'G', 'H', 'K', 'M', 'N', 'R', 'T', 'W', 'Y'];

function buildSyllables(consonant: string): string[] {
  // For combos like ng'a, only the final vowel changes: ng'a, ng'e, ng'i, ng'o, ng'u
  const base = consonant.replace(/[aeiou]$/, '');
  return baseVowels.map((v) => `${base}${v}`);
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
  question: string;
  answer: string;
  pool: string[];
}

const quizSamples: QuizSample[] = [
  ...['A', 'C', 'M', 'T'].map((l) => ({
    question: `Which of these is the letter ${l}?`,
    answer: l,
    pool: letters,
  })),
  ...['a', 'î', 'û'].map((v) => ({
    question: `Which of these is the vowel ${v}?`,
    answer: v,
    pool: vowels,
  })),
  ...consonants.map((c, i) => {
    const syllables = buildSyllables(c);
    const answer = syllables[i % syllables.length];
    const sameVowelElsewhere = consonants
      .filter((other) => other !== c)
      .map((other) => buildSyllables(other)[i % syllables.length]);
    return {
      question: `Which of these is the "${answer}" syllable?`,
      answer,
      pool: [...syllables, ...sameVowelElsewhere],
    };
  }),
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
