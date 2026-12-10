import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faCircleXmark,
  faArrowRight,
  faTrophy,
  faRotateLeft,
  faStop,
  faVolumeHigh,
  faStar,
} from '@fortawesome/free-solid-svg-icons';
import { ProgressBar } from './ui';
import { Confetti } from './Confetti';
import { playSuccessChime, playFanfare } from '../lib/effects';
import { pauseOtherAudioPlayers, trackAudioPlayer, untrackAudioPlayer } from '../lib/audio';

export interface QuizQuestion {
  id: string;
  lessonId: string;
  question: string;
  prompt?: string;
  /** Optional group recording the learner must listen to before answering. */
  audioSrc?: string;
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

interface QuizProps {
  questions: QuizQuestion[];
  languageId: string;
  onComplete: (score: number, total: number) => void;
  onRetry: () => void;
  onBackToLessons: () => void;
  /** Speaking-practice tally collected while stepping through the lesson. */
  practice?: { attempted: number; correct: number };
}

export function Quiz({ questions, languageId, onComplete, onRetry, onBackToLessons, practice }: QuizProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentQuestion = questions[currentQuestionIndex];

  // Stop any playing question audio when moving to the next question
  const currentQuestionAudio = currentQuestion?.audioSrc;
  useEffect(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    setAudioPlaying(false);
    setAudioLoading(false);
  }, [currentQuestionAudio]);

  const playQuestionAudio = () => {
    if (!currentQuestionAudio) return;
    pauseOtherAudioPlayers();
    audioRef.current?.pause();
    const audio = new Audio(currentQuestionAudio);
    audioRef.current = audio;
    const stop = () => {
      audio.pause();
      audio.currentTime = 0;
      setAudioPlaying(false);
      setAudioLoading(false);
    };
    trackAudioPlayer(stop);
    const finish = () => {
      untrackAudioPlayer(stop);
      setAudioPlaying(false);
      setAudioLoading(false);
    };
    audio.onended = finish;
    audio.onerror = finish;
    audio.onplaying = () => setAudioLoading(false);
    setAudioLoading(true);
    setAudioPlaying(true);
    audio.play().catch(finish);
  };

  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const getLanguageName = (lang: string) => {
    const names: Record<string, string> = {
      kalenjin: 'Kalenjin', kikuyu: 'Kikuyu', luo: 'Luo',
      kamba: 'Kamba', luhya: 'Luhya', gusii: 'Gusii', somali: 'Somali',
    };
    return names[lang] || lang;
  };

  const handleAnswerSelect = (answer: string) => {
    if (isAnswered) return;
    setSelectedAnswer(answer);
    setIsAnswered(true);
    if (answer === languageId) {
      setScore(score + 1);
      playSuccessChime();
    }
  };

