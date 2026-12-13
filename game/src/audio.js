// Lantern Trench — tiny WebAudio synth: sonar pings, harpoon thunks, card
// flicks. No audio files, everything is oscillators and filtered noise.
'use strict';

const Sfx = (() => {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const osc = ac.createOscillator(); const gain = ac.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(); osc.stop(ac.currentTime + dur);
  }
  function noise(dur, vol, lowpass) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buf;
    const filter = ac.createBiquadFilter(); filter.type = 'lowpass';
    filter.frequency.value = lowpass || 900;
    const gain = ac.createGain(); gain.gain.value = vol || 0.15;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  }
  return {
    toggle() { muted = !muted; return muted; },
    get muted() { return muted; },
    click() { tone(660, 0.07, 'triangle', 0.08); },
    draw() { noise(0.09, 0.05, 2400); },
    play() { tone(420, 0.12, 'triangle', 0.1, 720); noise(0.08, 0.06, 1800); },
    hit() { noise(0.16, 0.22, 700); tone(140, 0.18, 'sawtooth', 0.1, 70); },
    hurt() { tone(220, 0.22, 'sawtooth', 0.12, 110); noise(0.14, 0.14, 600); },
    block() { tone(520, 0.14, 'square', 0.06, 380); },
    coin() { tone(990, 0.09, 'sine', 0.1); setTimeout(() => tone(1320, 0.14, 'sine', 0.1), 70); },
    heal() { tone(523, 0.18, 'sine', 0.09); setTimeout(() => tone(784, 0.24, 'sine', 0.09), 110); },
    death() { tone(300, 0.5, 'sawtooth', 0.12, 60); noise(0.4, 0.12, 500); },
    win() { [523, 659, 784, 1046].forEach((f, i) =>
      setTimeout(() => tone(f, 0.32, 'triangle', 0.12), i * 130)); },
    sonar() { tone(1180, 0.5, 'sine', 0.07, 1170); },
  };
})();
