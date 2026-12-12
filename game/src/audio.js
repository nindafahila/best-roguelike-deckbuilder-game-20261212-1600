// audio.js — tiny WebAudio synth: card snaps, hits, blocks, bells.
// No audio files; every sound is an oscillator/noise envelope made here.
// Starts muted until the first user gesture (browser autoplay rules).

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  card: () => { noise(0.08, 0.06); tone(660, 0.08, 'triangle', 0.05, 880); },
  hit: () => { noise(0.14, 0.16); tone(160, 0.16, 'square', 0.08, 70); },
  heavyHit: () => { noise(0.25, 0.22); tone(110, 0.3, 'square', 0.12, 45); },
  block: () => { tone(320, 0.12, 'triangle', 0.1, 240); noise(0.06, 0.05); },
  hurt: () => { tone(220, 0.22, 'sawtooth', 0.09, 130); },
  bell: () => { tone(880, 0.7, 'sine', 0.1); tone(1320, 0.5, 'sine', 0.05, null, 0.02); },
  coin: () => { tone(1180, 0.09, 'square', 0.05); tone(1560, 0.14, 'square', 0.05, null, 0.08); },
  power: () => { tone(392, 0.3, 'triangle', 0.1, 784); },
  heal: () => { tone(523, 0.25, 'sine', 0.09, 784); },
  death: () => { tone(330, 0.5, 'triangle', 0.12, 82); noise(0.3, 0.08, 0.05); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.16)),
  click: () => tone(740, 0.05, 'triangle', 0.05),
};
