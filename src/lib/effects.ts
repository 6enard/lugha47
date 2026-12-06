// Cheerful UI sound effects synthesized with the Web Audio API, so no audio
// files are needed. Browsers require a user interaction before sounds can play;
// every call site is a tap, so this is satisfied naturally.

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  c: AudioContext,
  freq: number,
  start: number,
  duration: number,
  peak = 0.15
): void {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, c.currentTime + start);
  gain.gain.linearRampToValueAtTime(peak, c.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + start + duration);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + duration + 0.05);
}

/** Bright two-note chime for a correct answer or matched line. */
export function playSuccessChime(): void {
  const c = audioContext();
  if (!c) return;
  tone(c, 660, 0, 0.18);
  tone(c, 880, 0.12, 0.3);
}

/** Rising fanfare for a perfect three-star finish. */
export function playFanfare(): void {
  const c = audioContext();
  if (!c) return;
  tone(c, 523, 0, 0.2);
  tone(c, 659, 0.15, 0.2);
  tone(c, 784, 0.3, 0.25);
  tone(c, 1047, 0.5, 0.5, 0.18);
}