  const handleNext = () => {
    if (!isLastQuestion) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setIsComplete(true);
      onComplete(score, questions.length);
      if (!celebrated) {
        const pct = practice && practice.attempted > 0
          ? ((practice.correct + score) / (practice.attempted + questions.length)) * 100
          : (score / questions.length) * 100;
        if (pct >= 90) {
          setCelebrated(true);
          playFanfare();
        }
      }
    }
  };

  const getScorePercentage = () => Math.round((score / questions.length) * 100);

  const getScoreMessage = () => {
    const percentage = getScorePercentage();
    if (percentage === 100) return "Perfect score! You're a natural!";
    if (percentage >= 80) return "Excellent work! You're doing great!";
    if (percentage >= 60) return "Good job! Keep practicing!";
    return "Keep learning! Practice makes perfect!";
  };

  if (isComplete) {
    const percentage = getScorePercentage();
    // Stars come from speaking practice and quiz answers combined; with no
    // practice recorded, the quiz score alone decides.
    const starCount = (() => {
      if (practice && practice.attempted > 0) {
        const total = practice.attempted + questions.length;
        const combined = ((practice.correct + score) / total) * 100;
        if (combined >= 90) return 3;
        if (combined >= 70) return 2;
        return 1;
      }
      if (percentage >= 90) return 3;
      if (percentage >= 70) return 2;
      return 1;
    })();
    const isPerfect = starCount === 3;

    return (
      <div className="screen-enter max-w-xl mx-auto">
        <Confetti active={isPerfect} />
        <div className="card p-8 md:p-12 text-center">
          <div className="w-20 h-20 bg-sun-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <FontAwesomeIcon icon={faTrophy} className="text-3xl text-ink-900" />
          </div>

          <div className="flex items-center justify-center gap-2 mb-4">
            {[1, 2, 3].map((star) => (
              <FontAwesomeIcon
                key={star}
                icon={faStar}
                className={`text-4xl ${star <= starCount ? 'text-sun-400' : 'text-gray-200'}`}
                style={{ animation: `popIn 0.4s ease-out ${star * 0.2}s both` }}
              />
            ))}
          </div>

          <h2 className="text-3xl md:text-4xl font-bold text-ink-900 mb-4">Quiz Complete!</h2>

          <div className="mb-6">
            <div className="text-5xl md:text-6xl font-bold text-forest-600 mb-2">
              {score}/{questions.length}
            </div>
            <p className="text-xl text-ink-700 font-bold">{percentage}% Correct</p>
          </div>

          <p className="text-ink-500 mb-8">{getScoreMessage()}</p>

          {practice && practice.attempted > 0 && (
            <div className="mb-8 grid grid-cols-2 gap-3 text-left">
              <div className="rounded-xl border border-forest-200 bg-forest-50 p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-forest-600 mb-1">Speaking practice</p>
                <p className="text-2xl font-bold text-ink-900">
                  {practice.correct}/{practice.attempted}
                </p>
                <p className="text-xs text-ink-500">lines you matched while practicing</p>
              </div>
              <div className="rounded-xl border border-lake-200 bg-lake-50 p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-lake-600 mb-1">Quiz</p>
                <p className="text-2xl font-bold text-ink-900">
                  {score}/{questions.length}
                </p>
                <p className="text-xs text-ink-500">answers correct on this quiz</p>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={onRetry}
              className="btn btn-secondary px-6 py-3 flex items-center justify-center gap-2"
            >
              <FontAwesomeIcon icon={faRotateLeft} className="text-base" />
              Try Again
            </button>
            <button
              onClick={onBackToLessons}
              className="btn btn-primary px-6 py-3 flex items-center justify-center gap-2"
            >
              Back to Lessons
              <FontAwesomeIcon icon={faArrowRight} className="text-base" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isCorrectAnswer = selectedAnswer === languageId;

  // Show each distinct answer text only once and drop empty slots, so a
  // question can never display the same option twice or a blank choice.
  const visibleOptions = (() => {
    if (!currentQuestion) return [] as Array<[string, string]>;
    const seen = new Set<string>();
    const out: Array<[string, string]> = [];
    for (const [lang, translation] of Object.entries(currentQuestion.options)) {
      if (!translation || seen.has(translation)) continue;
      seen.add(translation);
      out.push([lang, translation]);
    }
    return out;
  })();

  return (
    <div className="screen-enter max-w-2xl mx-auto pb-32">
      {/* Top bar: question count + score */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-ink-700 px-3 py-1.5 bg-white rounded-lg border border-gray-200">
          Question {currentQuestionIndex + 1} of {questions.length}
        </span>
        <span className="text-sm font-bold text-forest-700 px-3 py-1.5 bg-forest-50 rounded-lg border border-forest-200">
          Score: {score}/{questions.length}
        </span>
      </div>

      <ProgressBar current={currentQuestionIndex} total={questions.length} className="mb-6" />

      {/* Question */}
      <div className="card p-6 md:p-8 mb-4">
        <p className="text-xs font-bold text-forest-600 uppercase tracking-widest mb-3">
          {currentQuestion.prompt || `Translate to ${getLanguageName(languageId)}`}
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-ink-900 mb-6">
          {currentQuestion.question}
        </h2>

        {/* Listen-and-match: play the group recording, then pick the matching syllable set */}
        {currentQuestion.audioSrc && (
          <button
            type="button"
            onClick={
              audioPlaying || audioLoading
                ? () => {
                    audioRef.current?.pause();
                    setAudioPlaying(false);
                    setAudioLoading(false);
                  }
                : playQuestionAudio
            }
            className="btn btn-secondary px-5 py-3 flex items-center gap-2 mb-6"
          >
            <FontAwesomeIcon
              icon={audioPlaying || audioLoading ? faStop : faVolumeHigh}
              className={`text-base ${audioPlaying || audioLoading ? 'text-kanga-600' : 'text-forest-600'} ${audioLoading ? 'animate-pulse' : ''}`}
            />
            <span className="text-sm">
              {audioLoading ? 'Loading audio…' : audioPlaying ? 'Playing… tap to stop' : 'Play audio'}
            </span>
          </button>
        )}

        <div className="space-y-3">
          {visibleOptions.map(([lang, translation]) => {
            const isCorrect = lang === languageId;
            const isSelected = selectedAnswer === lang;

            let buttonClass = 'w-full p-4 rounded-xl border-2 text-left font-bold text-lg transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-forest-200 ';

            if (!isAnswered) {
              buttonClass += 'border-gray-200 bg-white hover:border-forest-400 hover:bg-forest-50 active:translate-y-0.5';
            } else if (isSelected && isCorrect) {
              buttonClass += 'border-forest-500 bg-forest-50 text-forest-900';
            } else if (isSelected && !isCorrect) {
              buttonClass += 'border-kanga-500 bg-kanga-50 text-kanga-900';
            } else if (isCorrect) {
              buttonClass += 'border-forest-500 bg-forest-50 text-forest-900';
            } else {
              buttonClass += 'border-gray-200 bg-white opacity-50';
            }

            return (
              <button
                key={lang}
                onClick={() => handleAnswerSelect(lang)}
                disabled={isAnswered}
                className={buttonClass}
              >
                <div className="flex items-center justify-between">
                  <span className="lang-font">{translation}</span>
                  {isAnswered && isSelected && isCorrect && (
                    <FontAwesomeIcon icon={faCheckCircle} className="text-xl text-forest-600" />
                  )}
                  {isAnswered && isSelected && !isCorrect && (
                    <FontAwesomeIcon icon={faCircleXmark} className="text-xl text-kanga-600" />
                  )}
                  {isAnswered && !isSelected && isCorrect && (
                    <FontAwesomeIcon icon={faCheckCircle} className="text-xl text-forest-600" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pinned bottom action bar */}
      {isAnswered && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t-2 shadow-lg"
          style={{ backgroundColor: isCorrectAnswer ? '#dcecdc' : '#fee2e2', borderColor: isCorrectAnswer ? '#5fa55f' : '#fca5a5' }}
        >
          <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              {isCorrectAnswer ? (
                <FontAwesomeIcon icon={faCheckCircle} className="text-xl text-forest-700 flex-shrink-0" />
              ) : (
                <FontAwesomeIcon icon={faCircleXmark} className="text-xl text-kanga-700 flex-shrink-0" />
              )}
              <div>
                <p className={`font-bold text-sm ${isCorrectAnswer ? 'text-forest-800' : 'text-kanga-800'}`}>
                  {isCorrectAnswer ? 'Correct!' : 'Not quite'}
                </p>
                {!isCorrectAnswer && (
                  <p className="text-xs text-kanga-700">
                    Answer: {currentQuestion.options[languageId as keyof typeof currentQuestion.options]}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={handleNext}
              className={`btn ${isCorrectAnswer ? 'btn-primary' : 'btn-danger'} px-6 py-3 flex items-center gap-2 flex-shrink-0`}
            >
              {isLastQuestion ? 'See Results' : 'Next'}
              <FontAwesomeIcon icon={faArrowRight} className="text-base" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
