// Tiny WebAudio synth: plucked strings and paper-lantern chimes, no samples.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'triangle', dur = 0.22, gain = 0.12, delay = 0, slide = 0 } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

export const sfx = {
  select() { tone(880, { dur: 0.1, gain: 0.06 }); },
  play(chain = 1) {
    tone(PENTA[Math.min(chain, 5)], { dur: 0.3, gain: 0.14 });
    tone(PENTA[Math.min(chain, 5)] * 2, { dur: 0.18, gain: 0.05, delay: 0.03 });
  },
  strike() { tone(196, { type: 'sawtooth', dur: 0.16, gain: 0.1, slide: -90 }); tone(740, { dur: 0.1, gain: 0.06 }); },
  hurt() { tone(146.83, { type: 'square', dur: 0.2, gain: 0.07, slide: -50 }); },
  heal() { tone(659.25, { dur: 0.3, gain: 0.08 }); tone(987.77, { dur: 0.34, gain: 0.07, delay: 0.09 }); },
  turn() { tone(440, { dur: 0.16, gain: 0.08 }); tone(659.25, { dur: 0.2, gain: 0.08, delay: 0.1 }); },
  win() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, { dur: 0.42, gain: 0.12, delay: i * 0.13 })); },
  lose() { [392, 329.63, 261.63, 196].forEach((f, i) => tone(f, { type: 'sine', dur: 0.5, gain: 0.11, delay: i * 0.17 })); },
  draft() { tone(783.99, { dur: 0.25, gain: 0.1 }); tone(1174.66, { dur: 0.35, gain: 0.09, delay: 0.08 }); },
  fusion() { [523.25, 659.25, 880, 1318.5].forEach((f, i) => tone(f, { dur: 0.34, gain: 0.13, delay: i * 0.07 })); tone(2093, { dur: 0.4, gain: 0.06, delay: 0.3 }); },
};
