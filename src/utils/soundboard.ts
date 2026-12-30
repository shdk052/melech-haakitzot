import type { CrowdCue } from './stageExtras';

let boardCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!boardCtx) {
    boardCtx = new Ctx();
  }
  if (boardCtx.state === 'suspended') {
    boardCtx.resume().catch(() => {});
  }
  return boardCtx;
}

function playNoiseBurst(
  ctx: AudioContext,
  startOffset: number,
  duration: number,
  filterFreq: number,
  volume: number,
  filterType: BiquadFilterType = 'bandpass'
) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterFreq > 0 ? filterType : 'allpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 1.2;

  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(start);
  source.stop(start + duration + 0.02);
}

function playOsc(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  startOffset: number,
  duration: number,
  type: OscillatorType,
  volume: number
) {
  const start = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + duration);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playCrowdCueSound(cueId: CrowdCue['id'], enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  switch (cueId) {
    case 'RIMSHOT':
      // Classic ba-dum-tss!
      playOsc(ctx, 180, 95, 0, 0.14, 'triangle', 0.16);
      playOsc(ctx, 210, 120, 0.15, 0.13, 'triangle', 0.13);
      playNoiseBurst(ctx, 0.15, 0.09, 1800, 0.08, 'highpass');
      playNoiseBurst(ctx, 0.31, 0.55, 5200, 0.09, 'highpass');
      break;
    case 'CHEER':
      // Synthesized club applause wave
      playNoiseBurst(ctx, 0, 0.75, 1300, 0.08, 'bandpass');
      playNoiseBurst(ctx, 0.08, 0.65, 2200, 0.06, 'bandpass');
      playNoiseBurst(ctx, 0.16, 0.5, 900, 0.05, 'bandpass');
      break;
    case 'OOH':
      // Dramatic stand-up "oooooh" burn drop
      playOsc(ctx, 420, 250, 0, 0.52, 'sine', 0.09);
      playOsc(ctx, 528, 315, 0.02, 0.5, 'triangle', 0.05);
      break;
    case 'AIRHORN':
      // Quick triple club sting
      playOsc(ctx, 466, 466, 0, 0.11, 'sawtooth', 0.055);
      playOsc(ctx, 587, 587, 0, 0.11, 'sawtooth', 0.04);
      playOsc(ctx, 466, 466, 0.13, 0.11, 'sawtooth', 0.055);
      playOsc(ctx, 587, 587, 0.13, 0.11, 'sawtooth', 0.04);
      playOsc(ctx, 466, 452, 0.26, 0.28, 'sawtooth', 0.06);
      playOsc(ctx, 587, 570, 0.26, 0.28, 'sawtooth', 0.045);
      break;
  }
}
