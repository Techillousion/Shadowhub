/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from 'react';
import { listSongs, ListSongsOutputType } from 'zitejs/api';

// Generative drift-phonk engine: every track number (1–1000) is a seed for
// tempo, key, cowbell melody, 808 pattern and groove. Plus user-added songs
// (MP3 links/uploads and YouTube links).
export const TRACK_COUNT = 1000;
const ADJ = ['Midnight', 'Neon', 'Drift', 'Shadow', 'Crimson', 'Phantom', 'Toxic', 'Ghost', 'Murder', 'Velvet', 'Chrome', 'Void', 'Hyper', 'Lunar', 'Savage', 'Frozen', 'Blade', 'Venom', 'Static', 'Cursed'];
const NOUN = ['Cowbell', 'Tokyo', 'Highway', 'Rush', 'Pulse', 'Engine', 'Mirage', 'Storm', 'Throttle', 'Echo', 'Reaper', 'Sector', 'Signal', 'Overdrive', 'Skid', 'Nightcall', 'Vortex', 'Rider', 'Fang', 'Protocol'];
const TOTAL_STEPS = 48 * 16;

export type Song = ListSongsOutputType['songs'][0];
export type Item = { kind: 'gen'; n: number } | { kind: 'custom'; song: Song };

function rng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 16807) % 2147483647; return (s % 10000) / 10000; };
}
export function trackInfo(n: number) {
  const r = rng(n + 7);
  const name = `${ADJ[Math.floor(r() * ADJ.length)]} ${NOUN[Math.floor(r() * NOUN.length)]}`;
  const bpm = 128 + Math.floor(r() * 30);
  return { n, name: `${name} ${['', 'II', 'III', 'Remix', 'Slowed', 'Funk'][n % 6]}`.trim(), bpm };
}
export const itemTitle = (it: Item) => (it.kind === 'gen' ? trackInfo(it.n).name : it.song.title);
export const itemKey = (it: Item) => (it.kind === 'gen' ? `g${it.n}` : `c${it.song.id}`);
export const genQueue = (filter?: (n: number) => boolean): Item[] =>
  Array.from({ length: TRACK_COUNT }, (_, i) => i + 1).filter((n) => !filter || filter(n)).map((n) => ({ kind: 'gen' as const, n }));

function buildPattern(n: number) {
  const r = rng(n * 31 + 3);
  const scale = [0, 1, 3, 5, 7, 8, 10];
  const key = 38 + Math.floor(r() * 10);
  const bell = Array.from({ length: 16 }, () => (r() < 0.55 ? scale[Math.floor(r() * 7)] + (r() < 0.3 ? 12 : 0) : null));
  const bass = Array.from({ length: 16 }, (_, i) => (i % 4 === 0 || r() < 0.18 ? scale[Math.floor(r() * 4)] : null));
  const hat = Array.from({ length: 16 }, (_, i) => i % 2 === 0 || r() < 0.4);
  const kick = Array.from({ length: 16 }, (_, i) => i === 0 || i === 10 || (r() < 0.15 && i % 2 === 0));
  return { key, bell, bass, hat, kick };
}
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const ytId = (url: string) => url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1] || '';

let ytReady: Promise<void> | null = null;
function loadYT() {
  if (!ytReady) ytReady = new Promise((res) => {
    const w = window as any;
    if (w.YT?.Player) return res();
    w.onYouTubeIframeAPIReady = () => res();
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
  });
  return ytReady;
}

