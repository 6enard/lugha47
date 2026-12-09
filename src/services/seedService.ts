import { db } from '../lib/firebase';
import {
  collection,
  getDocs,
  writeBatch,
  doc,
} from 'firebase/firestore';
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

const SEED_FLAG_KEY = 'lugha47_seeded';
const SEED_VERSION_KEY = 'lugha47_seed_version';
const CURRENT_SEED_VERSION = '22';

// Firestore rejects field values of `undefined`; strip them before writing.
function stripUndefined(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripUndefined);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) out[k] = stripUndefined(v);
    }
    return out;
  }
  return value;
}

export async function seedFirestoreIfEmpty(): Promise<void> {
  if (sessionStorage.getItem(SEED_FLAG_KEY) && sessionStorage.getItem(SEED_VERSION_KEY) === CURRENT_SEED_VERSION) {
    return;
  }

  try {
    const languagesSnap = await getDocs(collection(db, 'languages'));
    const isNewSeed = sessionStorage.getItem(SEED_VERSION_KEY) !== CURRENT_SEED_VERSION;

    if (languagesSnap.empty || isNewSeed) {
      console.log(isNewSeed ? 'Re-syncing Firestore with updated data...' : 'Firestore is empty — seeding from static data...');

      const collections = ['languages', 'lessons', 'lessonContent', 'quizQuestions'] as const;
      const mergedLessons = [...(staticData.lessons as any[]), kikuyuAlphabetLesson, kikuyuNumbersLesson];
      const mergedContent = [...(staticData.lessonContent as any[]), ...kikuyuAlphabetContent, ...kikuyuNumbersContent];
      const mergedQuiz = [...((staticData.quizQuestions || []) as any[]), ...kikuyuAlphabetQuiz, ...kikuyuNumbersQuiz];
      const validIds: Record<string, Set<string>> = {
        languages: new Set(staticData.languages.map((l) => l.id)),
        lessons: new Set(mergedLessons.map((l) => l.id)),
        lessonContent: new Set(mergedContent.map((c) => c.id)),
        quizQuestions: new Set(mergedQuiz.map((q) => q.id)),
      };

      // Delete stale items that no longer exist in the static data
      for (const coll of collections) {
        const snap = await getDocs(collection(db, coll));
        const stale: string[] = [];
        snap.forEach((d) => {
          if (!validIds[coll].has(d.id)) stale.push(d.id);
        });
        for (let i = 0; i < stale.length; i += 450) {
          const batch = writeBatch(db);
          for (const id of stale.slice(i, i + 450)) {
            batch.delete(doc(db, coll, id));
          }
          await batch.commit();
        }
      }

      // Write in batches of 450 (Firestore batch limit is 500)
      const allItems = [
        ...staticData.languages.map((lang) => ({ ref: doc(db, 'languages', lang.id), data: lang })),
        ...mergedLessons.map((lesson) => ({ ref: doc(db, 'lessons', lesson.id), data: lesson })),
        ...mergedContent.map((content) => ({ ref: doc(db, 'lessonContent', content.id), data: content })),
        ...mergedQuiz.map((question) => ({ ref: doc(db, 'quizQuestions', question.id), data: question })),
      ];

      for (let i = 0; i < allItems.length; i += 450) {
        const batch = writeBatch(db);
        const chunk = allItems.slice(i, i + 450);
        for (const item of chunk) {
          batch.set(item.ref, stripUndefined(item.data), { merge: true });
        }
        await batch.commit();
      }

      sessionStorage.setItem(SEED_FLAG_KEY, '1');
      sessionStorage.setItem(SEED_VERSION_KEY, CURRENT_SEED_VERSION);
      console.log('Firestore synced successfully.');
      return;
    }

    sessionStorage.setItem(SEED_FLAG_KEY, '1');
    sessionStorage.setItem(SEED_VERSION_KEY, CURRENT_SEED_VERSION);
  } catch (error) {
    console.error('Auto-seed failed:', error);
  }
}
