import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMicrophone,
  faPlay,
  faStop,
  faVolumeHigh,
} from '@fortawesome/free-solid-svg-icons';
import { useEffect, useRef, useState } from 'react';

interface PronunciationStudioProps {
  /** URL of the native-speaker audio file. Omit for record-only practice. */
  audioSrc?: string;
  variant?: 'full' | 'compact';
}

export function PronunciationStudio({ audioSrc, variant = 'full' }: PronunciationStudioProps) {
  const compact = variant === 'compact';

  const [nativeError, setNativeError] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState<'native' | 'mine' | null>(null);

  const nativeRef = useRef<HTMLAudioElement | null>(null);
  const mineRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordedUrlRef = useRef<string | null>(null);

  useEffect(() => {
    setNativeError(false);
  }, [audioSrc]);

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
    ref.current?.pause();
    const audio = new Audio(src);
    ref.current = audio;
    audio.onended = () => {
      setPlaying(null);
      onEnded?.();
    };
    audio.onerror = () => {
      if (which === 'native') setNativeError(true);
      setPlaying(null);
    };
    setPlaying(which);
    audio.play().catch(() => {
      if (which === 'native') setNativeError(true);
      setPlaying(null);
    });
  };

  const handleListen = () => {
    if (!audioSrc) return;
    playAudio(audioSrc, 'native');
  };

  const handlePlayMine = () => {
    if (!recordedUrl) return;
    playAudio(recordedUrl, 'mine');
  };

  const handleCompare = () => {
    if (!audioSrc || !recordedUrl) return;
    playAudio(audioSrc, 'native', () => playAudio(recordedUrl, 'mine'));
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
    } catch {
      setRecordError('Microphone access was blocked. Allow it in your browser to record yourself.');
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
  };

  const listenBtn = (
    <button
      type="button"
      onClick={handleListen}
      disabled={!audioSrc || nativeError}
      title={nativeError ? 'Audio file not added yet' : 'Listen to the correct pronunciation'}
      className={`btn btn-secondary flex items-center gap-2 ${
        compact ? 'px-3 py-2 text-sm' : 'px-4 py-2.5'
      } ${playing === 'native' ? 'ring-2 ring-forest-300' : ''}`}
    >
      <FontAwesomeIcon
        icon={faVolumeHigh}
        className={`text-base ${compact ? 'text-forest-600' : 'text-forest-600'}`}
      />
      {!compact && <span className="text-sm">Listen</span>}
    </button>
  );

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
    recordedUrl && audioSrc && !nativeError ? (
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

  const status = isRecording ? (
    <span className="text-xs font-semibold text-kanga-600">Recording… tap again to stop</span>
  ) : recordError ? (
    <span className="text-xs text-kanga-600">{recordError}</span>
  ) : nativeError && audioSrc ? (
    <span className="text-xs text-ink-400">Audio not added yet</span>
  ) : recordedUrl ? (
    <span className="text-xs text-ink-400">Play yourself back, or compare with the original.</span>
  ) : compact ? null : (
    <span className="text-xs text-ink-400">Listen first, then record yourself and compare.</span>
  );

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {listenBtn}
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
        {listenBtn}
        {recordBtn}
        {mineBtn}
        {compareBtn}
      </div>
      {status && <div className="mt-3">{status}</div>}
    </div>
  );
}
