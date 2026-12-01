import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faHandPointer } from '@fortawesome/free-solid-svg-icons';
import type { LessonContent } from '../services/dataService';
import { PronunciationStudio } from './PronunciationStudio';
import { kalenjinWordVariants } from '../lib/audio';

interface MatchGameProps {
  items: LessonContent[];
  getWord: (card: LessonContent) => string;
  languageId: string;
}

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

export function MatchGame({ items, getWord, languageId }: MatchGameProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);

  const phraseItems = useMemo(() => shuffle(items, 7), [items]);
  const meaningItems = useMemo(() => shuffle(items, 13), [items]);
  const allMatched = matchedIds.size === items.length;

  const handleSelect = (item: LessonContent, side: 'phrase' | 'meaning') => {
    if (matchedIds.has(item.id)) return;

    if (!selectedId) {
      setSelectedId(`${side}:${item.id}`);
      return;
    }

    const [selSide, selId] = selectedId.split(':');
    const selected = items.find((i) => i.id === selId);

    if (selSide === side || !selected) {
      setSelectedId(`${side}:${item.id}`);
      return;
    }

    if (selected.id === item.id) {
      setMatchedIds((prev) => new Set(prev).add(item.id));
      setSelectedId(null);
      setWrongPair(null);
    } else {
      setWrongPair([selected.id, item.id]);
      setTimeout(() => {
        setWrongPair(null);
        setSelectedId(null);
      }, 700);
    }
  };

  const cardState = (item: LessonContent, side: 'phrase' | 'meaning') => {
    if (matchedIds.has(item.id)) return 'matched';
    if (wrongPair && wrongPair.includes(item.id)) return 'wrong';
    if (selectedId === `${side}:${item.id}`) return 'selected';
    return 'idle';
  };

  const cardClass = (state: string) => {
    switch (state) {
      case 'matched':
        return 'border-forest-400 bg-forest-50 text-forest-800 opacity-70 cursor-default';
      case 'wrong':
        return 'border-kanga-500 bg-kanga-50 text-kanga-800 animate-pulse';
      case 'selected':
        return 'border-forest-600 bg-forest-100 text-forest-900 shadow-sm scale-[1.02]';
      default:
        return 'border-gray-200 bg-white text-ink-900 hover:border-forest-400 hover:bg-forest-50/60 active:translate-y-0.5';
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-ink-500 flex items-center gap-2">
          <FontAwesomeIcon icon={faHandPointer} className="text-forest-600" />
          Tap a {getLanguageName(languageId)} phrase, then tap its English meaning.
        </p>
        <span className="text-sm font-bold text-forest-700 whitespace-nowrap ml-3">
          {matchedIds.size} / {items.length}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
        <div className="space-y-2 sm:space-y-3">
          {phraseItems.map((item) => {
            const state = cardState(item, 'phrase');
            return (
              <div key={item.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleSelect(item, 'phrase')}
                  disabled={state === 'matched'}
                  className={`w-full p-3 rounded-xl border-2 text-left text-base font-bold lang-font transition-all duration-150 ${cardClass(state)}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    {getWord(item)}
                    {state === 'matched' && (
                      <FontAwesomeIcon icon={faCheckCircle} className="text-forest-600 flex-shrink-0" />
                    )}
                  </span>
                </button>
                {state === 'selected' && languageId === 'kalenjin' && (
                  <PronunciationStudio variant="compact" variants={kalenjinWordVariants(getWord(item))} />
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-2 sm:space-y-3">
          {meaningItems.map((item) => {
            const state = cardState(item, 'meaning');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item, 'meaning')}
                disabled={state === 'matched'}
                className={`w-full p-3 rounded-xl border-2 text-left text-base font-bold transition-all duration-150 ${cardClass(state)}`}
              >
                <span className="flex items-center justify-between gap-2">
                  {item.english}
                  {state === 'matched' && (
                    <FontAwesomeIcon icon={faCheckCircle} className="text-forest-600 flex-shrink-0" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {allMatched && (
        <div className="mt-5 p-4 rounded-xl bg-forest-50 border border-forest-200 text-center">
          <p className="font-bold text-forest-800 flex items-center justify-center gap-2">
            <FontAwesomeIcon icon={faCheckCircle} />
            All matched — great job!
          </p>
        </div>
      )}
    </div>
  );
}

function getLanguageName(lang: string): string {
  const names: Record<string, string> = {
    kalenjin: 'Kalenjin', kikuyu: 'Kikuyu', luo: 'Luo',
    kamba: 'Kamba', luhya: 'Luhya', gusii: 'Gusii', somali: 'Somali',
  };
  return names[lang] || lang;
}
