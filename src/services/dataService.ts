import { db } from '../lib/firebase';
import {
  doc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
} from 'firebase/firestore';
import staticData from '../data/lessons.json';
import { seedFirestoreIfEmpty } from './seedService';
import {
  kikuyuAlphabetLesson,
  kikuyuAlphabetContent,
  kikuyuAlphabetQuiz,
} from '../data/kikuyuAlphabet';
import {
  kikuyuNumbersLesson,
  kikuyuNumbersContent,
  kikuyuNumbersQuiz,
} from '../data/kikuyuNumbers';

const sharedLessons = (staticData.lessons as Lesson[]).sort((a, b) => a.orderIndex - b.orderIndex);
const sharedContent = staticData.lessonContent as LessonContent[];
const sharedQuiz = (staticData.quizQuestions || []) as QuizQuestion[];

const allLessons = [...sharedLessons, kikuyuAlphabetLesson, kikuyuNumbersLesson].sort((a, b) => a.orderIndex - b.orderIndex);
const allContent = [...sharedContent, ...kikuyuAlphabetContent, ...kikuyuNumbersContent] as LessonContent[];
const allQuiz = [...sharedQuiz, ...kikuyuAlphabetQuiz, ...kikuyuNumbersQuiz] as QuizQuestion[];

const languageLessons: Record<string, Lesson[]> = {};
for (const lesson of allLessons) {
  const langId = (lesson as Lesson & { languageId?: string }).languageId;
  if (langId) {
    if (!languageLessons[langId]) languageLessons[langId] = [];
    languageLessons[langId].push(lesson);
  } else {
    for (const id of ['kalenjin', 'kikuyu', 'luo', 'kamba', 'luhya', 'gusii', 'somali']) {
      if (!languageLessons[id]) languageLessons[id] = [];
      languageLessons[id].push(lesson);
    }
  }
}
Object.values(languageLessons).forEach((list) => list.sort((a, b) => a.orderIndex - b.orderIndex));

export interface Language {
  id: string;
  name: string;
  nativeSpelling: string;
  description: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  languageId?: string;
}

export interface LessonContent {
  id: string;
  lessonId: string;
  kalenjin: string;
  kikuyu: string;
  luo: string;
  kamba: string;
  luhya: string;
  gusii: string;
  somali: string;
  english: string;
  orderIndex: number;
  section?: 'conversation' | 'table' | 'match' | 'alphabet';
  /** Sub-grouping within a section, e.g. "0-10" / "11-19" blocks in the numbers lesson. */
  group?: string;
  kind?: 'letter' | 'vowel' | 'syllable';
  speaker?: string;
}

export interface QuizQuestion {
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

export interface QuizResult {
  id?: string;
  userId: string;
  lessonId: string;
  languageId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: Date;
}

let seedPromise: Promise<void> | null = null;

// Content (languages, lessons, quiz questions) is bundled with the app, so reads
// resolve instantly from static data. Seeding/syncing runs in the background so
// writes (progress, quiz results) have somewhere to land.
function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = seedFirestoreIfEmpty();
  }
  return seedPromise;
}

function triggerSeed(): void {
  void ensureSeeded().catch(() => undefined);
}

function filterLessonsByLanguage(lessons: Lesson[], languageId?: string): Lesson[] {
  if (!languageId) return lessons.sort((a, b) => a.orderIndex - b.orderIndex);
  return lessons
    .filter((l) => !l.languageId || l.languageId === languageId)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export const getLanguages = async (): Promise<Language[]> => {
  triggerSeed();
  return staticData.languages as Language[];
};

export const getLessons = async (languageId?: string): Promise<Lesson[]> => {
  triggerSeed();
  return filterLessonsByLanguage(allLessons, languageId);
};

export const getLessonContent = async (lessonId: string): Promise<LessonContent[]> => {
  triggerSeed();
  return allContent
    .filter((c) => c.lessonId === lessonId)
    .sort((a, b) => a.orderIndex - b.orderIndex);
};

export const saveUserLanguageSelection = async (
  userId: string,
  languageId: string
): Promise<void> => {
  try {
    const docRef = doc(db, 'users', userId, 'languages', languageId);
    await setDoc(docRef, {
      languageId,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error('Error saving language selection:', error);
  }
};

export const getUserLanguages = async (userId: string): Promise<string[]> => {
  try {
    const languagesRef = collection(db, 'users', userId, 'languages');
    const snapshot = await getDocs(languagesRef);
    return snapshot.docs.map((doc) => doc.data().languageId);
  } catch (error) {
    console.error('Error fetching user languages:', error);
    return [];
  }
};

export const saveUserProgress = async (
  userId: string,
  lessonId: string,
  completed: boolean
): Promise<void> => {
  try {
    const docRef = doc(db, 'users', userId, 'progress', lessonId);
    await setDoc(docRef, {
      lessonId,
      completed,
      completedAt: completed ? new Date() : null,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error saving user progress:', error);
  }
};

export const getUserProgress = async (userId: string): Promise<Record<string, boolean>> => {
  try {
    const progressRef = collection(db, 'users', userId, 'progress');
    const snapshot = await getDocs(progressRef);

    const progressMap: Record<string, boolean> = {};
    snapshot.docs.forEach((doc) => {
      progressMap[doc.data().lessonId] = doc.data().completed;
    });

    return progressMap;
  } catch (error) {
    console.error('Error fetching user progress:', error);
    return {};
  }
};

export const getQuizQuestions = async (lessonId: string): Promise<QuizQuestion[]> => {
  triggerSeed();
  return allQuiz
    .filter((q) => q.lessonId === lessonId)
    .sort((a, b) => a.orderIndex - b.orderIndex);
};

export const saveQuizResult = async (result: QuizResult): Promise<void> => {
  try {
    const docRef = doc(collection(db, 'users', result.userId, 'quizResults'));
    await setDoc(docRef, {
      lessonId: result.lessonId,
      languageId: result.languageId,
      score: result.score,
      totalQuestions: result.totalQuestions,
      percentage: result.percentage,
      completedAt: result.completedAt,
    });
  } catch (error) {
    console.error('Error saving quiz result:', error);
  }
};

export const getQuizResults = async (userId: string, lessonId?: string): Promise<QuizResult[]> => {
  try {
    const resultsRef = collection(db, 'users', userId, 'quizResults');
    let q = query(resultsRef);

    if (lessonId) {
      q = query(resultsRef, where('lessonId', '==', lessonId));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      userId,
      ...doc.data(),
    })) as QuizResult[];
  } catch (error) {
    console.error('Error fetching quiz results:', error);
    return [];
  }
};

export const getUserBestScores = async (userId: string): Promise<Record<string, number>> => {
  try {
    const results = await getQuizResults(userId);
    const best: Record<string, number> = {};
    for (const r of results) {
      best[r.lessonId] = Math.max(best[r.lessonId] ?? 0, r.percentage);
    }
    return best;
  } catch (error) {
    console.error('Error fetching best quiz scores:', error);
    return {};
  }
};
