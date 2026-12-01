import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faArrowRight,
  faBullseye,
  faFont,
  faStop,
  faVolumeHigh,
} from '@fortawesome/free-solid-svg-icons';
import { ScreenHeader } from './ui';
import type { LessonContent } from '../services/dataService';
import { kikuyuVowelRowAudio, kikuyuSyllableSetAudio, kikuyuAlphabetAudio, probeAudio } from '../lib/audio';

interface AlphabetViewProps {
  title: string;
  description: string;
  content: LessonContent[];
  onBack: () => void;
  onStartQuiz: () => void;
}

interface Step {
  id: string;
  label: string;
  kind: 'letter' | 'vowel' | 'syllable';
  items: LessonContent[];
}

const stepStyles: Record<string, { badge: string; tile: string; accent: string }> = {
  letter: {
    badge: 'bg-forest-100 text-forest-800',
    tile: 'bg-white border-forest-200 hover:border-forest-500',
    accent: 'text-forest-600',
  },
  vowel: {
    badge: 'bg-lake-100 text-lake-800',
    tile: 'bg-white border-lake-200 hover:border-lake-500',
    accent: 'text-lake-600',
  },
  syllable: {
    badge: 'bg-sun-100 text-sun-800',
    tile: 'bg-white border-sun-200 hover:border-sun-500',
    accent: 'text-sun-700',
  },
};

// Audio for a step is one group recording, not per tile: the full alphabet
// read-through for letters, the vowel row as a single file, and one recording
// per consonant's syllable set — ng' and ng are distinct recordings.
function stepAudio(step: Step): string | null {
  if (step.kind === 'letter') return kikuyuAlphabetAudio();
  if (step.kind === 'vowel') return kikuyuVowelRowAudio();
  if (step.kind === 'syllable') {
    const consonant = step.id.replace(/^syllables-/, '');
    return kikuyuSyllableSetAudio(consonant);
  }
  return null;
}

function buildSteps(content: LessonContent[]): Step[] {
  const steps: Step[] = [];
  const letters = content.filter((c) => c.kind === 'letter');
  const vowels = content.filter((c) => c.kind === 'vowel');
  const syllables = content.filter((c) => c.kind === 'syllable');

  if (letters.length > 0) {
    steps.push({ id: 'letters', label: 'Letters', kind: 'letter', items: letters });
  }
  if (vowels.length > 0) {
    steps.push({ id: 'vowels', label: 'Vowels', kind: 'vowel', items: vowels });
  }

  // Consonant is the syllable minus its trailing vowel, including î/û
  // (e.g. "cû" -> "c", "ng'û" -> "ng'")
  const getConsonant = (s: LessonContent) => s.kikuyu.replace(/[aeiouîû]$/, '');

  const seenConsonants: string[] = [];
  for (const item of syllables) {
    const consonant = getConsonant(item);
    if (!seenConsonants.includes(consonant)) {
      seenConsonants.push(consonant);
    }
  }
  for (const consonant of seenConsonants) {
    const group = syllables.filter((s) => getConsonant(s) === consonant);
    if (group.length > 0) {
      const label = consonant.endsWith("'") ? `${consonant}a` : consonant;
      steps.push({
        id: `syllables-${consonant}`,
        label: `${label} syllables`,
        kind: 'syllable',
        items: group,
      });
    }
  }

  return steps;
}

