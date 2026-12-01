import { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faRotateLeft,
  faHandPointer,
  faFire,
} from '@fortawesome/free-solid-svg-icons';
import type { LessonContent } from '../services/dataService';
import { PronunciationStudio } from './PronunciationStudio';
import { kalenjinWordVariants } from '../lib/audio';

interface MatchGameProps {
  items: LessonContent[];
  getWord: (card: LessonContent) => string;
  languageId: string;
  lessonNumber?: number;
}

type Side = 'phrase' | 'meaning';
type CardState = 'idle' | 'selected' | 'matched' | 'wrong';

interface CardVisual {
  state: CardState;
  pairHue: number | null;
}

const PAIR_HUES = [0, 30, 60, 100, 150, 200, 260, 310];

function shuffle<T>(list: T[], seed: number): T[] {
  const arr = [...list];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function MatchGame({ items, getWord, languageId, lessonNumber }: MatchGameProps) {
  const [selection, setSelection] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [wrongIds, setWrongIds] = useState<Set<string>>(new Set());
  const [streak, setStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [started, setStarted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const phraseItems = useMemo(() => shuffle(items, 7), [items]);
  const meaningItems = useMemo(() => shuffle(items, 13), [items]);
  const allMatched = matchedIds.size === items.length;

  useEffect(() => {
    if (!started || allMatched) return;
    const t = setInterval(() => {
      if (startRef.current) setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => clearInterval(t);
  }, [started, allMatched]);

  useEffect(() => () => {
    if (wrongTimer.current) clearTimeout(wrongTimer.current);
  }, []);

  const handleSelect = (item: LessonContent, side: Side) => {
    if (matchedIds.has(item.id) || wrongIds.size > 0) return;
    if (!started) {
      setStarted(true);
      startRef.current = Date.now();
    }

    const key = `${side}:${item.id}`;
    if (!selection) {
      setSelection(key);
      return;
    }

    const [selSide, selId] = selection.split(':') as [Side, string];
    if (selSide === side) {
      setSelection(key);
      return;
    }

    if (selId === item.id) {
      setMatchedIds((prev) => new Set(prev).add(item.id));
      setSelection(null);
      setStreak((s) => s + 1);
    } else {
      setWrongIds(new Set([selId, item.id]));
      setSelection(null);
      setStreak(0);
      setMistakes((m) => m + 1);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
      wrongTimer.current = setTimeout(() => setWrongIds(new Set()), 600);
    }
  };

  const visualFor = (item: LessonContent, side: Side): CardVisual => {
    if (matchedIds.has(item.id)) {
      const idx = items.findIndex((i) => i.id === item.id);
      return { state: 'matched', pairHue: PAIR_HUES[idx % PAIR_HUES.length] };
    }
    if (wrongIds.has(item.id)) return { state: 'wrong', pairHue: null };
    if (selection === `${side}:${item.id}`) return { state: 'selected', pairHue: null };
    return { state: 'idle', pairHue: null };
  };

  const accuracy = mistakes + matchedIds.size === 0 ? 100 : Math.round((matchedIds.size / (matchedIds.size + mistakes)) * 100);

  const reset = () => {
    if (wrongTimer.current) clearTimeout(wrongTimer.current);
    setSelection(null);
    setMatchedIds(new Set());
    setWrongIds(new Set());
    setStreak(0);
    setMistakes(0);
    setStarted(false);
    setElapsed(0);
    startRef.current = null;
  };

  const cardBase =
    'relative w-full p-3 md:p-4 rounded-xl border-2 text-left transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-forest-200';

  const stateClass = (state: CardState): string => {
    switch (state) {
      case 'selected':
        return 'border-forest-600 bg-forest-100 shadow-md scale-[1.03] -translate-y-0.5';
      case 'wrong':
        return 'border-kanga-500 bg-kanga-50 shake';
      case 'idle':
      default:
        return 'border-gray-200 bg-white hover:border-forest-400 hover:bg-forest-50/70 hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0';
    }
  };

  const renderCard = (item: LessonContent, side: Side) => {
    const { state, pairHue } = visualFor(item, side);
    const label = side === 'phrase' ? getWord(item) : item.english;
    const matchedStyle =
      state === 'matched' && pairHue !== null
        ? {
            backgroundColor: `hsl(${pairHue} 55% 95%)`,
            borderColor: `hsl(${pairHue} 45% 72%)`,
          }
        : undefined;

    const card = (
      <button
        type="button"
        onClick={() => handleSelect(item, side)}
        disabled={state === 'matched'}
        style={matchedStyle}
        className={`${cardBase} ${stateClass(state)} ${
          state === 'matched' ? 'cursor-default opacity-80' : ''
        }`}
      >
        <span className="flex items-center justify-between gap-2">
          <span className={`text-base font-bold ${side === 'phrase' ? 'lang-font' : ''} ${
            state === 'matched' ? 'text-ink-700' : ''
          }`}>
            {label}
          </span>
          {state === 'matched' && (
            <FontAwesomeIcon icon={faCheckCircle} className="text-lg flex-shrink-0" style={{ color: pairHue !== null ? `hsl(${pairHue} 45% 40%)` : undefined }} />
          )}
        </span>
        {state === 'matched' && (
          <span
            className="absolute inset-0 rounded-xl pointer-events-none"
            style={{ animation: 'matchPop 0.35s ease-out' }}
          />
        )}
      </button>
    );

    if (side === 'phrase' && state === 'selected' && languageId === 'kalenjin') {
      return (
        <div key={item.id} className="space-y-1.5">
          {card}
          <PronunciationStudio variant="compact" variants={kalenjinWordVariants(getWord(item), { lessonNumber })} />
        </div>
      );
    }
    return <div key={item.id}>{card}</div>;
  };

  return (
    <div>
      {/* Stats bar */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <p className="text-sm text-ink-500 flex items-center gap-2">
          <FontAwesomeIcon icon={faHandPointer} className="text-forest-600" />
          Tap a phrase, then its meaning.
        </p>
        <div className="flex items-center gap-2 text-sm font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-forest-50 border border-forest-200 text-forest-700">
            {matchedIds.size} / {items.length}
          </span>
          {streak >= 2 && (
            <span className="px-2.5 py-1 rounded-lg bg-sun-50 border border-sun-300 text-sun-800 flex items-center gap-1.5">
              <FontAwesomeIcon icon={faFire} className="text-sun-600" />
              {streak} in a row
            </span>
          )}
          </div>
      </div>

      {/* Board */}
      {!allMatched ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          <div className="space-y-2 sm:space-y-3">
            {phraseItems.map((item) => renderCard(item, 'phrase'))}
          </div>
          <div className="space-y-2 sm:space-y-3">
            {meaningItems.map((item) => renderCard(item, 'meaning'))}
          </div>
        </div>
      ) : (
        <div className="card p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-forest-500 flex items-center justify-center mx-auto mb-4">
            <FontAwesomeIcon icon={faCheckCircle} className="text-3xl text-white" />
          </div>
          <p className="text-2xl font-bold text-ink-900 mb-1">All pairs matched!</p>
          <p className="text-ink-500 mb-1">
            {elapsed}s
            {mistakes > 0 ? ` · ${mistakes} ${mistakes === 1 ? 'miss' : 'misses'}` : ' · flawless'}
          </p>
          <p className="text-sm text-ink-400 mb-5">Accuracy {accuracy}%</p>
          <button
            type="button"
            onClick={reset}
            className="btn btn-secondary px-5 py-2.5 inline-flex items-center gap-2"
          >
            <FontAwesomeIcon icon={faRotateLeft} className="text-base" />
            Play again
          </button>
        </div>
      )}
    </div>
  );
}
