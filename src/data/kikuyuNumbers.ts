import { kikuyuNumberAudio } from '../lib/audio';

export interface KikuyuNumberRow {
  id: string;
  lessonId: string;
  section: 'table';
  group: string;
  kikuyu: string;
  english: string;
  orderIndex: number;
  // Required by LessonContent shape; unused for this lesson
  kalenjin: '';
  luo: '';
  kamba: '';
  luhya: '';
  gusii: '';
  somali: '';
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

const zero: [string, string][] = [['Noti', 'Zero']];
const oneToTen: [string, string][] = [
  ['Ĩmwe', 'One'],
  ['Igĩrĩ', 'Two'],
  ['Ithatũ', 'Three'],
  ['Inya', 'Four'],
  ['Ithano', 'Five'],
  ['Ithathatũ', 'Six'],
  ['Mũgwanja', 'Seven'],
  ['Inyanya', 'Eight'],
  ['Kenda', 'Nine'],
  ['Ikũmi', 'Ten'],
];
const elevenToNineteen: [string, string][] = [
  ['Ikumi na Imwe', 'Eleven'],
  ['Ikumi na Igiri', 'Twelve'],
  ['Ikumi na Ithatu', 'Thirteen'],
  ['Ikumi na Inya', 'Fourteen'],
  ['Ikumi na Ithano', 'Fifteen'],
  ['Ikumi na Ithathatu', 'Sixteen'],
  ['Ikumi na Mũgwanja', 'Seventeen'],
  ['Ikumi na Inyanya', 'Eighteen'],
  ['Ikumi na Kenda', 'Nineteen'],
];
const twentyToTwentyNine: [string, string][] = [
  ['Mĩrongo Iĩrĩ', 'Twenty'],
  ['Mĩrongo Iĩrĩ na Imwe', 'Twenty-one'],
  ['Mĩrongo Iĩrĩ na Igiri', 'Twenty-two'],
  ['Mĩrongo Iĩrĩ na Ithatu', 'Twenty-three'],
  ['Mĩrongo Iĩrĩ na Inya', 'Twenty-four'],
  ['Mĩrongo Iĩrĩ na Ithano', 'Twenty-five'],
  ['Mĩrongo Iĩrĩ na Ithathatu', 'Twenty-six'],
  ['Mĩrongo Iĩrĩ na Mũgwanja', 'Twenty-seven'],
  ['Mĩrongo Iĩrĩ na Inyanya', 'Twenty-eight'],
  ['Mĩrongo Iĩrĩ na Kenda', 'Twenty-nine'],
];
const roundNumbers: [string, string][] = [
  ['Mĩrongo Ithatu', 'Thirty'],
  ['Mĩrongo Ina', 'Forty'],
  ['Mĩrongo Ithano', 'Fifty'],
  ['Mĩrongo Itandatũ', 'Sixty'],
  ['Mĩrongo Mũgwanja', 'Seventy'],
  ['Mĩrongo Inyanya', 'Eighty'],
  ['Mĩrongo Kenda', 'Ninety'],
  ['Igana', 'One hundred'],
  ['Magana Meeri', 'Two hundred'],
  ['Magana Matatũ', 'Three hundred'],
  ['Magana Mana', 'Four hundred'],
  ['Magana Matano', 'Five hundred'],
  ['Magana Matandatũ', 'Six hundred'],
  ['Magana Mũgwanja', 'Seven hundred'],
  ['Magana Manana', 'Eight hundred'],
  ['Magana Kenda', 'Nine hundred'],
  ['Ngiri Imwe', 'One thousand'],
  ['Ngiri Igĩrĩ', 'Two thousand'],
  ['Ngiri Igana na Imwe', 'One hundred thousand'],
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
    kikuyu,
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
].map(([w]) => w);

const unitWords = [...zero, ...oneToTen].map(([w]) => w);

export const kikuyuNumbersQuiz: KikuyuNumberQuiz[] = (() => {
  const samples: QuizSample[] = [];

  // Section 1: zero to ten
  samples.push({ question: 'Zero', answer: 'Noti', pool: unitWords });
  for (const [word, english] of oneToTen) {
    samples.push({ question: english, answer: word, pool: unitWords });
  }

  // Section 2: the 11-19 pattern ("ikumi" = ten, plus the unit with "na")
  samples.push({ question: 'Eleven', answer: 'Ikumi na Imwe', pool: allWords });
  samples.push({ question: 'Fourteen', answer: 'Ikumi na Inya', pool: allWords });
  samples.push({ question: 'Eighteen', answer: 'Ikumi na Inyanya', pool: allWords });
  samples.push({
    question: 'Numbers 11 to 19 all start with which word, meaning ten?',
    answer: 'Ikũmi',
    pool: ['Mĩrongo', 'Magana', 'Ngiri', 'Igana', 'Mirioni', 'Ithatũ', 'Kenda', 'Inya'],
  });
  samples.push({ question: 'Nineteen', answer: 'Ikumi na Kenda', pool: allWords });
  samples.push({ question: 'Twenty', answer: 'Mĩrongo Iĩrĩ', pool: allWords });

  // Section 3: 21-29 mirrors 11-19
  samples.push({ question: 'Twenty-one', answer: 'Mĩrongo Iĩrĩ na Imwe', pool: allWords });
  samples.push({ question: 'Twenty-five', answer: 'Mĩrongo Iĩrĩ na Ithano', pool: allWords });
  samples.push({ question: 'Twenty-nine', answer: 'Mĩrongo Iĩrĩ na Kenda', pool: allWords });

  // Section 4: round numbers up to a million
  samples.push({ question: 'Thirty', answer: 'Mĩrongo Ithatu', pool: allWords });
  samples.push({ question: 'Fifty', answer: 'Mĩrongo Ithano', pool: allWords });
  samples.push({ question: 'Seventy', answer: 'Mĩrongo Mũgwanja', pool: allWords });
  samples.push({ question: 'One hundred', answer: 'Igana', pool: allWords });
  samples.push({ question: 'Two hundred', answer: 'Magana Meeri', pool: allWords });
  samples.push({ question: 'Five hundred', answer: 'Magana Matano', pool: allWords });
  samples.push({ question: 'One thousand', answer: 'Ngiri Imwe', pool: allWords });
  samples.push({ question: 'Two thousand', answer: 'Ngiri Igĩrĩ', pool: allWords });
  samples.push({ question: 'One hundred thousand', answer: 'Ngiri Igana na Imwe', pool: allWords });
  samples.push({ question: 'Two hundred thousand', answer: 'Ngiri Magana Meeri', pool: allWords });
  samples.push({ question: 'One million', answer: 'Mirioni Imwe', pool: allWords });
  samples.push({
    question: "Which word means 'hundred'?",
    answer: 'Igana',
    pool: ['Ngiri', 'Magana', 'Mirioni', 'Mĩrongo', 'Ikũmi', 'Meeri', 'Iĩrĩ', 'Ithatũ'],
  });
  samples.push({
    question: "Which word means 'thousand'?",
    answer: 'Ngiri',
    pool: ['Igana', 'Magana', 'Mirioni', 'Mĩrongo', 'Ikũmi', 'Meeri', 'Iĩrĩ', 'Ithatũ'],
  });
  samples.push({
    question: "Which word means 'million'?",
    answer: 'Mirioni',
    pool: ['Ngiri', 'Igana', 'Magana', 'Mĩrongo', 'Ikũmi', 'Mũgwanja', 'Inyanya', 'Kenda'],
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
