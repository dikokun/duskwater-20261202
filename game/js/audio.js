// audio.js — tiny synthesized sounds: no audio files, just a
// WebAudio oscillator and a noise buffer. The context is armed on
// the player's first pointer or key press, because a context started
// from the animation loop stays suspended in a real browser.
"use strict";

var DW = window.DW || (window.DW = {});

DW.audio = { ctx: null, muted: false };

// initAudio(): arm the context from a real user gesture.
DW.initAudio = function () {
  if (DW.audio.ctx) {
    if (DW.audio.ctx.state === "suspended") DW.audio.ctx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    DW.audio.ctx = new AC();
    window.__audioCtxState = DW.audio.ctx.state;
    DW.audio.ctx.onstatechange = () => { window.__audioCtxState = DW.audio.ctx.state; };
  } catch (e) {
    DW.audio.ctx = null;
  }
};

function tone(freqA, freqB, dur, type, gain) {
  const ac = DW.audio.ctx;
  if (!ac || DW.audio.muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqA, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function noiseBurst(dur, gain) {
  const ac = DW.audio.ctx;
  if (!ac || DW.audio.muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1800;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

// sfx(name): the game's small vocabulary of sounds.
DW.sfx = function (name) {
  if (!DW.audio.ctx || DW.audio.muted) return;
  if (name === "plant") tone(320, 520, 0.09, "triangle", 0.12);
  else if (name === "water") noiseBurst(0.28, 0.16);
  else if (name === "till") noiseBurst(0.12, 0.1);
  else if (name === "harvest") { tone(660, 660, 0.08, "sine", 0.12); setTimeout(() => tone(880, 880, 0.12, "sine", 0.12), 70); }
  else if (name === "gold") { tone(880, 880, 0.09, "sine", 0.13); setTimeout(() => tone(1174, 1174, 0.14, "sine", 0.13), 80); }
  else if (name === "coin") tone(1320, 1560, 0.07, "square", 0.05);
  else if (name === "error") tone(160, 110, 0.16, "sawtooth", 0.07);
  else if (name === "night") tone(520, 190, 0.7, "sine", 0.08);
  else if (name === "pop") tone(480, 700, 0.06, "triangle", 0.1);
};
