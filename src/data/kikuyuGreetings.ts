export interface KikuyuGreetingRow {
  id: string;
  lessonId: string;
  section: 'table';
  kikuyu: string;
  english: string;
  orderIndex: number;
  kalenjin: string;
  luo: string;
  kamba: string;
  luhya: string;
  gusii: string;
  somali: string;
}

export interface KikuyuGreetingQuiz {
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

const LESSON_ID = 'kikuyu-greetings';

const greetingPairs: [string, string][] = [
  ['Ngeithi', 'Greetings'],
  ['Wĩ mwega?', 'How are you? (Are you well?)'],
  ['Ĩ, ndĩ mwega', 'I am fine'],
  ['Nawe wĩ mwega?', 'And how about you?'],
  ['Ĩ, ndĩ mwega', "I'm well too (reply)"],
  ['Kĩhana atĩa?', 'How is everything?'],
  ['Kũrĩ thayũ', 'Reply: all is peaceful'],
  ['Ũhoro waku?', "How do you do? (What's your news?)"],
  ['Nĩ mwega', 'Reply: good'],
  ['Waikara atĩa?', 'How has your day been?'],
  ['Ndĩakara ndĩ mwega', 'Reply: my day was good'],
  ['Mũrĩ ega?', 'How are you all?'],
  ['Ĩ, tũrĩ ega', 'Reply: we are fine'],
  ['Andũ aku mahana atĩa?', 'How is your family?'],
  ['Nĩ mwega', 'Reply: they are fine'],
  ['Wĩ mwega rũciinĩ?', 'Good morning'],
  ['Ĩ, ndĩ mwega rũciinĩ', 'Good morning (reply)'],
  ['Tigwo na wega', 'Goodbye'],
  ['Thĩĩ na wega', 'Safe journey'],
  ['Ngai akorũkahima', 'God bless you'],
  ['Koma wega', 'Good night (sleep well)'],
  ['Nĩ wega', 'Thank you'],
  ['Ndagũthaithia njeterera', 'Please wait for me'],
  ['Njohera', 'Excuse me'],
  ['Njohera', 'Sorry'],
  ['Gũtĩrĩ thĩna', 'No problem'],
  ['Ĩĩ, nĩĩnjũĩ', 'Yes, I know'],
  ['Ndiũĩ', "I don't know"],
  ['Ndirataĩkĩrwo', "I don't understand"],
  ['No njũrie?', 'Can I ask?'],
  ['Ndĩndũrata ũteithio', 'I need help'],
  ['No njũike?', 'Can I come?'],
  ['Ndagũthaithia ndĩrikania', 'Please remind me'],
  ['No ũririkane?', 'Can you remember?'],
  ['Ndagũthaithia hũrĩra thimũ', 'Please call me'],
];

const empty = {
  kalenjin: '',
  luo: '',
  kamba: '',
  luhya: '',
  gusii: '',
  somali: '',
};

export const kikuyuGreetingsLesson = {
  id: LESSON_ID,
  title: 'Kikuyu Greetings',
  description: 'Learn everyday greetings, replies, and polite expressions in Kikuyu',
  orderIndex: 0.75,
  languageId: 'kikuyu',
};

export const kikuyuGreetingsContent: KikuyuGreetingRow[] = greetingPairs.map(
  ([kikuyu, english], index) => ({
    id: `content-kikuyu-greeting-${index + 1}`,
    lessonId: LESSON_ID,
    section: 'table',
    kikuyu,
    english,
    orderIndex: index + 1,
    ...empty,
  })
);

const allWords = greetingPairs.map(([kikuyu]) => kikuyu);
const quizSamples = [
  'Greetings',
  'How are you? (Are you well?)',
  'I am fine',
  'How is everything?',
  'How do you do? (What\'s your news?)',
  'How has your day been?',
  'How are you all?',
  'How is your family?',
  'Good morning',
  'Goodbye',
  'Safe journey',
  'Good night (sleep well)',
  'Thank you',
  "I don't know",
  'Please call me',
];

function wordFor(english: string): string {
  const match = greetingPairs.find(([, meaning]) => meaning === english);
  if (!match) throw new Error(`No Kikuyu greeting for "${english}"`);
  return match[0];
}

export const kikuyuGreetingsQuiz: KikuyuGreetingQuiz[] = quizSamples.map((question, index) => {
  const answer = wordFor(question);
  const distractors: string[] = [];
  const seen = new Set([answer]);

  for (const word of allWords) {
    if (distractors.length >= 6) break;
    if (seen.has(word)) continue;
    seen.add(word);
    distractors.push(word);
  }

  return {
    id: `quiz-kikuyu-greetings-${index + 1}`,
    lessonId: LESSON_ID,
    question,
    options: {
      kalenjin: distractors[0],
      kikuyu: answer,
      luo: distractors[1],
      kamba: distractors[2],
      luhya: distractors[3],
      gusii: distractors[4],
      somali: distractors[5],
    },
    orderIndex: index + 1,
  };
});
