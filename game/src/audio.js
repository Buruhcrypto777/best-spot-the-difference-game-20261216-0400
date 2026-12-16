// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
// Finds climb a pentatonic ladder with the combo; mistakes thud; wins fanfare.

const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function createSoundBank() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, { type = 'sine', dur = 0.22, gain = 0.16, delay = 0, slide = 0 } = {}) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    const t0 = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  return {
    unlock: ensure,
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    found(combo = 1) {
      const note = LADDER[Math.min(LADDER.length - 1, combo - 1)];
      tone(note, { type: 'triangle', dur: 0.28, gain: 0.2 });
      tone(note * 2, { type: 'sine', dur: 0.34, gain: 0.09, delay: 0.05 });
    },
    wrong() { tone(160, { type: 'sawtooth', dur: 0.2, gain: 0.08, slide: -70 }); },
    hint() { tone(987.77, { dur: 0.3, gain: 0.1 }); tone(1318.51, { dur: 0.4, gain: 0.08, delay: 0.12 }); },
    tick() { tone(1200, { dur: 0.05, gain: 0.05 }); },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
        tone(f, { type: 'triangle', dur: 0.42, gain: 0.18, delay: i * 0.13 }));
    },
    lose() { [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, { dur: 0.4, gain: 0.12, delay: i * 0.16 })); },
  };
}
