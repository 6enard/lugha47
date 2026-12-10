import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faArrowLeft,
  faBullseye,
  faMessage,
  faBookOpen,
  faMicrophone,
  faVolumeHigh,
  faPuzzlePiece,
} from '@fortawesome/free-solid-svg-icons';
import { useEffect, useRef, useState } from 'react';
import { getLessons, getLessonContent, getQuizQuestions, saveQuizResult, saveUserProgress, getUserBestScores, Lesson, LessonContent, QuizQuestion } from '../services/dataService';
import { Quiz } from './Quiz';
import { SentenceBuilder } from './SentenceBuilder';
import { LessonList } from './LessonList';
import { AlphabetView } from './AlphabetView';
import { ScreenHeader, LoadingScreen } from './ui';
import { getExercisesForLesson, SentenceExercise } from '../data/sentences';
import { useAuth } from '../contexts/AuthContext';
import { PronunciationStudio } from './PronunciationStudio';
import { SpeakerAvatar } from './SpeakerAvatar';
import { MatchGame } from './MatchGame';
import {
  kalenjinConversationAudio,
  kalenjinLessonConversationAudio,
  kalenjinWordVariants,
  kikuyuNumberAudio,
  kikuyuNumbersReadThroughAudio,
  kikuyuAlphabetAudio,
  kikuyuVowelRowAudio,
  kikuyuSyllableSetAudio,
  pauseOtherAudioPlayers,
  trackAudioPlayer,
  untrackAudioPlayer,
  prefetchAudio,
} from '../lib/audio';
import { useMergedAudio } from '../lib/mergedAudio';
import { applyCircumflex } from '../lib/kikuyuText';

interface LessonViewerProps {
  languageId: string;
  onBack: () => void;
}

interface LessonWithContent extends Lesson {
  content: LessonContent[];
}