export function useMusic() {
  const [playing, setPlaying] = useState(false);
  const [queue, setQueue] = useState<Item[]>(() => genQueue());
  const [index, setIndex] = useState(() => Math.max(0, (Number(localStorage.getItem('sh_track')) || 1) - 1));
  const [volume, setVolumeState] = useState(() => Number(localStorage.getItem('sh_vol') ?? 0.5));
  const [rate, setRateState] = useState(1);
  const [repeat, setRepeat] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [songs, setSongs] = useState<Song[]>([]);
  const [ytVisible, setYtVisible] = useState(false);

  const s = useRef<any>({ gen: null, audio: null, yt: null, kind: null, volume, rate, repeat, queue, index });
  s.current.volume = volume; s.current.rate = rate; s.current.repeat = repeat; s.current.queue = queue; s.current.index = index;
  const current: Item = queue[index] || { kind: 'gen', n: 1 };

  const stopAll = () => {
    const c = s.current;
    if (c.gen) { clearInterval(c.gen.timer); try { c.gen.ctx.close(); } catch { /* noop */ } c.gen = null; }
    if (c.audio) c.audio.pause();
    if (c.yt?.pauseVideo) c.yt.pauseVideo();
    setYtVisible(false);
  };

  const onEnd = useRef<() => void>(() => {});

  const startGen = (n: number, fromStep = 0) => {
    const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const master = ctx.createGain(); master.gain.value = s.current.volume * 0.35;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    const { bpm } = trackInfo(n); const p = buildPattern(n); const base = 60 / bpm / 4;
    const g: any = { ctx, master, count: fromStep, next: ctx.currentTime + 0.05, base };
    const env = (node: any, t: number, peak: number, dec: number) => { node.gain.setValueAtTime(peak, t); node.gain.exponentialRampToValueAtTime(0.001, t + dec); };
    const noise = (len: number) => { const b = ctx.createBufferSource(), buf = ctx.createBuffer(1, len, 44100), d = buf.getChannelData(0); for (let k = 0; k < len; k++) d[k] = Math.random() * 2 - 1; b.buffer = buf; return b; };
    const play = (t: number, i: number, bars: number, sd: number) => {
      if (p.kick[i]) { const o = ctx.createOscillator(), gg = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); env(gg, t, 1, 0.3); o.connect(gg); gg.connect(master); o.start(t); o.stop(t + 0.3); }
      if (i === 4 || i === 12) { const b = noise(4410), gg = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200; env(gg, t, 0.6, 0.12); b.connect(f); f.connect(gg); gg.connect(master); b.start(t); }
      if (p.hat[i]) { const b = noise(1500), gg = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; env(gg, t, 0.18, 0.04); b.connect(f); f.connect(gg); gg.connect(master); b.start(t); }
      if (p.bass[i] != null) { const o = ctx.createOscillator(), gg = ctx.createGain(), sh = ctx.createWaveShaper(); const curve = new Float32Array(256); for (let k = 0; k < 256; k++) curve[k] = Math.tanh((k / 128 - 1) * 3); sh.curve = curve; const f = mtof(p.key - 12 + (p.bass[i] as number)); o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); env(gg, t, 0.9, sd * 3.5); o.connect(sh); sh.connect(gg); gg.connect(master); o.start(t); o.stop(t + sd * 4); }
      if (p.bell[i] != null && bars % 4 !== 3) { const f0 = mtof(p.key + 24 + (p.bell[i] as number)); [1, 1.48].forEach((m) => { const o = ctx.createOscillator(), gg = ctx.createGain(), bp = ctx.createBiquadFilter(); o.type = 'square'; o.frequency.value = f0 * m; bp.type = 'bandpass'; bp.frequency.value = f0 * m; env(gg, t, 0.12, 0.22); o.connect(bp); bp.connect(gg); gg.connect(master); o.start(t); o.stop(t + 0.25); }); }
    };
    g.timer = setInterval(() => {
      while (g.next < ctx.currentTime + 0.12) {
        const sd = base / s.current.rate;
        play(g.next, g.count % 16, Math.floor(g.count / 16), sd);
        g.next += sd; g.count++;
        if (g.count >= TOTAL_STEPS) { g.count = 0; if (!s.current.repeat) { setTimeout(() => onEnd.current(), 0); return; } }
      }
    }, 25);
    s.current.gen = g; s.current.kind = 'gen';
    setDuration(TOTAL_STEPS * base);
  };

  const startAudio = (url: string) => {
    let a: HTMLAudioElement = s.current.audio;
    if (!a) { a = new Audio(); a.crossOrigin = 'anonymous'; a.onended = () => (s.current.repeat ? (a.currentTime = 0, a.play()) : onEnd.current()); s.current.audio = a; }
    a.src = url; a.volume = s.current.volume; a.playbackRate = s.current.rate; a.play().catch(() => setPlaying(false));
    s.current.kind = 'audio';
  };

  const startYT = async (url: string) => {
    s.current.kind = 'yt'; setYtVisible(true);
    await loadYT();
    const YT = (window as any).YT; const id = ytId(url);
    if (!s.current.yt) {
      s.current.yt = await new Promise((res) => {
        const pl = new YT.Player('sh-yt-player', {
          videoId: id, playerVars: { autoplay: 1, playsinline: 1 },
          events: {
            onReady: () => { pl.setVolume(s.current.volume * 100); pl.setPlaybackRate(s.current.rate); pl.playVideo(); res(pl); },
            onStateChange: (e: any) => { if (e.data === 0) { if (s.current.repeat) { pl.seekTo(0); pl.playVideo(); } else onEnd.current(); } },
          },
        });
      });
    } else { s.current.yt.loadVideoById(id); s.current.yt.setPlaybackRate(s.current.rate); }
  };

  const playItem = (it: Item) => {
    stopAll(); setPosition(0); setDuration(0);
    if (it.kind === 'gen') startGen(it.n);
    else if (it.song.source === 'youtube') startYT(it.song.url);
    else startAudio(it.song.url);
    setPlaying(true);
  };

  const playAt = (q: Item[], i: number) => {
    setQueue(q); setIndex(i);
    const it = q[i]; if (it?.kind === 'gen') localStorage.setItem('sh_track', String(it.n));
    if (it) playItem(it);
  };
  const step = (d: number) => { const q = s.current.queue; playAt(q, (s.current.index + d + q.length) % q.length); };
  onEnd.current = () => step(1);

  const toggle = () => {
    const c = s.current;
    if (playing) {
      if (c.kind === 'gen' && c.gen) { c.gen.ctx.suspend(); }
      else if (c.kind === 'audio') c.audio?.pause();
      else if (c.kind === 'yt') c.yt?.pauseVideo?.();
      setPlaying(false);
    } else {
      if (c.kind === 'gen' && c.gen) { c.gen.ctx.resume(); c.gen.next = c.gen.ctx.currentTime + 0.05; }
      else if (c.kind === 'audio' && c.audio?.src) c.audio.play();
      else if (c.kind === 'yt' && c.yt) c.yt.playVideo();
      else { playItem(current); return; }
      setPlaying(true);
    }
  };

  const seek = (sec: number) => {
    const c = s.current; sec = Math.max(0, sec);
    if (c.kind === 'gen' && c.gen) c.gen.count = Math.min(TOTAL_STEPS - 1, Math.floor(sec / c.gen.base));
    else if (c.kind === 'audio' && c.audio) c.audio.currentTime = sec;
    else if (c.kind === 'yt' && c.yt) c.yt.seekTo(sec, true);
    setPosition(sec);
  };
  const skip = (d: number) => seek(position + d);
  const setRate = (r: number) => { setRateState(r); const c = s.current; if (c.audio) c.audio.playbackRate = r; c.yt?.setPlaybackRate?.(r); };
  const setVolume = (v: number) => {
    setVolumeState(v); localStorage.setItem('sh_vol', String(v)); const c = s.current;
    if (c.gen) c.gen.master.gain.value = v * 0.35; if (c.audio) c.audio.volume = v; c.yt?.setVolume?.(v * 100);
  };

  useEffect(() => {
    const t = setInterval(() => {
      const c = s.current;
      if (c.kind === 'gen' && c.gen) setPosition(c.gen.count * c.gen.base);
      else if (c.kind === 'audio' && c.audio) { setPosition(c.audio.currentTime || 0); setDuration(isFinite(c.audio.duration) ? c.audio.duration : 0); }
      else if (c.kind === 'yt' && c.yt?.getCurrentTime) { setPosition(c.yt.getCurrentTime() || 0); setDuration(c.yt.getDuration() || 0); }
    }, 300);
    return () => { clearInterval(t); stopAll(); };
  }, []);

  const refreshSongs = useCallback(async () => {
    try { setSongs((await listSongs({})).songs); } catch (e) { console.error(e); }
  }, []);

  return {
    playing, toggle, current, title: itemTitle(current), queue, index, playAt,
    next: () => step(1), prev: () => step(-1), shuffle: () => playAt(s.current.queue, Math.floor(Math.random() * s.current.queue.length)),
    volume, setVolume, rate, setRate, repeat, toggleRepeat: () => setRepeat((r) => !r),
    position, duration, seek, skip, songs, refreshSongs, ytVisible,
    // legacy fields
    track: current.kind === 'gen' ? current.n : 0, info: { name: itemTitle(current), bpm: current.kind === 'gen' ? trackInfo(current.n).bpm : 0 },
    go: (n: number) => playAt(genQueue(), n - 1),
  };
}
export type MusicApi = ReturnType<typeof useMusic>;
