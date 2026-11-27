// audio.js — synthesized WebAudio sounds for Turkey Run.
// One job: every sound effect and jingle, made from oscillators. No audio files.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const t0 = c.currentTime + when;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch { /* headless or blocked audio must never break the game */ }
  }

  function noiseBurst(dur, vol, when = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const t0 = c.currentTime + when;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource();
      const gain = c.createGain();
      gain.gain.value = vol || 0.1;
      src.buffer = buf;
      src.connect(gain).connect(c.destination);
      src.start(t0);
    } catch { /* ignore */ }
  }

  return {
    unlock() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    // Classic turkey gobble: three quick descending clucks.
    gobble() {
      tone(520, 0.09, 'square', 0.12, 0, 380);
      tone(480, 0.09, 'square', 0.12, 0.11, 340);
      tone(430, 0.14, 'square', 0.13, 0.22, 260);
    },
    step() { noiseBurst(0.05, 0.05); },
    jump() { tone(300, 0.16, 'sine', 0.12, 0, 620); },
    dash() { noiseBurst(0.14, 0.12); tone(700, 0.12, 'sawtooth', 0.06, 0, 240); },
    pickup() { tone(880, 0.09, 'sine', 0.14); tone(1318, 0.14, 'sine', 0.14, 0.08); },
    feather() {
      tone(1046, 0.1, 'triangle', 0.16);
      tone(1318, 0.1, 'triangle', 0.16, 0.09);
      tone(1568, 0.2, 'triangle', 0.16, 0.18);
    },
    hurt() { tone(220, 0.22, 'sawtooth', 0.18, 0, 90); noiseBurst(0.15, 0.1); },
    // Alarm when the farmer spots the turkey.
    alarm() {
      tone(660, 0.12, 'square', 0.12);
      tone(880, 0.12, 'square', 0.12, 0.13);
      tone(660, 0.12, 'square', 0.12, 0.26);
    },
    hide() { tone(500, 0.2, 'sine', 0.08, 0, 300); },
    // Sad little jingle when caught.
    caughtJingle() {
      const notes = [392, 370, 349, 311];
      notes.forEach((n, i) => tone(n, 0.28, 'triangle', 0.16, i * 0.26));
      tone(233, 0.6, 'triangle', 0.14, 1.1);
    },
    // Bright fanfare when the turkey escapes to the forest.
    escapeFanfare() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.16, i * 0.14));
      tone(1318, 0.5, 'triangle', 0.18, 0.6);
      tone(1568, 0.5, 'sine', 0.12, 0.6);
    },
  };
}
