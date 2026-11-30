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
const vowels = ['a', 'e', 'i', 'o', 'u', 'î', 'û'];
const letters = ['A', 'B', 'C', 'G', 'H', 'K', 'M', 'N', 'R', 'T', 'W', 'Y'];

function buildSyllables(consonant: string): string[] {
  return vowels.map((v) => `${consonant}${v}`);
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

const distractorPool = [
  ...letters.map((l) => l.toLowerCase()),
  ...vowels,
  ...consonants.flatMap((c) => buildSyllables(c)),
];

function pickDistractors(correct: string, count: number): string[] {
  const pool = distractorPool.filter((d) => d !== correct);
  const picked: string[] = [];
  let i = Math.floor(Math.random() * pool.length);
  while (picked.length < count) {
    const candidate = pool[i % pool.length];
    if (!picked.includes(candidate)) picked.push(candidate);
    i += 3;
  }
  return picked;
}

const quizSamples: { question: string; answer: string }[] = [
  { question: 'Letter A', answer: 'A' },
  { question: 'Letter K', answer: 'K' },
  { question: 'Vowel a', answer: 'a' },
  { question: 'Vowel î', answer: 'î' },
  { question: 'Syllable ba', answer: 'ba' },
  { question: 'Syllable ma', answer: 'ma' },
  { question: 'Syllable ka', answer: 'ka' },
  { question: 'Syllable mba', answer: 'mba' },
  { question: "Syllable ng'a", answer: "ng'a" },
  { question: 'Syllable tha', answer: 'tha' },
];

export const kikuyuAlphabetQuiz: AlphabetQuiz[] = quizSamples.map((sample, idx) => {
  const distractors = pickDistractors(sample.answer, 6);
  return {
    id: `quiz-kika-${idx + 1}`,
    lessonId: LESSON_ID,
    question: sample.question,
    options: {
      kalenjin: distractors[0],
      kikuyu: sample.answer,
      luo: distractors[1],
      kamba: distractors[2],
      luhya: distractors[3],
      gusii: distractors[4],
      somali: distractors[5],
    },
    orderIndex: idx + 1,
  };
});
