import { useEffect, useRef, useState } from 'react';

// Generative ambient music — no external audio files. Builds a slow,
// evolving pad with the Web Audio API so there's nothing to download.
export function useMusic() {
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);

  const stop = () => {
    const ctx = ref.current;
    if (ctx) {
      try { ctx.timers.forEach((t) => clearInterval(t)); } catch { /* noop */ }
      try { ctx.master.gain.setTargetAtTime(0, ctx.audio.currentTime, 0.4); } catch { /* noop */ }
      setTimeout(() => { try { ctx.audio.close(); } catch { /* noop */ } }, 800);
      ref.current = null;
    }
    setPlaying(false);
  };

  const start = () => {
    if (ref.current) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const audio = new Audio();
    const master = audio.createGain();
    master.gain.value = 0;
    master.connect(audio.destination);
    master.gain.setTargetAtTime(0.12, audio.currentTime, 1.2);

    const scale = [0, 3, 5, 7, 10, 12, 15]; // minor pentatonic-ish, atmospheric
    const base = 220;
    const timers = [];

    const voice = () => {
      const t = audio.currentTime;
      const semi = scale[Math.floor(Math.random() * scale.length)] - (Math.random() < 0.3 ? 12 : 0);
      const freq = base * Math.pow(2, semi / 12);
      const osc = audio.createOscillator();
      const g = audio.createGain();
      const filt = audio.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 900 + Math.random() * 1200;
      osc.type = Math.random() < 0.5 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (Math.random() - 0.5) * 8;
      g.gain.value = 0;
      g.gain.setTargetAtTime(0.5, t, 1.6);
      g.gain.setTargetAtTime(0, t + 3.2, 2.4);
      osc.connect(filt); filt.connect(g); g.connect(master);
      osc.start(t); osc.stop(t + 8);
    };

    voice();
    timers.push(setInterval(voice, 2600));
    ref.current = { audio, master, timers };
    setPlaying(true);
  };

  const toggle = () => (ref.current ? stop() : start());

  useEffect(() => () => stop(), []);

  return { playing, toggle };
}