export function LessonViewer({ languageId, onBack }: LessonViewerProps) {
  const { user } = useAuth();
  const [lessons, setLessons] = useState<LessonWithContent[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<LessonWithContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'sentences' | 'quiz'>('list');
  const [cardIndex, setCardIndex] = useState(0);
  const [sectionStep, setSectionStep] = useState(0);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [autoPlay, setAutoPlay] = useState(true);
  const [practice, setPractice] = useState({ attempted: 0, correct: 0 });
  const [sentenceExercises, setSentenceExercises] = useState<SentenceExercise[]>([]);
  const [bestScores, setBestScores] = useState<Record<string, number>>({});
  const [audioReady, setAudioReady] = useState(false);

  const fullConvUrls = (() => {
    if (languageId !== 'kalenjin' || !selectedLesson || selectedLesson.id === 'lesson-1') return [];
    const m = selectedLesson.id.match(/\d+/);
    const lessonNumber = m ? parseInt(m[0], 10) : 0;
    const turns = selectedLesson.content.filter((c) => c.section === 'conversation');
    return turns.map((_, i) => kalenjinLessonConversationAudio(lessonNumber, i + 1));
  })();
  const mergedFullConv = useMergedAudio(fullConvUrls);

  // Auto-play each conversation line's recording as it is revealed.
  const autoPlayRef = useRef<HTMLAudioElement | null>(null);
  const currentTurnAudio = (() => {
    if (viewMode !== 'detail' || !selectedLesson) return null;
    const turns = selectedLesson.content.filter((c) => c.section === 'conversation');
    if (sectionStep >= turns.length) return null;
    const lessonNumber = (() => {
      const m = selectedLesson.id.match(/\d+/);
      return m ? parseInt(m[0], 10) : 0;
    })();
    return languageId === 'kalenjin' && selectedLesson.id !== 'lesson-1'
      ? kalenjinLessonConversationAudio(lessonNumber, sectionStep + 1)
      : kalenjinConversationAudio(sectionStep + 1);
  })();
  useEffect(() => {
    autoPlayRef.current?.pause();
    autoPlayRef.current = null;
    if (!autoPlay || !currentTurnAudio) return;
    const audio = new Audio(currentTurnAudio);
    const stop = () => {
      audio.pause();
      audio.currentTime = 0;
    };
    trackAudioPlayer(stop);
    audio.addEventListener('ended', () => untrackAudioPlayer(stop));
    audio.addEventListener('error', () => untrackAudioPlayer(stop));
    autoPlayRef.current = audio;
    pauseOtherAudioPlayers();
    audio.play().catch(() => undefined);
    return () => {
      untrackAudioPlayer(stop);
      audio.pause();
    };
  }, [currentTurnAudio, autoPlay]);

  if (loading) {
    return <LoadingScreen label="Loading lessons" />;
  }

  const getLanguageName = (lang: string) => {
    const names: Record<string, string> = {
      kalenjin: 'Kalenjin', kikuyu: 'Kikuyu', luo: 'Luo',
      kamba: 'Kamba', luhya: 'Luhya', gusii: 'Gusii', somali: 'Somali',
    };
    return names[lang] || lang;
  };

  const handleSelectLesson = (lessonId: string) => {
    const lesson = lessons.find((l) => l.id === lessonId);
    if (lesson) {
      setSelectedLesson(lesson);
      setCardIndex(0);
      setSectionStep(0);
      setPractice({ attempted: 0, correct: 0 });
      setAudioReady(false);
      setViewMode('detail');
      // Open the lesson as soon as its audio is cached, but never trap the
      // learner on the loading screen — a missing file or slow connection
      // releases after 4 seconds and playback falls back to its usual
      // "Audio not added yet" handling.
      Promise.race([
        prefetchLessonAudio(lesson),
        new Promise<void>((resolve) => setTimeout(resolve, 4000)),
      ]).then(() => setAudioReady(true));
    }
  };

  const recordPracticeResult = (correct: boolean) => {
    setPractice((p) => ({ attempted: p.attempted + 1, correct: p.correct + (correct ? 1 : 0) }));
  };

  // Warm the browser cache with every audio file the lesson can play, so
  // nothing has to download when the learner taps Listen.
  const prefetchLessonAudio = (lesson: LessonWithContent): Promise<void> => {
    const lessonNumber = (() => {
      const m = lesson.id.match(/\d+/);
      return m ? parseInt(m[0], 10) : 0;
    })();
    const urls: string[] = [];

    const conversationTurns = lesson.content.filter((c) => c.section === 'conversation');
    conversationTurns.forEach((_, i) => {
      urls.push(
        languageId === 'kalenjin' && lesson.id !== 'lesson-1'
          ? kalenjinLessonConversationAudio(lessonNumber, i + 1)
          : kalenjinConversationAudio(i + 1)
      );
    });
    if (languageId === 'kalenjin' && conversationTurns.length > 0) {
      urls.push(
        lesson.id === 'lesson-1'
          ? kalenjinConversationAudio(conversationTurns.length + 1)
          : kalenjinLessonConversationAudio(lessonNumber, conversationTurns.length + 1)
      );
    }

    for (const row of lesson.content) {
      if (languageId === 'kikuyu' && row.section === 'alphabet') {
        if (row.kind === 'letter') urls.push(kikuyuAlphabetAudio());
        else if (row.kind === 'vowel') urls.push(kikuyuVowelRowAudio());
        else if (row.kind === 'syllable') {
          urls.push(kikuyuSyllableSetAudio(row.kikuyu.replace(/[aeiouîû]$/, '')));
        }
      } else if (languageId === 'kikuyu' && row.section === 'table') {
        urls.push(kikuyuNumberAudio(applyCircumflex(row.kikuyu)));
      } else if (languageId === 'kalenjin') {
        for (const v of kalenjinWordVariants(getLanguageWord(row), { lessonNumber: lessonNumber || undefined })) {
          urls.push(v.src);
        }
      }
    }

    return prefetchAudio(urls);
  };

  useEffect(() => {
    const loadLessons = async () => {
      try {
        const lessonsData = await getLessons(languageId);
        const lessonsWithContent = await Promise.all(
          lessonsData.map(async (lesson) => {
            const content = await getLessonContent(lesson.id);
            return { ...lesson, content };
          })
        );
        setLessons(lessonsWithContent);

        if (user) {
          const scores = await getUserBestScores(user.uid);
          setBestScores(scores);
        }

        // While the learner browses the list, quietly download the first
        // lesson's recordings so the likely next tap plays instantly. The rest
        // stream on demand when opened — grabbing everything at once would
        // saturate the connection and slow the first lesson down.
        const first = [...lessonsWithContent].sort((a, b) => a.orderIndex - b.orderIndex)[0];
        if (first) void prefetchLessonAudio(first);
      } catch (error) {
        console.error('Error loading lessons:', error);
      } finally {
        setLoading(false);
      }
    };
    loadLessons();
  }, [user, languageId]);

  const handleStartSentences = () => {
    if (!selectedLesson) return;
    const exercises = getExercisesForLesson(selectedLesson.id);
    setSentenceExercises(exercises);
    setViewMode('sentences');
  };

  const handleStartQuiz = async () => {
    if (!selectedLesson) return;
    try {
      const questions = await getQuizQuestions(selectedLesson.id);
      setQuizQuestions(questions);
      setViewMode('quiz');
    } catch (error) {
      console.error('Error loading quiz questions:', error);
    }
  };

  const handleQuizComplete = async (score: number, total: number) => {
    if (!user || !selectedLesson) return;
    const percentage = Math.round((score / total) * 100);

    try {
      await saveQuizResult({
        userId: user.uid, lessonId: selectedLesson.id, languageId,
        score, totalQuestions: total, percentage, completedAt: new Date(),
      });
      await saveUserProgress(user.uid, selectedLesson.id, true);
      setBestScores((prev) => ({
        ...prev,
        [selectedLesson.id]: Math.max(prev[selectedLesson.id] || 0, percentage),
      }));
    } catch (error) {
      console.error('Error saving quiz result:', error);
    }
  };

  if (viewMode === 'sentences' && selectedLesson) {
    if (sentenceExercises.length === 0) {
      handleStartQuiz();
      return null;
    }
    return (
      <SentenceBuilder
        exercises={sentenceExercises}
        languageId={languageId}
        onComplete={handleStartQuiz}
        onBack={() => setViewMode('detail')}
      />
    );
  }

  if (viewMode === 'quiz' && selectedLesson) {
    return (
      <div className="screen-enter">
        <ScreenHeader
          title={`Quiz: ${selectedLesson.title}`}
          subtitle="Test your knowledge and track your progress"
          onBack={() => setViewMode('detail')}
          backLabel="Back to Lesson"
          icon={<FontAwesomeIcon icon={faBullseye} className="text-2xl text-forest-600" />}
        />
        <Quiz
          questions={quizQuestions}
          languageId={languageId}
          onComplete={handleQuizComplete}
          onRetry={() => setViewMode('quiz')}
          onBackToLessons={() => setViewMode('list')}
          practice={practice}
        />
      </div>
    );
  }

  const getLanguageWord = (card: LessonContent) => {
    switch (languageId) {
      case 'kalenjin': return card.kalenjin;
      case 'kikuyu': return applyCircumflex(card.kikuyu);
      case 'luo': return card.luo;
      case 'kamba': return card.kamba;
      case 'luhya': return card.luhya;
      case 'gusii': return card.gusii;
      case 'somali': return card.somali;
      default: return card.kalenjin;
    }
  };

  if (viewMode === 'detail' && selectedLesson && !audioReady) {
    return <LoadingScreen label="Preparing audio" />;
  }

  if (viewMode === 'detail' && selectedLesson) {
    const hasSections = selectedLesson.content.some((c) => c.section);
    const alphabetRows = selectedLesson.content.filter((c) => c.section === 'alphabet');

    if (alphabetRows.length > 0) {
      return (
        <AlphabetView
          title={selectedLesson.title}
          description={selectedLesson.description}
          content={alphabetRows}
          onBack={() => setViewMode('list')}
          onStartQuiz={handleStartQuiz}
        />
      );
    }

    const conversationTurns = selectedLesson.content.filter((c) => c.section === 'conversation');
    const tableRows = selectedLesson.content.filter((c) => c.section === 'table');
    const matchItems = selectedLesson.content.filter((c) => c.section === 'match');

    if (hasSections) {
      const hasFullConversation = conversationTurns.length > 0;
      const hasMatch = matchItems.length > 0;
      const lessonNumber = (() => {
        const m = selectedLesson.id.match(/\d+/);
        return m ? parseInt(m[0], 10) : 0;
      })();
      const convAudio = (n: number) =>
        languageId === 'kalenjin' && selectedLesson.id !== 'lesson-1'
          ? kalenjinLessonConversationAudio(lessonNumber, n)
          : kalenjinConversationAudio(n);
      const wordAudioOpts = { lessonNumber: lessonNumber || undefined };
      const fullConversationSrc = languageId !== 'kalenjin'
        ? undefined
        : selectedLesson.id === 'lesson-1'
          ? convAudio(conversationTurns.length + 1)
          : mergedFullConv.src ?? convAudio(conversationTurns.length + 1);

      // Rows that carry a group id (e.g. the numbers lesson) get one page per
      // group instead of a single long table.
      const groupLabels: Record<string, string> = {
        'zero': 'Zero',
        '0-10': 'Numbers 0–10',
        '11-19': 'Numbers 11–19: ikumi + the number',
        '20': 'Twenty',
        '21-29': 'Numbers 21–29: the same pattern as 11–19',
        '30-plus': 'Tens, hundreds, thousands and beyond',
      };
      const tableGroups: { key: string; label: string; rows: LessonContent[] }[] = [];
      tableRows.forEach((row) => {
        const key = row.group ?? '';
        const last = tableGroups[tableGroups.length - 1];
        if (last && last.key === key) last.rows.push(row);
        else tableGroups.push({ key, label: row.group ? groupLabels[row.group] ?? row.group : '', rows: [row] });
      });

      const tableStartIdx = conversationTurns.length + (hasFullConversation ? 1 : 0);
      const totalSteps =
        conversationTurns.length +
        (hasFullConversation ? 1 : 0) +
        tableGroups.length +
        (hasMatch ? 1 : 0);
      const isConversationStep = sectionStep < conversationTurns.length;
      const isFullConversationStep = !isConversationStep && hasFullConversation && sectionStep === conversationTurns.length;
      const isMatchStep = !isConversationStep && !isFullConversationStep && hasMatch && sectionStep === totalSteps - 1;
      const currentTableGroup =
        !isConversationStep && !isFullConversationStep && !isMatchStep && sectionStep >= tableStartIdx
          ? tableGroups[sectionStep - tableStartIdx] ?? null
          : null;
      const isTableStep = !!currentTableGroup;
      const isLastStep = sectionStep === totalSteps - 1;

      const currentTurn = isConversationStep ? conversationTurns[sectionStep] : null;
      const isLeftTurn = currentTurn ? (currentTurn.orderIndex % 2) === 1 : false;

      return (
        <div className="screen-enter max-w-2xl mx-auto">
          <ScreenHeader
            title={selectedLesson.title}
            subtitle={selectedLesson.description}
            onBack={() => setViewMode('list')}
            backLabel="Back to Lessons"
            icon={<FontAwesomeIcon icon={faBookOpen} className="text-2xl text-forest-600" />}
          />

          {/* Progress dots */}
          <div className="flex items-center justify-center gap-1.5 mb-6 flex-wrap">
            <span className="text-sm font-semibold text-ink-400 mr-3">
              {sectionStep + 1} / {totalSteps}
            </span>
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div
                key={idx}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === sectionStep ? 'w-8 bg-forest-500' : idx < sectionStep ? 'w-2.5 bg-forest-400' : 'w-2.5 bg-gray-200'
                }`}
              />
            ))}
          </div>

          {/* Conversation step — one turn at a time */}
          {isConversationStep && currentTurn && (
            <div>
              <h3 className="text-lg font-bold text-ink-900 mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faMessage} className="text-forest-600" />
                Conversation
              </h3>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-ink-500">
                  {lessonNumber === 1
                    ? 'A greeting between Kiprono and Chelimo. Tap next to reveal each line.'
                    : `A conversation between ${conversationTurns[0]?.speaker ?? ''} and ${conversationTurns[1]?.speaker ?? ''}. Tap next to reveal each line.`}
                </p>
                <button
                  type="button"
                  onClick={() => setAutoPlay((v) => !v)}
                  title={autoPlay ? 'Turn off automatic playback' : 'Play each line automatically'}
                  className={`flex-shrink-0 ml-3 text-xs font-bold px-2.5 py-1.5 rounded-full border transition-colors ${
                    autoPlay
                      ? 'text-forest-700 bg-forest-50 border-forest-200'
                      : 'text-ink-400 bg-gray-50 border-gray-200'
                  }`}
                >
                  <FontAwesomeIcon icon={autoPlay ? faVolumeHigh : faMicrophone} className="mr-1" />
                  {autoPlay ? 'Sound on' : 'Sound off'}
                </button>
              </div>

              <div className="card p-5 md:p-6 min-h-[260px] flex items-center">
                <div className="w-full">
                  <div className={`flex gap-3 ${isLeftTurn ? 'justify-start' : 'justify-end'}`}>
                    {isLeftTurn && (
                      <div className="flex-shrink-0">
                        <SpeakerAvatar name={currentTurn.speaker ?? 'Speaker'} size={40} />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl p-4 ${
                        isLeftTurn
                          ? 'bg-white border border-gray-200'
                          : 'bg-forest-500 text-white'
                      }`}
                      style={{ animation: 'slideIn 0.3s ease-out' }}
                    >
                      <p className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${
                        isLeftTurn ? 'text-forest-700' : 'text-white/70'
                      }`}>
                        {currentTurn.speaker}
                      </p>
                      <p className="text-lg md:text-xl font-bold leading-tight mb-1.5">
                        <span className={`block text-[10px] font-bold uppercase tracking-widest mb-0.5 ${isLeftTurn ? 'text-ink-400' : 'text-white/60'}`}>
                          English
                        </span>
                        {currentTurn.english}
                      </p>
                      <p className={`lang-font text-lg md:text-xl font-bold leading-tight pt-1.5 border-t ${isLeftTurn ? 'border-gray-200' : 'border-white/30 !text-white'}`}>
                        <span className={`block text-[10px] font-bold uppercase tracking-widest mb-0.5 font-body ${isLeftTurn ? 'text-forest-600' : 'text-white/70'}`}>
                          Kalenjin
                        </span>
                        <span className={isLeftTurn ? '' : '!text-white'}>
                          {getLanguageWord(currentTurn)}
                        </span>
                      </p>
                    </div>
                    {!isLeftTurn && (
                      <div className="flex-shrink-0">
                        <SpeakerAvatar name={currentTurn.speaker ?? 'Speaker'} size={40} />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Listen / record / compare for this line */}
              <div className="mt-4">
                <PronunciationStudio
                  audioSrc={languageId === 'kalenjin' ? convAudio(sectionStep + 1) : undefined}
                  onPracticeResult={recordPracticeResult}
                />
              </div>
            </div>
          )}

          {/* Full conversation read-through step */}
          {isFullConversationStep && (
            <div>
              <h3 className="text-lg font-bold text-ink-900 mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faVolumeHigh} className="text-forest-600" />
                Full Conversation
              </h3>
              <p className="text-sm text-ink-500 mb-4">
                The complete greeting between Kiprono and Chelimo, read aloud. Listen, then record
                yourself reading the whole conversation and compare.
              </p>

              <div className="card p-5 md:p-6 space-y-3">
                {conversationTurns.map((turn, idx) => {
                  const turnIsLeft = (turn.orderIndex % 2) === 1;
                  return (
                    <div key={turn.id} className={`flex gap-3 ${turnIsLeft ? 'justify-start' : 'justify-end'}`}>
                      {turnIsLeft && (
                        <div className="flex-shrink-0">
                          <SpeakerAvatar name={turn.speaker ?? 'Speaker'} size={32} />
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                          turnIsLeft ? 'bg-white border border-gray-200' : 'bg-forest-500 text-white'
                        }`}
                      >
                        <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${
                          turnIsLeft ? 'text-forest-700' : 'text-white/70'
                        }`}>
                          {turn.speaker}
                        </p>
                        <p className={`text-base font-bold leading-tight lang-font ${turnIsLeft ? '' : '!text-white'}`}>{getLanguageWord(turn)}</p>
                        <p className={`text-sm ${turnIsLeft ? 'text-ink-500' : 'text-white/80'}`}>
                          {turn.english}
                        </p>
                      </div>
                      {!turnIsLeft && (
                        <div className="flex-shrink-0">
                          <SpeakerAvatar name={turn.speaker ?? 'Speaker'} size={32} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4">
                <PronunciationStudio audioSrc={fullConversationSrc} onPracticeResult={recordPracticeResult} />
              </div>
            </div>
          )}

          {/* Translation table step(s) — one page per group when grouped */}
          {isTableStep && currentTableGroup && (
            <div>
              <h3 className="text-lg font-bold text-ink-900 mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faBookOpen} className="text-forest-600" />
                {currentTableGroup.label || 'Translation Table'}
              </h3>
              <p className="text-sm text-ink-500 mb-4">
                {getLanguageName(languageId)} phrases and their English meanings.
              </p>
              {languageId === 'kikuyu' && currentTableGroup.key === '0-10' && (
                <div className="mb-4">
                  <PronunciationStudio
                    audioSrc={kikuyuNumbersReadThroughAudio()}
                    onPracticeResult={recordPracticeResult}
                  />
                </div>
              )}
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-forest-50 text-forest-800">
                        <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">{getLanguageName(languageId)}</th>
                        <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">English</th>
                        <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">Pronounce</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentTableGroup.rows.map((row, idx) => (
                        <tr
                          key={row.id}
                          className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/60'}
                        >
                          <td className="px-4 py-3 text-base font-bold lang-font">{getLanguageWord(row)}</td>
                          <td className="px-4 py-3 text-base text-ink-700">{row.english}</td>
                          <td className="px-4 py-2">
                            {languageId === 'kalenjin' ? (
                              <PronunciationStudio
                                variant="compact"
                                variants={kalenjinWordVariants(getLanguageWord(row), wordAudioOpts)}
                                onPracticeResult={recordPracticeResult}
                              />
                            ) : languageId === 'kikuyu' ? (
                              <PronunciationStudio
                                variant="compact"
                                variants={getLanguageWord(row)
                                  .split('/')
                                  .map((v) => v.trim())
                                  .filter(Boolean)
                                  .map((v) => ({ label: v, src: kikuyuNumberAudio(v) }))}
                                onPracticeResult={recordPracticeResult}
                              />
                            ) : (
                              <span className="text-xs text-ink-300">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Match-the-pairs step */}
          {isMatchStep && (
            <div>
              <h3 className="text-lg font-bold text-ink-900 mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faPuzzlePiece} className="text-forest-600" />
                Match the Pairs
              </h3>
              <p className="text-sm text-ink-500 mb-4">
                Tap a {getLanguageName(languageId)} phrase on the left, then tap its English meaning on the right.
              </p>
              <div className="card p-5 md:p-6">
                <MatchGame items={matchItems} getWord={getLanguageWord} languageId={languageId} lessonNumber={lessonNumber || undefined} />
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              onClick={() => sectionStep > 0 && setSectionStep(sectionStep - 1)}
              disabled={sectionStep === 0}
              className="btn btn-secondary px-5 py-3 flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="text-base" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            {isLastStep ? (
              <button
                onClick={handleStartQuiz}
                className="btn btn-primary px-6 py-3 flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faBullseye} className="text-base" />
                Start Quiz
              </button>
            ) : (
              <button
                onClick={() => setSectionStep(sectionStep + 1)}
                className="btn btn-primary px-6 py-3 flex items-center gap-2"
              >
                Next
                <FontAwesomeIcon icon={faArrowRight} className="text-base" />
              </button>
            )}
          </div>

          {/* Final step CTA */}
          {isLastStep && (
            <div className="mt-6 card p-6 border-sun-200 bg-sun-50/50">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-sun-400 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FontAwesomeIcon icon={faBullseye} className="text-xl text-ink-900" />
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-ink-900 mb-1">Ready for the quiz?</p>
                  <p className="text-ink-500 mb-4 text-sm leading-relaxed">
                    Test what you've learned from the conversation and translation table.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleStartQuiz}
                      className="btn btn-primary px-6 py-3 flex items-center justify-center gap-2"
                    >
                      <FontAwesomeIcon icon={faBullseye} className="text-base" />
                      Start Quiz
                    </button>
                    <button
                      onClick={handleStartSentences}
                      className="btn btn-secondary px-6 py-3 flex items-center justify-center gap-2"
                    >
                      <FontAwesomeIcon icon={faMessage} className="text-base" />
                      Build Sentences
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Flashcard view (no sections)
    const currentCard = selectedLesson.content[cardIndex];
    const isLastCard = cardIndex === selectedLesson.content.length - 1;

    return (
      <div className="screen-enter max-w-2xl mx-auto">
        <ScreenHeader
          title={selectedLesson.title}
          subtitle={selectedLesson.description}
          onBack={() => setViewMode('list')}
          backLabel="Back to Lessons"
          icon={<FontAwesomeIcon icon={faBookOpen} className="text-2xl text-forest-600" />}
        />

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-1.5 mb-6">
          <span className="text-sm font-semibold text-ink-400 mr-3">
            {cardIndex + 1} / {selectedLesson.content.length}
          </span>
          {selectedLesson.content.map((_, idx) => (
            <div
              key={idx}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === cardIndex ? 'w-8 bg-forest-500' : idx < cardIndex ? 'w-2.5 bg-forest-400' : 'w-2.5 bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* Flashcard */}
        <div className="card p-8 md:p-12">
          <div className="space-y-8">
            <div>
              <p className="text-xs font-bold text-forest-600 uppercase tracking-widest mb-3">
                {getLanguageName(languageId)}
              </p>
              <p className="lang-font text-4xl md:text-5xl font-bold leading-tight">
                {getLanguageWord(currentCard)}
              </p>
            </div>

            <div className="h-px bg-gray-200"></div>

            <div>
              <p className="text-xs font-bold text-lake-600 uppercase tracking-widest mb-3">
                English
              </p>
              <p className="text-3xl md:text-4xl font-bold text-ink-700">
                {currentCard.english}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between gap-4">
          <button
            onClick={() => cardIndex > 0 && setCardIndex(cardIndex - 1)}
            disabled={cardIndex === 0}
            className="btn btn-secondary px-5 py-3 flex items-center gap-2"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-base" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          {isLastCard ? (
            <button
              onClick={handleStartSentences}
              className="btn btn-primary px-6 py-3 flex items-center gap-2"
            >
              Build Sentences
              <FontAwesomeIcon icon={faArrowRight} className="text-base" />
            </button>
          ) : (
            <button
              onClick={() => setCardIndex(cardIndex + 1)}
              className="btn btn-primary px-6 py-3 flex items-center gap-2"
            >
              Next
              <FontAwesomeIcon icon={faArrowRight} className="text-base" />
            </button>
          )}
        </div>

        {/* Last card CTA */}
        {isLastCard && (
          <div className="mt-6 card p-6 border-sun-200 bg-sun-50/50">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-sun-400 rounded-xl flex items-center justify-center flex-shrink-0">
                <FontAwesomeIcon icon={faMessage} className="text-xl text-ink-900" />
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold text-ink-900 mb-1">
                  Ready to build sentences?
                </p>
                <p className="text-ink-500 mb-4 text-sm leading-relaxed">
                  You've learned the words — now put them together before taking the quiz.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleStartSentences}
                    className="btn btn-primary px-6 py-3 flex items-center justify-center gap-2"
                  >
                    Build Sentences
                    <FontAwesomeIcon icon={faArrowRight} className="text-base" />
                  </button>
                  <button
                    onClick={handleStartQuiz}
                    className="btn btn-secondary px-6 py-3 flex items-center justify-center gap-2"
                  >
                    <FontAwesomeIcon icon={faBullseye} className="text-base" />
                    Skip to Quiz
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // List view — uses LessonList
  return (
    <LessonList
      lessons={lessons}
      onSelectLesson={handleSelectLesson}
      onBack={onBack}
      backLabel="Back"
      title={`Learn ${getLanguageName(languageId)}`}
      subtitle="Select a lesson to begin your journey"
      bestScores={bestScores}
    />
  );
}
