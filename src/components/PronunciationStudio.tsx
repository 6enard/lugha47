import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faCircleXmark,
  faMicrophone,
  faPlay,
  faStop,
  faVolumeHigh,
} from '@fortawesome/free-solid-svg-icons';
import { useEffect, useRef, useState } from 'react';
import { pauseOtherAudioPlayers, probeAudio, trackAudioPlayer, untrackAudioPlayer } from '../lib/audio';
import { playSuccessChime } from '../lib/effects';
import type { WordVariant } from '../lib/audio';

interface PronunciationStudioProps {
  /** URL of the native-speaker audio file. Omit for record-only practice. */
  audioSrc?: string;
  /** Multiple synonym pronunciations for the same phrase; one Listen button per available file. */
  variants?: WordVariant[];
  variant?: 'full' | 'compact';
  /** Called when the learner self-scores after comparing their recording. */
  onPracticeResult?: (correct: boolean) => void;
}

export function PronunciationStudio({ audioSrc, variants, variant = 'full', onPracticeResult }: PronunciationStudioProps) {
  const compact = variant === 'compact';
  const multi = !!variants && variants.length > 1;
  const hasVariants = !!variants && variants.length > 0;

  const [nativeError, setNativeError] = useState(false);
  const [loadingIdx, setLoadingIdx] = useState<number | null>(null);
  const [availability, setAvailability] = useState<boolean[] | null>(null);
  const [activeVariant, setActiveVariant] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState<'native' | 'mine' | null>(null);
  const [selfCheckOpen, setSelfCheckOpen] = useState(false);
  const [selfFeedback, setSelfFeedback] = useState<'yes' | 'no' | null>(null);

  const nativeRef = useRef<HTMLAudioElement | null>(null);
  const mineRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordedUrlRef = useRef<string | null>(null);

  const sources: { label: string; src: string }[] = hasVariants
    ? variants!
    : audioSrc
      ? [{ label: 'Listen', src: audioSrc }]
      : [];

  const sourcesKey = sources.map((s) => s.src).join('|');

  useEffect(() => {
    setNativeError(false);
    setActiveVariant(0);
    setAvailability(null);
    setLoadingIdx(null);
    // Discard any recording from the previous phrase so it never appears on another line
    if (recorderRef.current && isRecording) {
      recorderRef.current.onstop = null;
      recorderRef.current.stop();
      recorderRef.current = null;
      setIsRecording(false);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
      recordedUrlRef.current = null;
    }
    setRecordedUrl(null);
    setRecordError(null);
    setPlaying(null);
    setSelfCheckOpen(false);
    setSelfFeedback(null);
    nativeRef.current?.pause();
    mineRef.current?.pause();
  }, [sourcesKey]);

  useEffect(() => {
    if (sources.length === 0) return;
    let cancelled = false;
    Promise.all(sources.map((s) => probeAudio(s.src))).then((res) => {
      if (!cancelled) setAvailability(res);
    });
    return () => {
      cancelled = true;
    };
  }, [sourcesKey]);

  useEffect(
    () => () => {
      nativeRef.current?.pause();
      mineRef.current?.pause();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
    },
    []
  );

  const playAudio = (src: string, which: 'native' | 'mine', onEnded?: () => void) => {
    const ref = which === 'native' ? nativeRef : mineRef;
    pauseOtherAudioPlayers();
    ref.current?.pause();
    const audio = new Audio(src);
    ref.current = audio;
    const stop = () => {
      audio.pause();
      audio.currentTime = 0;
      setPlaying(null);
      setLoadingIdx(null);
    };
    trackAudioPlayer(stop);
    const finish = () => {
      untrackAudioPlayer(stop);
      setPlaying(null);
      setLoadingIdx(null);
    };
    audio.onended = () => {
      finish();
      onEnded?.();
    };
    audio.onerror = () => {
      finish();
      if (which === 'native') setNativeError(true);
    };
    // The moment the clip actually starts sounding, the loading state clears;
    // until then the button shows the learner it is on its way.
    audio.onplaying = () => setLoadingIdx(null);
    if (which === 'native') setLoadingIdx(-1);
    setPlaying(which);
    audio.play().catch(() => {
      finish();
      if (which === 'native') setNativeError(true);
    });
  };

  const handleListen = (idx: number) => {
    const src = sources[idx]?.src;
    if (!src) return;
    setActiveVariant(idx);
    setLoadingIdx(idx);
    playAudio(src, 'native');
  };

  const handlePlayMine = () => {
    if (!recordedUrl) return;
    playAudio(recordedUrl, 'mine');
  };

  const handleCompare = () => {
    const src = sources[activeVariant]?.src;
    if (!src || !recordedUrl) return;
    playAudio(src, 'native', () =>
      playAudio(recordedUrl, 'mine', () => {
        if (onPracticeResult) setSelfCheckOpen(true);
      })
    );
  };

  const answerSelfCheck = (correct: boolean) => {
    setSelfCheckOpen(false);
    setSelfFeedback(correct ? 'yes' : 'no');
    if (correct) playSuccessChime();
    onPracticeResult?.(correct);
  };

  const startRecording = async () => {
    setRecordError(null);
    nativeRef.current?.pause();
    setPlaying(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
        const url = URL.createObjectURL(blob);
        recordedUrlRef.current = url;
        setRecordedUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        setIsRecording(false);
      };
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setSelfFeedback(null);
    } catch {
      setRecordError('Microphone access was blocked. Allow it in your browser to record yourself.');
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
  };

  const availableSources = sources.map((s, i) => ({
    ...s,
    available: availability ? availability[i] : false,
  }));

  const anyAvailable = availability?.some(Boolean) ?? false;
  const probing = sources.length > 0 && availability === null;

  const isLoadingVariant = (idx: number) =>
    loadingIdx !== null && (loadingIdx === -1 || loadingIdx === idx) && playing === 'native';

  const listenButtons = availableSources.map((s, idx) => (
    <button
      key={s.src}
      type="button"
      onClick={() => handleListen(idx)}
      disabled={false}
      title={isLoadingVariant(idx) ? `Loading "${s.label}"…` : `Listen to "${s.label}"`}
      className={`btn btn-secondary flex items-center gap-2 ${
        compact ? 'px-3 py-2 text-sm' : 'px-4 py-2.5'
      } ${playing === 'native' && activeVariant === idx ? 'ring-2 ring-forest-300' : ''}`}
    >
      <FontAwesomeIcon
        icon={faVolumeHigh}
        className={`text-base text-forest-600 ${isLoadingVariant(idx) ? 'animate-pulse' : ''}`}
      />
      {multi ? (
        <span className="text-xs">{isLoadingVariant(idx) ? 'Loading…' : s.label}</span>
      ) : (
        !compact && <span className="text-sm">{isLoadingVariant(idx) ? 'Loading…' : 'Listen'}</span>
      )}
    </button>
  ));

  const recordBtn = (
    <button
      type="button"
      onClick={isRecording ? stopRecording : startRecording}
      title={isRecording ? 'Stop recording' : 'Record your own voice'}
      className={`btn flex items-center gap-2 ${
        compact ? 'px-3 py-2 text-sm' : 'px-4 py-2.5'
      } ${
        isRecording
          ? 'bg-kanga-500 text-white border-kanga-700 hover:bg-kanga-600 animate-pulse'
          : 'btn-secondary'
      }`}
    >
      <FontAwesomeIcon
        icon={isRecording ? faStop : faMicrophone}
        className={`text-base ${isRecording ? 'text-white' : 'text-lake-600'}`}
      />
      {!compact && <span className="text-sm">{isRecording ? 'Stop' : 'Record'}</span>}
    </button>
  );

  const mineBtn = recordedUrl ? (
    <button
      type="button"
      onClick={handlePlayMine}
      title="Play your recording"
      className={`btn btn-secondary flex items-center gap-2 ${
        compact ? 'px-3 py-2 text-sm' : 'px-4 py-2.5'
      } ${playing === 'mine' ? 'ring-2 ring-lake-300' : ''}`}
    >
      <FontAwesomeIcon icon={faPlay} className="text-base text-lake-600" />
      {!compact && <span className="text-sm">Play mine</span>}
    </button>
  ) : null;

  const compareBtn =
    recordedUrl && anyAvailable ? (
      <button
        type="button"
        onClick={handleCompare}
        title="Play the original, then your recording"
        className={`btn btn-sun flex items-center gap-2 ${compact ? 'px-3 py-2 text-sm' : 'px-4 py-2.5'}`}
      >
        <FontAwesomeIcon icon={faVolumeHigh} className="text-base" />
        {!compact && <span className="text-sm">Compare</span>}
      </button>
    ) : null;

  const selfCheck = selfCheckOpen ? (
    <span className="flex items-center gap-2 text-xs">
      <span className="font-semibold text-ink-700">Did you match the original?</span>
      <button
        type="button"
        onClick={() => answerSelfCheck(true)}
        className="flex items-center gap-1 font-bold text-forest-700 bg-forest-50 border border-forest-200 rounded-full px-2.5 py-1 hover:bg-forest-100"
      >
        <FontAwesomeIcon icon={faCheckCircle} />
        Yes
      </button>
      <button
        type="button"
        onClick={() => answerSelfCheck(false)}
        className="flex items-center gap-1 font-bold text-kanga-700 bg-kanga-50 border border-kanga-200 rounded-full px-2.5 py-1 hover:bg-kanga-100"
      >
        <FontAwesomeIcon icon={faCircleXmark} />
        Not yet
      </button>
    </span>
  ) : selfFeedback === 'yes' ? (
    <span className="flex items-center gap-1 text-xs font-semibold text-forest-700">
      <FontAwesomeIcon icon={faCheckCircle} /> Nice — sounds like the original!
    </span>
  ) : selfFeedback === 'no' ? (
    <span className="flex items-center gap-1 text-xs font-semibold text-kanga-700">
      <FontAwesomeIcon icon={faCircleXmark} /> Keep practicing — try another take.
    </span>
  ) : null;

  const status = isRecording ? (
    <span className="text-xs font-semibold text-kanga-600">Recording… tap again to stop</span>
  ) : recordError ? (
    <span className="text-xs text-kanga-600">{recordError}</span>
  ) : selfCheck ? (
    <>{selfCheck}</>
  ) : loadingIdx !== null && playing === 'native' ? (
    <span className="text-xs text-ink-400">Loading audio…</span>
  ) : !anyAvailable && !probing && nativeError ? (
    <span className="text-xs text-ink-400">Audio not added yet</span>
  ) : recordedUrl ? (
    <span className="text-xs text-ink-400">Play yourself back, or compare with the original.</span>
  ) : compact ? null : (
    <span className="text-xs text-ink-400">Listen first, then record yourself and compare.</span>
  );

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {listenButtons}
        {recordBtn}
        {mineBtn}
        {compareBtn}
        {status}
      </div>
    );
  }

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center gap-3">
        {listenButtons}
        {recordBtn}
        {mineBtn}
        {compareBtn}
      </div>
      {status && <div className="mt-3">{status}</div>}
    </div>
  );
}
