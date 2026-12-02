import { applyCircumflex } from '../lib/kikuyuText';

export interface KikuyuNumberRow {
  id: string;
  lessonId: string;
  section: 'table';
  group: string;
  kikuyu: string;
  english: string;
  orderIndex: number;
  // Required by LessonContent shape; unused for this lesson
  kalenjin: string;
  luo: string;
  kamba: string;
  luhya: string;
  gusii: string;
  somali: string;
}

export interface KikuyuNumberQuiz {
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

const LESSON_ID = 'kikuyu-numbers';

// Spellings written with the ^ shorthand; applyCircumflex turns each ^ into a
// circumflex on the previous vowel (e.g. "igi^ri^" → "Igĩrĩ").
const zero: [string, string][] = [['Noti / Ki^bu^gu^', 'Zero']];
const oneToTen: [string, string][] = [
  ['I^mwe', 'One'],
  ['Igi^ri^', 'Two'],
  ['Ithatu^', 'Three'],
  ['Inya', 'Four'],
  ['Ithano', 'Five'],
  ['Ithathatu^', 'Six'],
  ['Mu^gwanja', 'Seven'],
  ['Inyanya', 'Eight'],
  ['Kenda', 'Nine'],
  ['Iku^mi', 'Ten'],
];
const elevenToNineteen: [string, string][] = [
  ['Ikumi na Imwe', 'Eleven'],
  ['Ikumi na Igiri', 'Twelve'],
  ['Ikumi na Ithatu', 'Thirteen'],
  ['Ikumi na Inya', 'Fourteen'],
  ['Ikumi na Ithano', 'Fifteen'],
  ['Ikumi na Ithathatu', 'Sixteen'],
  ['Ikumi na Mu^gwanja', 'Seventeen'],
  ['Ikumi na Inyanya', 'Eighteen'],
  ['Ikumi na Kenda', 'Nineteen'],
];
const twentyToTwentyNine: [string, string][] = [
  ['Mi^rongo Ii^ri^', 'Twenty'],
  ['Mi^rongo Ii^ri^ na Imwe', 'Twenty-one'],
  ['Mi^rongo Ii^ri^ na Igiri', 'Twenty-two'],
  ['Mi^rongo Ii^ri^ na Ithatu', 'Twenty-three'],
  ['Mi^rongo Ii^ri^ na Inya', 'Twenty-four'],
  ['Mi^rongo Ii^ri^ na Ithano', 'Twenty-five'],
  ['Mi^rongo Ii^ri^ na Ithathatu', 'Twenty-six'],
  ['Mi^rongo Ii^ri^ na Mu^gwanja', 'Twenty-seven'],
  ['Mi^rongo Ii^ri^ na Inyanya', 'Twenty-eight'],
  ['Mi^rongo Ii^ri^ na Kenda', 'Twenty-nine'],
];
const roundNumbers: [string, string][] = [
  ['Mi^rongo Ithatu', 'Thirty'],
  ['Mi^rongo Ina', 'Forty'],
  ['Mi^rongo Ithano', 'Fifty'],
  ['Mi^rongo Itandatu^', 'Sixty'],
  ['Mi^rongo Mu^gwanja', 'Seventy'],
  ['Mi^rongo Inyanya', 'Eighty'],
  ['Mi^rongo Kenda', 'Ninety'],
  ['Igana', 'One hundred'],
  ['Magana Meeri^', 'Two hundred'],
  ['Magana Matatu^', 'Three hundred'],
  ['Magana Mana', 'Four hundred'],
  ['Magana Matano', 'Five hundred'],
  ['Magana Matandatu^', 'Six hundred'],
  ['Magana Mu^gwanja', 'Seven hundred'],
  ['Magana Manana', 'Eight hundred'],
  ['Magana Kenda', 'Nine hundred'],
  ['Ngiri Imwe', 'One thousand'],
  ['Ngiri Igi^ri^', 'Two thousand'],
  ['Ngiri Igana ri Imwe', 'One hundred thousand'],
  ['Ngiri Magana Meeri', 'Two hundred thousand'],
  ['Mirioni Imwe', 'One million'],
];

const empty = {
  kalenjin: '',
  luo: '',
  kamba: '',
  luhya: '',
  gusii: '',
  somali: '',
};

function buildRows(
  rows: [string, string][],
  group: string,
  startOrder: number
): KikuyuNumberRow[] {
  return rows.map(([kikuyu, english], idx) => ({
    id: `content-kiknum-${group}-${idx + 1}`,
    lessonId: LESSON_ID,
    section: 'table' as const,
    group,
    kikuyu: applyCircumflex(kikuyu),
    english,
    orderIndex: startOrder + idx,
    ...empty,
  }));
}

export const kikuyuNumbersLesson = {
  id: LESSON_ID,
  title: 'Kikuyu Numbers',
  description: 'From zero to a million: counting patterns in Kikuyu',
  orderIndex: 2,
  languageId: 'kikuyu',
};

export const kikuyuNumbersContent: KikuyuNumberRow[] = [
  ...buildRows(zero, 'zero', 1),
  ...buildRows(oneToTen, '0-10', 2),
  ...buildRows(elevenToNineteen, '11-19', 12),
  ...buildRows(twentyToTwentyNine.slice(0, 1), '20', 21),
  ...buildRows(twentyToTwentyNine.slice(1), '21-29', 22),
  ...buildRows(roundNumbers, '30-plus', 32),
];

interface QuizSample {
  question: string;
  answer: string;
  pool: string[];
}

const allWords = [
  ...zero,
  ...oneToTen,
  ...elevenToNineteen,
  ...twentyToTwentyNine,
  ...roundNumbers,
].map(([w]) => applyCircumflex(w));

const unitWords = [...zero, ...oneToTen].map(([w]) => applyCircumflex(w));

export const kikuyuNumbersQuiz: KikuyuNumberQuiz[] = (() => {
  const samples: QuizSample[] = [];

  // Section 1: zero to ten
  samples.push({ question: 'Zero', answer: applyCircumflex('Noti / Ki^bu^gu^'), pool: unitWords });
  for (const [word, english] of oneToTen) {
    samples.push({ question: english, answer: word, pool: unitWords });
  }

  // Section 2: the 11-19 pattern ("ikumi" = ten, plus the unit with "na")
  samples.push({ question: 'Eleven', answer: applyCircumflex('Ikumi na Imwe'), pool: allWords });
  samples.push({ question: 'Fourteen', answer: applyCircumflex('Ikumi na Inya'), pool: allWords });
  samples.push({ question: 'Eighteen', answer: applyCircumflex('Ikumi na Inyanya'), pool: allWords });
  samples.push({
    question: 'Numbers 11 to 19 all start with which word, meaning ten?',
    answer: applyCircumflex('Iku^mi'),
    pool: [applyCircumflex('Mi^rongo'), 'Magana', 'Ngiri', 'Igana', 'Mirioni', applyCircumflex('Ithatu^'), 'Kenda', 'Inya'],
  });
  samples.push({ question: 'Nineteen', answer: applyCircumflex('Ikumi na Kenda'), pool: allWords });
  samples.push({ question: 'Twenty', answer: applyCircumflex('Mi^rongo Ii^ri^'), pool: allWords });

  // Section 3: 21-29 mirrors 11-19
  samples.push({ question: 'Twenty-one', answer: applyCircumflex('Mi^rongo Ii^ri^ na Imwe'), pool: allWords });
  samples.push({ question: 'Twenty-five', answer: applyCircumflex('Mi^rongo Ii^ri^ na Ithano'), pool: allWords });
  samples.push({ question: 'Twenty-nine', answer: applyCircumflex('Mi^rongo Ii^ri^ na Kenda'), pool: allWords });

  // Section 4: round numbers up to a million
  samples.push({ question: 'Thirty', answer: applyCircumflex('Mi^rongo Ithatu'), pool: allWords });
  samples.push({ question: 'Fifty', answer: applyCircumflex('Mi^rongo Ithano'), pool: allWords });
  samples.push({ question: 'Seventy', answer: applyCircumflex('Mi^rongo Mu^gwanja'), pool: allWords });
  samples.push({ question: 'One hundred', answer: 'Igana', pool: allWords });
  samples.push({ question: 'Two hundred', answer: applyCircumflex('Magana Meeri^'), pool: allWords });
  samples.push({ question: 'Five hundred', answer: 'Magana Matano', pool: allWords });
  samples.push({ question: 'One thousand', answer: 'Ngiri Imwe', pool: allWords });
  samples.push({ question: 'Two thousand', answer: applyCircumflex('Ngiri Igi^ri^'), pool: allWords });
  samples.push({ question: 'One hundred thousand', answer: applyCircumflex('Ngiri Igana ri Imwe'), pool: allWords });
  samples.push({ question: 'Two hundred thousand', answer: applyCircumflex('Ngiri Magana Meeri'), pool: allWords });
  samples.push({ question: 'One million', answer: 'Mirioni Imwe', pool: allWords });
  samples.push({
    question: "Which word means 'hundred'?",
    answer: 'Igana',
    pool: ['Ngiri', 'Magana', 'Mirioni', applyCircumflex('Mi^rongo'), applyCircumflex('Iku^mi'), 'Meeri', applyCircumflex('Ii^ri^'), applyCircumflex('Ithatu^')],
  });
  samples.push({
    question: "Which word means 'thousand'?",
    answer: 'Ngiri',
    pool: ['Igana', 'Magana', 'Mirioni', applyCircumflex('Mi^rongo'), applyCircumflex('Iku^mi'), 'Meeri', applyCircumflex('Ii^ri^'), applyCircumflex('Ithatu^')],
  });
  samples.push({
    question: "Which word means 'million'?",
    answer: 'Mirioni',
    pool: ['Ngiri', 'Igana', 'Magana', applyCircumflex('Mi^rongo'), applyCircumflex('Iku^mi'), applyCircumflex('Mu^gwanja'), 'Inyanya', 'Kenda'],
  });

  return samples.map((s, idx) => {
    const seen = new Set([s.answer]);
    const distractors: string[] = [];
    for (const w of s.pool) {
      if (distractors.length >= 6) break;
      if (seen.has(w)) continue;
      seen.add(w);
      distractors.push(w);
    }
    // Fall back to any unused word from the full list if the pool ran short
    for (const w of allWords) {
      if (distractors.length >= 6) break;
      if (seen.has(w)) continue;
      seen.add(w);
      distractors.push(w);
    }
    return {
      id: `quiz-kiknum-${idx + 1}`,
      lessonId: LESSON_ID,
      question: s.question,
      options: {
        kalenjin: distractors[0],
        kikuyu: s.answer,
        luo: distractors[1],
        kamba: distractors[2],
        luhya: distractors[3],
        gusii: distractors[4],
        somali: distractors[5],
      },
      orderIndex: idx + 1,
    };
  });
})();
