let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  delay = 0,
  endFrequency?: number
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (endFrequency) {
    osc.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSendSound(enabled: boolean) {
  if (!enabled) return;
  playTone(330, 0.09, 'triangle', 0.07, 0, 520);
}

export function playRoastSound(enabled: boolean, burnScore: number) {
  if (!enabled) return;
  if (burnScore >= 85) {
    // Classic rimshot-inspired high-energy sting
    playTone(196, 0.1, 'sawtooth', 0.05, 0, 120);
    playTone(392, 0.12, 'triangle', 0.07, 0.09, 523);
    playTone(587, 0.22, 'triangle', 0.08, 0.18, 784);
  } else {
    playTone(440, 0.12, 'triangle', 0.06, 0, 330);
    playTone(523, 0.16, 'sine', 0.06, 0.1, 659);
  }
}

export function playSaveSound(enabled: boolean) {
  if (!enabled) return;
  playTone(587, 0.09, 'sine', 0.06, 0);
  playTone(880, 0.16, 'sine', 0.06, 0.08);
}

export function playDeleteSound(enabled: boolean) {
  if (!enabled) return;
  playTone(280, 0.12, 'triangle', 0.05, 0, 160);
}

export function playClickSound(enabled: boolean) {
  if (!enabled) return;
  playTone(500, 0.04, 'sine', 0.035, 0, 420);
}
