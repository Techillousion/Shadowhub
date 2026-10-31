import { useEffect, useRef, useState } from 'react';

// Generative drift-phonk engine. Every track number (1–1000) is a seed that
// sets tempo, key, cowbell melody, 808 pattern and drum groove — so there are
// 1,000 distinct tracks with zero audio files and no copyright issues.
export const TRACK_COUNT = 1000;
const ADJ = ['Midnight', 'Neon', 'Drift', 'Shadow', 'Crimson', 'Phantom', 'Toxic', 'Ghost', 'Murder', 'Velvet', 'Chrome', 'Void', 'Hyper', 'Lunar', 'Savage', 'Frozen', 'Blade', 'Venom', 'Static', 'Cursed'];
const NOUN = ['Cowbell', 'Tokyo', 'Highway', 'Rush', 'Pulse', 'Engine', 'Mirage', 'Storm', 'Throttle', 'Echo', 'Reaper', 'Sector', 'Signal', 'Overdrive', 'Skid', 'Nightcall', 'Vortex', 'Rider', 'Fang', 'Protocol'];

function rng(seed) {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 16807) % 2147483647; return (s % 10000) / 10000; };
}
export function trackInfo(n) {
  const r = rng(n + 7);
  const name = `${ADJ[Math.floor(r() * ADJ.length)]} ${NOUN[Math.floor(r() * NOUN.length)]}`;
  const bpm = 128 + Math.floor(r() * 30);
  return { n, name: `${name} ${['', 'II', 'III', 'Remix', 'Slowed', 'Funk'][n % 6]}`.trim(), bpm };
}

function buildPattern(n) {
  const r = rng(n * 31 + 3);
  const scale = [0, 1, 3, 5, 7, 8, 10];
  const key = 38 + Math.floor(r() * 10); // midi root
  const bell = Array.from({ length: 16 }, () => (r() < 0.55 ? scale[Math.floor(r() * 7)] + (r() < 0.3 ? 12 : 0) : null));
  const bass = Array.from({ length: 16 }, (_, i) => (i % 4 === 0 || r() < 0.18 ? scale[Math.floor(r() * 4)] : null));
  const hat = Array.from({ length: 16 }, (_, i) => i % 2 === 0 || r() < 0.4);
  const kick = Array.from({ length: 16 }, (_, i) => i === 0 || i === 10 || (r() < 0.15 && i % 2 === 0));
  return { key, bell, bass, hat, kick };
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function useMusic() {
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState(() => Number(localStorage.getItem('sh_track')) || 1);
  const [volume, setVolumeState] = useState(() => Number(localStorage.getItem('sh_vol') ?? 0.5));
  const [repeat, setRepeat] = useState(false);
  const ref = useRef(null);
  const trackRef = useRef(track);
  trackRef.current = track;

  const stop = () => {
    const c = ref.current;
    if (c) { clearInterval(c.timer); try { c.audio.close(); } catch { /* noop */ } ref.current = null; }
    setPlaying(false);
  };

  const start = (n) => {
    stop();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const audio = new AC();
    const master = audio.createGain();
    master.gain.value = volume * 0.35;
    const comp = audio.createDynamicsCompressor();
    master.connect(comp); comp.connect(audio.destination);
    const { bpm } = trackInfo(n);
    const p = buildPattern(n);
    const stepDur = 60 / bpm / 4;
    let step = 0, bars = 0, next = audio.currentTime + 0.05;

    const env = (node, t, peak, dec) => { node.gain.setValueAtTime(peak, t); node.gain.exponentialRampToValueAtTime(0.001, t + dec); };
    const play = (t, i) => {
      if (p.kick[i]) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); env(g, t, 1, 0.3); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3); }
      if (i === 4 || i === 12) { const b = audio.createBufferSource(), buf = audio.createBuffer(1, 4410, 44100), d = buf.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; b.buffer = buf; const g = audio.createGain(), f = audio.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200; env(g, t, 0.6, 0.12); b.connect(f); f.connect(g); g.connect(master); b.start(t); }
      if (p.hat[i]) { const b = audio.createBufferSource(), buf = audio.createBuffer(1, 1500, 44100), d = buf.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; b.buffer = buf; const g = audio.createGain(), f = audio.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; env(g, t, 0.18, 0.04); b.connect(f); f.connect(g); g.connect(master); b.start(t); }
      if (p.bass[i] != null) { const o = audio.createOscillator(), g = audio.createGain(), sh = audio.createWaveShaper(); const curve = new Float32Array(256); for (let k = 0; k < 256; k++) { const x = k / 128 - 1; curve[k] = Math.tanh(x * 3); } sh.curve = curve; o.type = 'sine'; o.frequency.setValueAtTime(mtof(p.key - 12 + p.bass[i]) * 1.5, t); o.frequency.exponentialRampToValueAtTime(mtof(p.key - 12 + p.bass[i]), t + 0.05); env(g, t, 0.9, stepDur * 3.5); o.connect(sh); sh.connect(g); g.connect(master); o.start(t); o.stop(t + stepDur * 4); }
      if (p.bell[i] != null && bars % 4 !== 3) { const f0 = mtof(p.key + 24 + p.bell[i]); [1, 1.48].forEach((m) => { const o = audio.createOscillator(), g = audio.createGain(), bp = audio.createBiquadFilter(); o.type = 'square'; o.frequency.value = f0 * m; bp.type = 'bandpass'; bp.frequency.value = f0 * m; env(g, t, 0.12, 0.22); o.connect(bp); bp.connect(g); g.connect(master); o.start(t); o.stop(t + 0.25); }); }
    };

    const timer = setInterval(() => {
      while (next < audio.currentTime + 0.12) {
        play(next, step);
        next += stepDur; step = (step + 1) % 16;
        if (step === 0 && ++bars >= 48) { // ~1.5 min per track
          bars = 0;
          if (!ref.current?.repeat) { const nt = (trackRef.current % TRACK_COUNT) + 1; setTimeout(() => go(nt), 0); return; }
        }
      }
    }, 25);
    ref.current = { audio, master, timer, repeat };
    setPlaying(true);
  };

  const go = (n) => { setTrack(n); localStorage.setItem('sh_track', String(n)); start(n); };
  const toggle = () => (ref.current ? stop() : start(trackRef.current));
  const next = () => go((track % TRACK_COUNT) + 1);
  const prev = () => go(track <= 1 ? TRACK_COUNT : track - 1);
  const shuffle = () => go(1 + Math.floor(Math.random() * TRACK_COUNT));
  const setVolume = (v) => { setVolumeState(v); localStorage.setItem('sh_vol', String(v)); if (ref.current) ref.current.master.gain.value = v * 0.35; };
  const toggleRepeat = () => { setRepeat((r) => { if (ref.current) ref.current.repeat = !r; return !r; }); };

  useEffect(() => () => stop(), []);
  return { playing, toggle, track, info: trackInfo(track), next, prev, shuffle, go, volume, setVolume, repeat, toggleRepeat };
}
