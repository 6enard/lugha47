export type LanguageId = 'kalenjin' | 'kikuyu' | 'luo' | 'kamba' | 'luhya' | 'gusii' | 'somali';

export interface SentenceBlock {
  id: string;
  text: string;
  language: LanguageId;
}

export interface SentenceExercise {
  id: string;
  lessonId: string;
  english: string;
  blocks: {
    kalenjin: SentenceBlock[];
    kikuyu: SentenceBlock[];
    luo: SentenceBlock[];
    kamba: SentenceBlock[];
    luhya: SentenceBlock[];
    gusii: SentenceBlock[];
    somali: SentenceBlock[];
  };
  correctOrder: {
    kalenjin: string[];
    kikuyu: string[];
    luo: string[];
    kamba: string[];
    luhya: string[];
    gusii: string[];
    somali: string[];
  };
  orderIndex: number;
}

const emptyBlocks: SentenceBlock[] = [];

export const sentenceExercises: SentenceExercise[] = [
  {
    id: 'sent-1-1',
    lessonId: 'lesson-1',
    english: "You're well Chelimo?",
    blocks: {
      kalenjin: [
        { id: 'k1a', text: 'Imi', language: 'kalenjin' },
        { id: 'k1b', text: 'komye', language: 'kalenjin' },
        { id: 'k1c', text: 'Chelimo?', language: 'kalenjin' },
      ],
      kikuyu: emptyBlocks,
      luo: emptyBlocks,
      kamba: emptyBlocks,
      luhya: emptyBlocks,
      gusii: emptyBlocks,
      somali: emptyBlocks,
    },
    correctOrder: {
      kalenjin: ['k1a', 'k1b', 'k1c'],
      kikuyu: [],
      luo: [],
      kamba: [],
      luhya: [],
      gusii: [],
      somali: [],
    },
    orderIndex: 1,
  },
  {
    id: 'sent-1-2',
    lessonId: 'lesson-1',
    english: 'Me, my name is Kiprono',
    blocks: {
      kalenjin: [
        { id: 'k2a', text: 'Ane,', language: 'kalenjin' },
        { id: 'k2b', text: 'kekureno', language: 'kalenjin' },
        { id: 'k2c', text: 'Kiprono', language: 'kalenjin' },
      ],
      kikuyu: emptyBlocks,
      luo: emptyBlocks,
      kamba: emptyBlocks,
      luhya: emptyBlocks,
      gusii: emptyBlocks,
      somali: emptyBlocks,
    },
    correctOrder: {
      kalenjin: ['k2a', 'k2b', 'k2c'],
      kikuyu: [],
      luo: [],
      kamba: [],
      luhya: [],
      gusii: [],
      somali: [],
    },
    orderIndex: 2,
  },
  {
    id: 'sent-1-3',
    lessonId: 'lesson-1',
    english: 'Did you sleep well?',
    blocks: {
      kalenjin: [
        { id: 'k3a', text: 'Koiru', language: 'kalenjin' },
        { id: 'k3b', text: 'komye?', language: 'kalenjin' },
      ],
      kikuyu: emptyBlocks,
      luo: emptyBlocks,
      kamba: emptyBlocks,
      luhya: emptyBlocks,
      gusii: emptyBlocks,
      somali: emptyBlocks,
    },
    correctOrder: {
      kalenjin: ['k3a', 'k3b'],
      kikuyu: [],
      luo: [],
      kamba: [],
      luhya: [],
      gusii: [],
      somali: [],
    },
    orderIndex: 3,
  },
  {
    id: 'sent-1-4',
    lessonId: 'lesson-1',
    english: "How's your day?",
    blocks: {
      kalenjin: [
        { id: 'k4a', text: 'Kaune', language: 'kalenjin' },
        { id: 'k4b', text: 'betut?', language: 'kalenjin' },
      ],
      kikuyu: emptyBlocks,
      luo: emptyBlocks,
      kamba: emptyBlocks,
      luhya: emptyBlocks,
      gusii: emptyBlocks,
      somali: emptyBlocks,
    },
    correctOrder: {
      kalenjin: ['k4a', 'k4b'],
      kikuyu: [],
      luo: [],
      kamba: [],
      luhya: [],
      gusii: [],
      somali: [],
    },
    orderIndex: 4,
  },
  {
    id: 'sent-1-5',
    lessonId: 'lesson-1',
    english: 'It has been good',
    blocks: {
      kalenjin: [
        { id: 'k5a', text: 'Ka', language: 'kalenjin' },
        { id: 'k5b', text: 'kararan', language: 'kalenjin' },
      ],
      kikuyu: emptyBlocks,
      luo: emptyBlocks,
      kamba: emptyBlocks,
      luhya: emptyBlocks,
      gusii: emptyBlocks,
      somali: emptyBlocks,
    },
    correctOrder: {
      kalenjin: ['k5a', 'k5b'],
      kikuyu: [],
      luo: [],
      kamba: [],
      luhya: [],
      gusii: [],
      somali: [],
    },
    orderIndex: 5,
  },
  {
    id: 'sent-1-6',
    lessonId: 'lesson-1',
    english: 'See you later',
    blocks: {
      kalenjin: [
        { id: 'k6a', text: 'Ngetuye', language: 'kalenjin' },
        { id: 'k6b', text: 'sait', language: 'kalenjin' },
        { id: 'k6c', text: 'age', language: 'kalenjin' },
      ],
      kikuyu: emptyBlocks,
      luo: emptyBlocks,
      kamba: emptyBlocks,
      luhya: emptyBlocks,
      gusii: emptyBlocks,
      somali: emptyBlocks,
    },
    correctOrder: {
      kalenjin: ['k6a', 'k6b', 'k6c'],
      kikuyu: [],
      luo: [],
      kamba: [],
      luhya: [],
      gusii: [],
      somali: [],
    },
    orderIndex: 6,
  },
  {
    id: 'sent-1-7',
    lessonId: 'lesson-1',
    english: 'See you tomorrow',
    blocks: {
      kalenjin: [
        { id: 'k7a', text: 'Ngetuye', language: 'kalenjin' },
        { id: 'k7b', text: 'karon', language: 'kalenjin' },
      ],
      kikuyu: emptyBlocks,
      luo: emptyBlocks,
      kamba: emptyBlocks,
      luhya: emptyBlocks,
      gusii: emptyBlocks,
      somali: emptyBlocks,
    },
    correctOrder: {
      kalenjin: ['k7a', 'k7b'],
      kikuyu: [],
      luo: [],
      kamba: [],
      luhya: [],
      gusii: [],
      somali: [],
    },
    orderIndex: 7,
  },
  {
    id: 'sent-1-8',
    lessonId: 'lesson-1',
    english: 'See you soon',
    blocks: {
      kalenjin: [
        { id: 'k8a', text: 'Sigetuye', language: 'kalenjin' },
      ],
      kikuyu: emptyBlocks,
      luo: emptyBlocks,
      kamba: emptyBlocks,
      luhya: emptyBlocks,
      gusii: emptyBlocks,
      somali: emptyBlocks,
    },
    correctOrder: {
      kalenjin: ['k8a'],
      kikuyu: [],
      luo: [],
      kamba: [],
      luhya: [],
      gusii: [],
      somali: [],
    },
    orderIndex: 8,
  },
];

export function getExercisesForLesson(lessonId: string): SentenceExercise[] {
  return sentenceExercises
    .filter((ex) => ex.lessonId === lessonId)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getLanguageName(lang: string): string {
  const names: Record<string, string> = {
    kalenjin: 'Kalenjin',
    kikuyu: 'Kikuyu',
    luo: 'Luo',
    kamba: 'Kamba',
    luhya: 'Luhya',
    gusii: 'Gusii',
    somali: 'Somali',
  };
  return names[lang] || lang;
}