export function AlphabetView({ title, description, content, onBack, onStartQuiz }: AlphabetViewProps) {
  const steps = buildSteps(content);
  const [stepIndex, setStepIndex] = useState(0);
  const isLastStep = stepIndex === steps.length - 1;
  const currentStep = steps[stepIndex];
  const styles = stepStyles[currentStep.kind];
  const audioSrc = stepAudio(currentStep);

  // Probe the group audio for the current step so the button can show
  // "not added yet" when the file is missing (e.g. the full alphabet).
  const [audioAvailable, setAudioAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    setAudioAvailable(null);
    if (!audioSrc) return;
    let cancelled = false;
    probeAudio(audioSrc).then((ok) => {
      if (!cancelled) setAudioAvailable(ok);
    });
    return () => {
      cancelled = true;
    };
  }, [audioSrc]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  // Stop playback when moving to another step
  useEffect(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlaying(false);
  }, [audioSrc]);

  const stopAudio = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlaying(false);
  };

  const handlePlay = () => {
    if (!audioSrc) return;
    audioRef.current?.pause();
    const audio = new Audio(audioSrc);
    audioRef.current = audio;
    audio.onended = () => setPlaying(false);
    audio.onerror = () => setPlaying(false);
    setPlaying(true);
    audio.play().catch(() => setPlaying(false));
  };

  const renderTiles = (items: LessonContent[]) => (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
      {items.map((item) => (
        <div
          key={item.id}
          className={`rounded-xl border-2 ${styles.tile} transition-all duration-200 hover:scale-105 hover:shadow-md aspect-square flex items-center justify-center`}
        >
          <span className="lang-font text-2xl md:text-3xl font-bold">{item.kikuyu}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="screen-enter max-w-3xl mx-auto">
      <ScreenHeader
        title={title}
        subtitle={description}
        onBack={onBack}
        backLabel="Back to Lessons"
        icon={<FontAwesomeIcon icon={faFont} className="text-2xl text-forest-600" />}
      />

      {/* Progress dots */}
      <div className="flex items-center justify-center gap-1.5 mb-6 flex-wrap">
        <span className="text-sm font-semibold text-ink-400 mr-3">
          Step {stepIndex + 1} / {steps.length}
        </span>
        {steps.map((step, idx) => (
          <div
            key={step.id}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              idx === stepIndex ? 'w-8 bg-forest-500' : idx < stepIndex ? 'w-2.5 bg-forest-400' : 'w-2.5 bg-gray-200'
            }`}
          />
        ))}
      </div>

      {/* Step label */}
      <div className="flex items-center gap-3 mb-5">
        <h3 className="text-xl font-bold text-ink-900 capitalize">{currentStep.label}</h3>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${styles.badge}`}>
          {currentStep.items.length} {currentStep.kind === 'syllable' ? 'syllables' : currentStep.kind === 'vowel' ? 'vowels' : 'letters'}
        </span>
      </div>

      <p className="text-sm text-ink-500 mb-4 leading-relaxed">
        {currentStep.kind === 'letter' && 'These are the consonants and letters of the Kikuyu alphabet.'}
        {currentStep.kind === 'vowel' && 'Kikuyu has seven vowels, including two special vowel sounds (î and û). Play the recording to hear the full vowel row read aloud.'}
        {currentStep.kind === 'syllable' && 'Each consonant combines with all seven vowels to form a full syllable set. Play the recording to hear the whole set read aloud.'}
      </p>

      {/* Group audio player — one recording per step, not per tile */}
      {audioSrc && (
        <div className="card p-4 mb-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={playing ? stopAudio : handlePlay}
            disabled={audioAvailable === false}
            title={
              audioAvailable === null
                ? 'Checking for audio…'
                : audioAvailable
                  ? `Listen to the ${currentStep.label} recording`
                  : 'Audio file not added yet'
            }
            className="btn btn-secondary px-4 py-2.5 flex items-center gap-2"
          >
            <FontAwesomeIcon
              icon={playing ? faStop : faVolumeHigh}
              className={`text-base ${playing ? 'text-kanga-600' : 'text-forest-600'}`}
            />
            <span className="text-sm">{playing ? 'Stop' : 'Listen'}</span>
          </button>
          {audioAvailable === false && (
            <span className="text-xs text-ink-400">Audio not added yet</span>
          )}
        </div>
      )}

      {/* Tiles */}
      {renderTiles(currentStep.items)}

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between gap-4">
        <button
          onClick={() => stepIndex > 0 && setStepIndex(stepIndex - 1)}
          disabled={stepIndex === 0}
          className="btn btn-secondary px-5 py-3 flex items-center gap-2"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="text-base" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {isLastStep ? (
          <button
            onClick={onStartQuiz}
            className="btn btn-primary px-6 py-3 flex items-center gap-2"
          >
            <FontAwesomeIcon icon={faBullseye} className="text-base" />
            Start Quiz
          </button>
        ) : (
          <button
            onClick={() => setStepIndex(stepIndex + 1)}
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
                Test what you've learned about the Kikuyu letters, vowels, and syllables.
              </p>
              <button
                onClick={onStartQuiz}
                className="btn btn-primary px-6 py-3 flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faBullseye} className="text-base" />
                Start Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
