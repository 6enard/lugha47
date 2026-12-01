import { useEffect, useState } from 'react';

const GAP_SECONDS = 0.5;

const cache = new Map<string, string>();

function encodeWav(channels: Float32Array[], sampleRate: number): Blob {
  const numChannels = channels.length;
  const numFrames = channels[0].length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

async function mergeAudioClips(urls: string[]): Promise<string> {
  const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  try {
    const buffers: AudioBuffer[] = [];
    for (const url of urls) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to load ${url}`);
      const data = await res.arrayBuffer();
      buffers.push(await ctx.decodeAudioData(data));
    }
    if (buffers.length === 0) throw new Error('No audio to merge');

    const sampleRate = buffers[0].sampleRate;
    const gapFrames = Math.round(GAP_SECONDS * sampleRate);
    const totalFrames =
      buffers.reduce((sum, b) => sum + b.length, 0) + gapFrames * (buffers.length - 1);
    const numChannels = Math.max(...buffers.map((b) => b.numberOfChannels));

    const merged: Float32Array[] = Array.from(
      { length: numChannels },
      () => new Float32Array(totalFrames)
    );
    let cursor = 0;
    buffers.forEach((buf, i) => {
      for (let ch = 0; ch < numChannels; ch++) {
        const src = buf.getChannelData(Math.min(ch, buf.numberOfChannels - 1));
        merged[ch].set(src, cursor);
      }
      cursor += buf.length;
      if (i < buffers.length - 1) cursor += gapFrames;
    });

    const blob = encodeWav(merged, sampleRate);
    return URL.createObjectURL(blob);
  } finally {
    ctx.close();
  }
}

export type MergedAudioState = {
  /** Blob URL of the merged clip, ready only after all parts loaded. */
  src: string | null;
  loading: boolean;
};

/** Merges several audio files into one clip in the browser. Missing or broken parts make it unavailable. */
export function useMergedAudio(urls: string[]): MergedAudioState {
  const key = urls.join('|');
  const [state, setState] = useState<MergedAudioState>(() => ({
    src: cache.get(key) ?? null,
    loading: !cache.has(key) && urls.length > 0,
  }));

  useEffect(() => {
    if (urls.length === 0) {
      setState({ src: null, loading: false });
      return;
    }
    const cached = cache.get(key);
    if (cached) {
      setState({ src: cached, loading: false });
      return;
    }
    let cancelled = false;
    setState({ src: null, loading: true });
    mergeAudioClips(urls)
      .then((src) => {
        cache.set(key, src);
        if (!cancelled) setState({ src, loading: false });
      })
      .catch(() => {
        if (!cancelled) setState({ src: null, loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return state;
}
