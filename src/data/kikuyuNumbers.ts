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
  ['Iku^mi na I^mwe', 'Eleven'],
  ['Iku^mi na Igi^ri^', 'Twelve'],
  ['Iku^mi na Ithatu^', 'Thirteen'],
  ['Iku^mi na Inya', 'Fourteen'],
  ['Iku^mi na Ithano', 'Fifteen'],
  ['Iku^mi na Ithathatu^', 'Sixteen'],
  ['Iku^mi na Mu^gwanja', 'Seventeen'],
  ['Iku^mi na Inyanya', 'Eighteen'],
  ['Iku^mi na Kenda', 'Nineteen'],
];
const twentyToTwentyNine: [string, string][] = [
  ['Mi^rongo Ii^ri^', 'Twenty'],
  ['Mi^rongo Ii^ri^ na I^mwe', 'Twenty-one'],
  ['Mi^rongo Ii^ri^ na Igi^ri^', 'Twenty-two'],
  ['Mi^rongo Ii^ri^ na Ithatu^', 'Twenty-three'],
  ['Mi^rongo Ii^ri^ na Inya', 'Twenty-four'],
  ['Mi^rongo Ii^ri^ na Ithano', 'Twenty-five'],
  ['Mi^rongo Ii^ri^ na Ithathatu^', 'Twenty-six'],
  ['Mi^rongo Ii^ri^ na Mu^gwanja', 'Twenty-seven'],
  ['Mi^rongo Ii^ri^ na Inyanya', 'Twenty-eight'],
  ['Mi^rongo Ii^ri^ na Kenda', 'Twenty-nine'],
];
const roundNumbers: [string, string][] = [
  ['Mi^rongo Ithatu^', 'Thirty'],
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
  ['Ngiri I^mwe', 'One thousand'],
  ['Ngiri Igi^ri^', 'Two thousand'],
  ['Ngiri Igana ri I^mwe', 'One hundred thousand'],
  ['Ngiri Magana Meeri', 'Two hundred thousand'],
  ['Mirioni I^mwe', 'One million'],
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
  orderIndex: 1.5,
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

const allNumberRows = [
  ...zero,
  ...oneToTen,
  ...elevenToNineteen,
  ...twentyToTwentyNine,
  ...roundNumbers,
];

const allWords = allNumberRows.map(([w]) => applyCircumflex(w));

const unitWords = [...zero, ...oneToTen].map(([w]) => applyCircumflex(w));

// Quiz answers come from the same table the lesson displays, so a question can
// never mark a differently-spelled word as correct.
const wordFor = (english: string): string => {
  const row = allNumberRows.find(([, e]) => e === english);
  if (!row) throw new Error(`No Kikuyu number for "${english}"`);
  return applyCircumflex(row[0]);
};

export const kikuyuNumbersQuiz: KikuyuNumberQuiz[] = (() => {
  const samples: QuizSample[] = [];

  // Section 1: zero to ten
  samples.push({ question: 'Zero', answer: applyCircumflex('Noti / Ki^bu^gu^'), pool: unitWords });
  for (const [word, english] of oneToTen) {
    samples.push({ question: english, answer: applyCircumflex(word), pool: unitWords });
  }

  // Section 2: the 11-19 pattern ("ikumi" = ten, plus the unit with "na")
  samples.push({ question: 'Eleven', answer: wordFor('Eleven'), pool: allWords });
  samples.push({ question: 'Fourteen', answer: wordFor('Fourteen'), pool: allWords });
  samples.push({ question: 'Eighteen', answer: wordFor('Eighteen'), pool: allWords });
  samples.push({
    question: 'Numbers 11 to 19 all start with which word, meaning ten?',
    answer: applyCircumflex('Iku^mi'),
    pool: [applyCircumflex('Mi^rongo'), 'Magana', 'Ngiri', 'Igana', 'Mirioni', applyCircumflex('Ithatu^'), 'Kenda', 'Inya'],
  });
  samples.push({ question: 'Nineteen', answer: wordFor('Nineteen'), pool: allWords });
  samples.push({ question: 'Twenty', answer: wordFor('Twenty'), pool: allWords });

  // Section 3: 21-29 mirrors 11-19
  samples.push({ question: 'Twenty-one', answer: wordFor('Twenty-one'), pool: allWords });
  samples.push({ question: 'Twenty-five', answer: wordFor('Twenty-five'), pool: allWords });
  samples.push({ question: 'Twenty-nine', answer: wordFor('Twenty-nine'), pool: allWords });

  // Section 4: round numbers up to a million
  samples.push({ question: 'Thirty', answer: wordFor('Thirty'), pool: allWords });
  samples.push({ question: 'Fifty', answer: wordFor('Fifty'), pool: allWords });
  samples.push({ question: 'Seventy', answer: wordFor('Seventy'), pool: allWords });
  samples.push({ question: 'One hundred', answer: wordFor('One hundred'), pool: allWords });
  samples.push({ question: 'Two hundred', answer: wordFor('Two hundred'), pool: allWords });
  samples.push({ question: 'Five hundred', answer: wordFor('Five hundred'), pool: allWords });
  samples.push({ question: 'One thousand', answer: wordFor('One thousand'), pool: allWords });
  samples.push({ question: 'Two thousand', answer: wordFor('Two thousand'), pool: allWords });
  samples.push({ question: 'One hundred thousand', answer: wordFor('One hundred thousand'), pool: allWords });
  samples.push({ question: 'Two hundred thousand', answer: wordFor('Two hundred thousand'), pool: allWords });
  samples.push({ question: 'One million', answer: wordFor('One million'), pool: allWords });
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

  // Keep the quiz to 15 questions, sampled evenly so every section stays
  // represented.
  const target = 15;
  const selected = Array.from(
    { length: Math.min(target, samples.length) },
    (_, i) => samples[Math.floor((i * samples.length) / target)]
  );

  return selected.map((s, idx) => {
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
