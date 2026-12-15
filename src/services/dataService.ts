import { supabase } from '../lib/supabase';
import staticData from '../data/lessons.json';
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
import {
  kikuyuGreetingsLesson,
  kikuyuGreetingsContent,
  kikuyuGreetingsQuiz,
} from '../data/kikuyuGreetings';

const sharedLessons = (staticData.lessons as Lesson[]).sort((a, b) => a.orderIndex - b.orderIndex);

const allLessons = [
  ...sharedLessons,
  kikuyuAlphabetLesson,
  kikuyuNumbersLesson,
  kikuyuGreetingsLesson,
].sort((a, b) => a.orderIndex - b.orderIndex);
const allContent = [
  ...(staticData.lessonContent as LessonContent[]),
  ...kikuyuAlphabetContent,
  ...kikuyuNumbersContent,
  ...kikuyuGreetingsContent,
] as LessonContent[];
const allQuiz = [
  ...((staticData.quizQuestions || []) as QuizQuestion[]),
  ...kikuyuAlphabetQuiz,
  ...kikuyuNumbersQuiz,
  ...kikuyuGreetingsQuiz,
] as QuizQuestion[];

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

function filterLessonsByLanguage(lessons: Lesson[], languageId?: string): Lesson[] {
  if (!languageId) return lessons.sort((a, b) => a.orderIndex - b.orderIndex);
  return lessons
    .filter((l) => !l.languageId || l.languageId === languageId)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export const getLanguages = async (): Promise<Language[]> => {
  return staticData.languages as Language[];
};

export const getLessons = async (languageId?: string): Promise<Lesson[]> => {
  return filterLessonsByLanguage(allLessons, languageId);
};

export const getLessonContent = async (lessonId: string): Promise<LessonContent[]> => {
  return allContent
    .filter((c) => c.lessonId === lessonId)
    .sort((a, b) => a.orderIndex - b.orderIndex);
};

export const saveUserLanguageSelection = async (
  userId: string,
  languageId: string
): Promise<void> => {
  const { error } = await supabase
    .from('user_languages')
    .upsert({ user_id: userId, language_id: languageId });
  if (error) console.error('Error saving language selection:', error);
};

export const getUserLanguages = async (userId: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from('user_languages')
    .select('language_id')
    .eq('user_id', userId);
  if (error) {
    console.error('Error fetching user languages:', error);
    return [];
  }
  return (data ?? []).map((row: { language_id: string }) => row.language_id);
};

export const saveUserProgress = async (
  userId: string,
  lessonId: string,
  completed: boolean
): Promise<void> => {
  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: userId,
      lesson_id: lessonId,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    });
  if (error) console.error('Error saving user progress:', error);
};

export const getUserProgress = async (userId: string): Promise<Record<string, boolean>> => {
  const { data, error } = await supabase
    .from('user_progress')
    .select('lesson_id, completed')
    .eq('user_id', userId);
  if (error) {
    console.error('Error fetching user progress:', error);
    return {};
  }
  const progressMap: Record<string, boolean> = {};
  for (const row of data ?? []) {
    progressMap[row.lesson_id] = row.completed;
  }
  return progressMap;
};

export const getQuizQuestions = async (lessonId: string): Promise<QuizQuestion[]> => {
  return allQuiz
    .filter((q) => q.lessonId === lessonId)
    .sort((a, b) => a.orderIndex - b.orderIndex);
};

export const saveQuizResult = async (result: QuizResult): Promise<void> => {
  const { error } = await supabase.from('quiz_results').insert({
    user_id: result.userId,
    lesson_id: result.lessonId,
    language_id: result.languageId,
    score: result.score,
    total_questions: result.totalQuestions,
    percentage: result.percentage,
    completed_at: result.completedAt.toISOString(),
  });
  if (error) console.error('Error saving quiz result:', error);
};

export const getQuizResults = async (userId: string, lessonId?: string): Promise<QuizResult[]> => {
  let q = supabase
    .from('quiz_results')
    .select('id, user_id, lesson_id, language_id, score, total_questions, percentage, completed_at')
    .eq('user_id', userId);
  if (lessonId) {
    q = q.eq('lesson_id', lessonId);
  }
  const { data, error } = await q;
  if (error) {
    console.error('Error fetching quiz results:', error);
    return [];
  }
  return (data ?? []).map((row: any) => ({
    id: row.id,
    userId: row.user_id,
    lessonId: row.lesson_id,
    languageId: row.language_id,
    score: row.score,
    totalQuestions: row.total_questions,
    percentage: row.percentage,
    completedAt: new Date(row.completed_at),
  }));
};

export const getUserBestScores = async (userId: string): Promise<Record<string, number>> => {
  const results = await getQuizResults(userId);
  const best: Record<string, number> = {};
  for (const r of results) {
    best[r.lessonId] = Math.max(best[r.lessonId] ?? 0, r.percentage);
  }
  return best;
};
