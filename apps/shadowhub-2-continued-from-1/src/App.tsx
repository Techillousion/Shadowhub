import { AvatarView } from "./components/AvatarView";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth, loginWithRedirect, logout } from "zitejs/auth";
import { bootstrap, startRun, finishRun, saveProfile, claimQuest, purchase, aiChat } from "zitejs/api";
import {
  Home, Gamepad2, BookOpen, ShoppingBag, User, Globe, Bot, Trophy, Search, Play,
  LogOut, ArrowLeft, ExternalLink, Download, Wrench, Music, Music2, Sparkles,
  Flame, Target, Loader2, Send, Shield, Zap, Monitor,
} from "lucide-react";
import { useMusic } from "./hooks/useMusic";
import { Tools } from "./components/Tools";
import { Achievements } from "./components/Achievements";
import { Learn } from "./components/Learn";
import { MusicPage, MusicBar } from "./components/Music";
import { Logo, LoadingScreen } from "./components/Brand";
import { ChatBot } from "./components/ChatBot";
import { ChatRoom } from "./components/ChatRoom";
import { CodeVault } from "./components/CodeVault";
import { MessageSquare, MessagesSquare, Archive, Joystick } from "lucide-react";
import { CommunityGames } from "./components/CommunityGames";
import { HomeHub } from "./components/HomeHub";
import { ProfilePage, applyAccent, applyTheme } from "./components/ProfilePage";
import { motion } from "framer-motion";
import { AdminTerminal } from "./components/AdminTerminal";
import { BroadcastOverlay } from "./components/BroadcastOverlay";
import { RealNameGate } from "./components/RealNameGate";
import { TerminalSquare } from "lucide-react";
import { ShadeOS } from "./components/ShadeOS";
import { Launcher } from "./components/launcher/Launcher";
import { LearningMode } from "./components/learnmode/LearningMode";

type Game = {
  id: string; name: string; category: string; desc: string;
  src?: string; locked?: boolean; soon?: boolean; accent: string;
};

const GAMES: Game[] = [
  { id: "plant-lab", name: "Plant Growth Lab", category: "Science Sim", desc: "Control light, water, CO₂ and temperature, speed up time and mutate the seed.", src: "/catalog/plant-lab.html", accent: "#2fd17a" },
  { id: "evolution-lab", name: "Evolution & Mutation Lab", category: "Science Sim", desc: "Watch natural selection, mutations and camouflage evolve at up to 20× speed.", src: "/catalog/evolution-lab.html", accent: "#5ad1ff" },
  { id: "shadow-dodge", name: "Shadow Dodge", category: "Arcade", desc: "Weave through falling shards and grab shields.", src: "/catalog/shadow-dodge.html", accent: "#ff4fd8" },
  { id: "neon-breaker", name: "Neon Breaker", category: "Arcade", desc: "Smash the glowing wall, keep the ball alive.", src: "/catalog/neon-breaker.html", accent: "#19d3ff" },
  { id: "paint-warzone", name: "Paint Warzone", category: "3D Shooter", desc: "Paintball battle royale with a storm, loot chests, building, bosses and an ability gacha.", src: "/catalog/paint-warzone.html", accent: "#c6ff3d" },
  { id: "foxlife-academy", name: "Foxlife 3D: Wild Academy", category: "3D Survival", desc: "Live as a red fox in an endless wilderness: hunt, dig dens, scent and survive the seasons.", src: "/catalog/foxlife-academy.html", accent: "#d9631e" },
  { id: "obby-foundry", name: "Obby Foundry", category: "3D Platformer", desc: "1,020-stage 3D obby with 138 abilities, grappling and boss fights.", src: "/catalog/obby-foundry.html", accent: "#79baa2" },
  { id: "merge-2048", name: "Merge 2048", category: "Puzzle", desc: "Slide and merge tiles up to 2048.", src: "/catalog/merge-2048.html", accent: "#8b5cff" },
  { id: "reaction-rush", name: "Reaction Rush", category: "Reflex", desc: "Tap the instant it turns green.", src: "/catalog/reaction-rush.html", accent: "#19c37d" },
  { id: "neon-snake", name: "Neon Snake", category: "Arcade", desc: "Grow the snake without biting your tail.", src: "/catalog/neon-snake.html", accent: "#19c37d" },
  { id: "orbit-breaker", name: "Orbit Breaker", category: "Arcade", desc: "Break orbits in a gravity well.", src: "/catalog/orbit-breaker.html", accent: "#f5a623" },
  { id: "void-stack", name: "Void Stack", category: "Puzzle", desc: "Stack blocks with perfect timing.", src: "/catalog/void-stack.html", accent: "#b368ff" },
  { id: "foxlife", name: "Foxlife 3D", category: "Adventure", desc: "A roaming 3D fox sandbox.", src: "/games/foxlife.html", accent: "#ff8a3d" },
  { id: "eaglercraft", name: "Eaglercraft", category: "Sandbox", desc: "The browser voxel sandbox — runs from the official web build.", src: "https://eaglercraft.com/", accent: "#5bbf6a" },
  { id: "pk-tictactoe", name: "Tic-Tac-Toe", category: "Board", desc: "Beat the AI on a 3×3 grid.", src: "/catalog/arcade-pack.html?g=tictactoe", accent: "#5ad1ff" },
  { id: "pk-connect4", name: "Connect Four", category: "Board", desc: "Drop discs, line up four before the AI.", src: "/catalog/arcade-pack.html?g=connect4", accent: "#ff5ad1" },
  { id: "pk-memory", name: "Memory Match", category: "Puzzle", desc: "Flip cards and find every pair.", src: "/catalog/arcade-pack.html?g=memory", accent: "#ffd166" },
  { id: "pk-simon", name: "Simon Says", category: "Puzzle", desc: "Repeat the growing color sequence.", src: "/catalog/arcade-pack.html?g=simon", accent: "#3ad16a" },
  { id: "pk-minesweeper", name: "Minesweeper", category: "Puzzle", desc: "Clear the field without hitting a mine.", src: "/catalog/arcade-pack.html?g=minesweeper", accent: "#8b5cff" },
  { id: "pk-hangman", name: "Hangman", category: "Word", desc: "Guess the science & history word.", src: "/catalog/arcade-pack.html?g=hangman", accent: "#ff8a3d" },
  { id: "pk-wordle", name: "Wordle Clone", category: "Word", desc: "Find the 5-letter word in 6 tries.", src: "/catalog/arcade-pack.html?g=wordle", accent: "#5ad1ff" },
  { id: "pk-sudoku", name: "Sudoku", category: "Puzzle", desc: "Fill the 9×9 grid logically.", src: "/catalog/arcade-pack.html?g=sudoku", accent: "#ff5ad1" },
  { id: "pk-snake", name: "Snake", category: "Arcade", desc: "Classic grid snake.", src: "/catalog/arcade-pack.html?g=snake", accent: "#ffd166" },
  { id: "pk-pong", name: "Pong", category: "Arcade", desc: "Paddle duel vs the AI.", src: "/catalog/arcade-pack.html?g=pong", accent: "#3ad16a" },
  { id: "pk-breakout", name: "Breakout", category: "Arcade", desc: "Smash every brick.", src: "/catalog/arcade-pack.html?g=breakout", accent: "#8b5cff" },
  { id: "pk-flappy", name: "Flappy Bird Clone", category: "Arcade", desc: "Flap through the pipes.", src: "/catalog/arcade-pack.html?g=flappy", accent: "#ff8a3d" },
  { id: "pk-dino", name: "Dino Run", category: "Arcade", desc: "Jump the cacti, run forever.", src: "/catalog/arcade-pack.html?g=dino", accent: "#5ad1ff" },
  { id: "pk-clicker", name: "Clicker Idle Tycoon", category: "Idle", desc: "Build an empire one click at a time.", src: "/catalog/arcade-pack.html?g=clicker", accent: "#ff5ad1" },
  { id: "pk-rps", name: "Rock Paper Scissors", category: "Chance", desc: "Best your luck vs the AI.", src: "/catalog/arcade-pack.html?g=rps", accent: "#ffd166" },
  { id: "pk-coinflip", name: "Coin Flip", category: "Chance", desc: "Call heads or tails — fictional points.", src: "/catalog/arcade-pack.html?g=coinflip", accent: "#3ad16a" },
  { id: "pk-dice", name: "Dice Roller", category: "Chance", desc: "Roll up to six dice.", src: "/catalog/arcade-pack.html?g=dice", accent: "#8b5cff" },
  { id: "pk-blackjack", name: "Blackjack", category: "Cards", desc: "Beat the dealer to 21 — fictional points.", src: "/catalog/arcade-pack.html?g=blackjack", accent: "#ff8a3d" },
  { id: "pk-plinko", name: "Plinko", category: "Chance", desc: "Drop balls through pegs — fictional points.", src: "/catalog/arcade-pack.html?g=plinko", accent: "#5ad1ff" },
  { id: "pk-roulette", name: "Roulette Wheel", category: "Chance", desc: "Spin red, black or green — fictional points.", src: "/catalog/arcade-pack.html?g=roulette", accent: "#ff5ad1" },
  { id: "pk-mines", name: "Mines", category: "Chance", desc: "Find gems, dodge mines, cash out.", src: "/catalog/arcade-pack.html?g=mines", accent: "#ffd166" },
  { id: "rp-tetris", name: "Tetris", category: "Puzzle", desc: "Rotate and clear falling blocks.", src: "/catalog/retro-pack.html?g=tetris", accent: "#5ad1ff" },
  { id: "rp-invaders", name: "Space Invaders", category: "Arcade", desc: "Hold the line against the descending fleet.", src: "/catalog/retro-pack.html?g=invaders", accent: "#19c37d" },
  { id: "rp-asteroids", name: "Asteroids", category: "Arcade", desc: "Thrust, rotate and blast drifting rocks.", src: "/catalog/retro-pack.html?g=asteroids", accent: "#f5a623" },
  { id: "rp-maze", name: "Maze Runner", category: "Puzzle", desc: "Escape a fresh random maze each round.", src: "/catalog/retro-pack.html?g=maze", accent: "#b368ff" },
  { id: "rp-frogger", name: "Frogger", category: "Arcade", desc: "Hop across lanes of traffic.", src: "/catalog/retro-pack.html?g=frogger", accent: "#3ad16a" },
  { id: "rp-math", name: "Math Blitz", category: "Educational", desc: "Solve as many problems as you can in 60s.", src: "/catalog/retro-pack.html?g=math", accent: "#ffd166" },
  { id: "rp-elements", name: "Element Quiz", category: "Educational", desc: "Match chemical symbols to elements.", src: "/catalog/retro-pack.html?g=elements", accent: "#19d3ff" },
  { id: "rp-capitals", name: "Capitals Sprint", category: "Educational", desc: "Name the capital — world geography drill.", src: "/catalog/retro-pack.html?g=capitals", accent: "#ff8a3d" },
  { id: "rp-typing", name: "Type Racer", category: "Educational", desc: "Type words fast and accurately — WPM tracked.", src: "/catalog/retro-pack.html?g=typing", accent: "#ff5ad1" },
  { id: "rp-binary", name: "Binary Breaker", category: "Educational", desc: "Convert binary to decimal against the clock.", src: "/catalog/retro-pack.html?g=binary", accent: "#79baa2" },
  { id: "chroma-breach", name: "Chroma Breach", category: "Exclusive", desc: "Hard-mode wave shooter with faster, tougher fleets.", src: "/catalog/retro-pack.html?g=invaders&hard=1", locked: true, accent: "#ff4f6d" },
  { id: "the-visitor", name: "The Visitor", category: "Exclusive", desc: "Dark maze trial — limited vision, find the exit.", src: "/catalog/retro-pack.html?g=maze&dark=1", locked: true, accent: "#9a7bff" },
  { id: "growing-games", name: "Growing Games", category: "Exclusive", desc: "Care for a mutation garden in the plant lab.", src: "/catalog/plant-lab.html", locked: true, accent: "#19c37d" },
];

const AGENTS = [
  { id: "shadow_guide", name: "Warden", role: "General guide", desc: "Knows the hub and your progress." },
  { id: "game_scout", name: "Scout", role: "Game discovery", desc: "Suggests what to play next." },
  { id: "strategy_coach", name: "Coach", role: "Strategy", desc: "Sets measurable goals and tips." },
  { id: "save_linker", name: "Weaver", role: "Save support", desc: "Diagnoses save and account questions." },
];

const QUESTS = [
  { id: "first_run", name: "First contact", desc: "Finish your first run.", target: 1, reward: 30, metric: "plays" },
  { id: "five_runs", name: "Warming up", desc: "Log five runs total.", target: 5, reward: 60, metric: "plays" },
  { id: "try_three", name: "Explorer", desc: "Try three different games.", target: 3, reward: 50, metric: "games" },
  { id: "score_2k", name: "Point hunter", desc: "Bank 2,000 total points.", target: 2000, reward: 80, metric: "score" },
  { id: "marathon", name: "Marathon", desc: "Log 25 runs total.", target: 25, reward: 150, metric: "plays" },
  { id: "score_10k", name: "High roller", desc: "Bank 10,000 total points.", target: 10000, reward: 200, metric: "score" },
];

const COSMETICS: { id: string; name: string; cost: number; swatch: string }[] = [
  { id: "accent-cyan", name: "Cyan accent", cost: 80, swatch: "#19d3ff" },
  { id: "accent-pink", name: "Pink accent", cost: 80, swatch: "#ff4fd8" },
  { id: "accent-lime", name: "Lime accent", cost: 120, swatch: "#19c37d" },
  { id: "frame-neon", name: "Neon frame", cost: 100, swatch: "#8b5cff" },
  { id: "frame-aurora", name: "Aurora frame", cost: 220, swatch: "#b368ff" },
  { id: "title-ace", name: "Ace title", cost: 160, swatch: "#f5a623" },
  { id: "title-legend", name: "Legend title", cost: 320, swatch: "#ff4f6d" },
];

const AVATARS = ["🌑", "🦊", "👾", "🛸", "🐉", "⚡", "🔮", "🌸", "🤖", "🎮", "🦅", "💀"];
const NAV_GROUPS: [string, string[]][] = [["Core", ["home", "ai", "chatroom"]], ["Play", ["library", "games", "catalog", "store", "achievements"]], ["Create", ["stash", "tools", "learn", "music", "browser"]], ["Account", ["profile"]], ["Extras", ["os"]]];
const NAV: [string, string, any][] = [
  ["home", "Home", Home], ["ai", "AI Chat", MessageSquare], ["chatroom", "Chat", MessagesSquare], ["stash", "Stash", Archive], ["games", "Games", Joystick], ["tools", "Tools", Wrench], ["learn", "Learn", Sparkles], ["library", "Library", Gamepad2], ["music", "Music", Music], ["catalog", "Catalog", BookOpen],
  ["store", "Store", ShoppingBag], ["browser", "Browser", Globe],
  ["achievements", "Achievements", Trophy], ["profile", "Profile", User], ["os", "Shade OS", Monitor],
];
if (localStorage.getItem("sh-sharp-v2") !== "1") { localStorage.setItem("sh-sharp", "0"); localStorage.setItem("sh-sharp-v2", "1"); }

type Page = typeof NAV[number][0] | "game" | "admin";

export default function App() {
  const { user, isLoading } = useAuth();
  const music = useMusic();
  const [data, setData] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [page, setPage] = useState<Page>("home");
  const [game, setGame] = useState<Game>(GAMES[0]);
  const [toast, setToast] = useState("");
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [launched, setLaunched] = useState(false);
  const [learning, setLearning] = useState(() => localStorage.getItem("sh-learning") === "1");
  useEffect(() => { localStorage.setItem("sh-learning", learning ? "1" : "0"); }, [learning]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key === "Tab") { e.preventDefault(); setLearning((v) => !v); }
      else if (e.key === "`") { window.location.replace("https://classroom.google.com"); }
      else if (e.key === "L" && e.shiftKey) { setLaunched(false); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  const [sharp, setSharp] = useState(() => localStorage.getItem("sh-sharp") === "1");
  useEffect(() => { const f = () => { const v = localStorage.getItem("sh-sharp") === "1"; setSharp(v); if (v) document.documentElement.setAttribute("data-sharp", "1"); else document.documentElement.removeAttribute("data-sharp"); }; f(); window.addEventListener("sh-sharp", f); return () => window.removeEventListener("sh-sharp", f); }, []);

  const [query, setQuery] = useState(""), [filter, setFilter] = useState("All"), [sort, setSort] = useState("recent");
  const [name, setName] = useState(""), [tagline, setTagline] = useState(""), [avatar, setAvatar] = useState("🌑");
  const [browserUrl, setBrowserUrl] = useState("https://wikipedia.org");
  const [frameUrl, setFrameUrl] = useState("https://wikipedia.org");
  const [agent, setAgent] = useState("shadow_guide"), [message, setMessage] = useState(""), [sending, setSending] = useState(false);
  const [chat, setChat] = useState<any[]>([]);
  const [runId, setRunId] = useState<string | null>(null);
  const [runStart, setRunStart] = useState(0);
  const [nowTick, setNowTick] = useState(Date.now());
  useEffect(() => { if (!runId) return; const t = setInterval(() => setNowTick(Date.now()), 1000); return () => clearInterval(t); }, [runId]);

  const notify = useCallback((s: string) => { setToast(s); window.setTimeout(() => setToast(""), 2600); }, []);

  const load = useCallback(async () => {
    if (!user?.email) return;
    setLoadingData(true);
    try {
      const res = await bootstrap({});
      setData(res);
      const p = res.profile;
      setName(p.displayName || p.fullName || "Pilot");
      setTagline(p.tagline || "Ready for the next run.");
      setAvatar(p.avatar || "🌑");
      setChat((res.chat || []).map((x: any) => ({ agentId: x.agentId, from: x.sender === "player" ? "you" : "agent", text: x.message || "" })));
    } catch (e) {
      console.error(e);
      notify("Could not load your profile.");
    } finally {
      setLoadingData(false);
    }
  }, [user?.email, notify]);

  useEffect(() => { if (user?.email) { load(); music.refreshSongs(); } }, [user?.email, load]); // eslint-disable-line react-hooks/exhaustive-deps

  const profile = data?.profile;
  useEffect(() => { try { const e = JSON.parse(profile?.equippedJson || "{}"); applyAccent(e.accent); applyTheme(e.theme); } catch { applyAccent(); applyTheme(); } }, [profile?.equippedJson]);
  const progress: any[] = data?.progress || [];
  const runs: any[] = data?.runs || [];
  const totalRuns = progress.reduce((n, p) => n + (p.plays || 0), 0);
  const totalScore = progress.reduce((n, p) => n + (p.totalScore || 0), 0);
  const played = progress.filter((p) => (p.plays || 0) > 0).length;
  const level = Math.floor((totalRuns * 10 + Math.round(totalScore / 10)) / 250) + 1;
  const levelProg = ((totalRuns * 10 + Math.round(totalScore / 10)) % 250) / 250;
  const tokens = profile?.tokens || 0;

  const unlockedGames: string[] = useMemo(() => { try { return JSON.parse(profile?.unlockedGamesJson || "[]"); } catch { return []; } }, [profile]);
  const inventory: string[] = useMemo(() => { try { return JSON.parse(profile?.inventoryJson || "[]"); } catch { return []; } }, [profile]);
  const claims = useMemo(() => { try { return JSON.parse(profile?.dailyClaimsJson || "{}"); } catch { return {}; } }, [profile]);
  const claimedToday = (id: string) => claims.date === new Date().toISOString().slice(0, 10) && (claims.ids || []).includes(id);

  const openGame = (g: Game) => {
    if (g.soon) { notify(`${g.name} is coming soon.`); return; }
    if (g.locked && !unlockedGames.includes(g.id)) { setPage("store"); notify("Unlock this title in the Store."); return; }
    setGame(g); setRunId(null); setPage("game");
  };

  const beginRun = async () => {
    try { const r = await startRun({ gameId: game.id, gameName: game.name }); setRunId(r.runId); setRunStart(Date.now()); setNowTick(Date.now()); notify("Session started — play, then end it to earn rewards."); }
    catch (e) { console.error(e); notify("Could not start the session."); }
  };
  const endRun = async () => {
    if (!runId) return;
    try {
      const r = await finishRun({ runId }); setRunId(null); await load();
      notify(r.counted ? `Run saved — ${Math.floor(r.seconds / 60)}m ${r.seconds % 60}s played, +${r.tokensAwarded} tokens.` : "Play at least 30 seconds for a run to count.");
    } catch (e) { console.error(e); setRunId(null); notify("Could not save the run."); }
  };

  const doSaveProfile = async () => {
    try { await saveProfile({ displayName: name, tagline, avatar }); await load(); notify("Profile saved."); }
    catch (e) { console.error(e); notify("Could not save profile."); }
  };

  const doClaim = async (id: string) => {
    try { const r = await claimQuest({ questId: id }); await load(); notify(r.message); }
    catch (e) { console.error(e); notify("Could not claim quest."); }
  };

  const doBuy = async (kind: "cosmetic" | "game", itemId: string, cost: number) => {
    try { const r = await purchase({ kind, itemId, cost }); await load(); notify(r.message); }
    catch (e) { console.error(e); notify("Purchase failed."); }
  };

  const send = async () => {
    const q = message.trim();
    if (!q || sending) return;
    setMessage("");
    setChat((c) => [...c, { agentId: agent, from: "you", text: q }]);
    setSending(true);
    try {
      const r = await aiChat({ agentId: agent, message: q });
      setChat((c) => [...c, { agentId: agent, from: "agent", text: r.answer }]);
    } catch (e) {
      console.error(e);
      setChat((c) => [...c, { agentId: agent, from: "agent", text: "I hit a snag answering that — try again in a moment." }]);
    } finally { setSending(false); }
  };

  if (isLoading) return <LoadingScreen />;
  if (!user) return <Landing />;
  if (loadingData && !data) return <LoadingScreen label="Loading your save…" />;

  const filtered = GAMES
    .filter((g) => (filter === "All" || g.category === filter) && (g.name + g.category + g.desc).toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => {
      if (sort === "az") return a.name.localeCompare(b.name);
      if (sort === "plays") return (progress.find((p) => p.gameId === b.id)?.plays || 0) - (progress.find((p) => p.gameId === a.id)?.plays || 0);
      return 0;
    });
  const categories = ["All", ...Array.from(new Set(GAMES.map((g) => g.category)))];
  const title = page === "game" ? game.name : (NAV.find((n) => n[0] === page)?.[1] || "Shadowhub");
  const chatFor = chat.filter((c) => c.agentId === agent);

  const GameTile = ({ g }: { g: Game }) => {
    const runsN = progress.find((p) => p.gameId === g.id)?.plays || 0;
    const locked = g.locked && !unlockedGames.includes(g.id);
    return (
      <button onClick={() => openGame(g)} className="card-hover group relative overflow-hidden rounded-2xl border border-border bg-card p-4 text-left">
        {sharp ? <div className="pointer-events-none absolute left-0 top-0 h-full w-[2px] opacity-60 transition-opacity group-hover:opacity-100" style={{ background: g.accent }} /> : <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full blur-2xl opacity-25 transition-opacity group-hover:opacity-50" style={{ background: g.accent }} />}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[.22em] text-muted-foreground">{g.category}</span>
          {g.soon && <span className="rounded-full bg-secondary px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Coming soon</span>}
          {locked && <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-primary">Locked</span>}
        </div>
        <div className="mt-4 font-display text-lg font-semibold text-foreground">{g.name}</div>
        <p className="mt-1.5 min-h-[36px] text-sm leading-relaxed text-muted-foreground">{g.desc}</p>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>{runsN} runs</span>
          <span className="flex items-center gap-1 font-medium text-primary">{g.soon ? "Soon" : locked ? "Unlock" : "Play"} <Play className="h-3 w-3" /></span>
        </div>
      </button>
    );
  };

  if (profile && !profile.realName) return <RealNameGate googleName={user.name || [user.firstName, user.lastName].filter(Boolean).join(" ")} onDone={load} />;

  if (!launched) return <Launcher onEnter={(v) => { document.documentElement.setAttribute("data-model", v); setLaunched(true); }} />;

  return (
    <div className="min-h-screen text-foreground">
      <div className="aurora" /><div className="grid-veil" />
      <BroadcastOverlay onAdmin={setIsAdminUser} />
      {learning && <LearningMode onExit={() => setLearning(false)} />}
      <button onClick={() => setLearning(true)} title="Learning mode (Tab)" className="fixed bottom-4 right-4 z-40 border border-border bg-background/90 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground">Study mode [Tab]</button>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-background/95 p-4 lg:flex">
        <div className="flex items-center gap-2.5 py-2">
          <Logo size={36} />
          {sharp ? <div><b className="font-mono text-sm tracking-[.25em]">SHADOWHUB</b><div className="font-mono text-[9px] tracking-widest text-primary">SYS.ONLINE</div></div> : <b className="font-display tracking-wide">SHADOWHUB</b>}
        </div>
        <nav className="mt-6 space-y-5 overflow-y-auto pr-1">
          {[...NAV_GROUPS, ...(isAdminUser ? [["Root", ["admin"]]] as typeof NAV_GROUPS : [])].map(([group, ids], gi) => (
            <div key={group}>
              <div className="mb-1.5 flex items-center gap-2 px-2 font-mono text-[9px] uppercase tracking-[.3em] text-muted-foreground/70"><span className="text-primary">0{gi + 1}</span>{group}<span className="h-px flex-1 bg-border" /></div>
              {ids.map((id) => { const n = [...NAV, ["admin", "Admin", TerminalSquare] as typeof NAV[number]].find((x) => x[0] === id)!; const Icon = n[2]; const on = page === id; return (
                <button key={id} onClick={() => setPage(id as Page)} className={sharp ? "group flex w-full items-center gap-3 border-l-2 px-3 py-[7px] font-mono text-[12px] uppercase tracking-wider transition-colors " + (on ? "border-primary bg-primary/10 text-primary" : "border-transparent text-muted-foreground hover:border-border hover:bg-secondary/60 hover:text-foreground") : "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition " + (on ? "bg-primary/20 text-foreground shadow-[inset_3px_0_0_hsl(var(--primary))]" : "text-muted-foreground hover:translate-x-1 hover:bg-secondary")}>
                  <Icon size={14} strokeWidth={1.75} /><span className="flex-1 text-left">{n[1]}</span>{on && sharp && <span className="blink">_</span>}
                </button>); })}
            </div>
          ))}
        </nav>
        <div className="mt-auto border-t border-border pt-3">
          <div className="mb-1.5 px-2 font-mono text-[9px] uppercase tracking-[.3em] text-muted-foreground/70">Keybinds</div>
          {[["Tab", "Study mode"], ["`", "Panic (Classroom)"], ["Shift+L", "Launcher"]].map(([k, d]) => <div key={k} className="flex items-center justify-between px-2 py-1 text-xs text-muted-foreground"><span>{d}</span><kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-foreground">{k}</kbd></div>)}
        </div>
        <div className="mt-auto space-y-3">
          <button onClick={music.toggle} className="flex w-full items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs text-muted-foreground transition hover:bg-secondary">
            {music.playing ? <Music2 size={14} className="text-accent" /> : <Music size={14} />}{music.playing ? "Music on" : "Music off"}
          </button>
          <div className="rounded-xl border border-border p-3">
            <div className="truncate text-xs text-muted-foreground">{user.email}</div>
            <button onClick={() => logout()} className="mt-2 flex items-center gap-1 text-xs text-foreground/70 hover:text-foreground"><LogOut size={13} /> Sign out</button>
          </div>
        </div>
      </aside>

      <main className="lg:pl-60">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/80 px-5 py-3.5 backdrop-blur-xl">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[.3em] text-primary/70">Shadowhub / {title}</div>
            <h1 className="mt-0.5 font-display text-xl font-semibold tracking-tight">{title}</h1>
          </div>
          <div className="flex items-center gap-4">
            <MusicBar m={music} />
            <div className="hidden text-right sm:block">
              <div className="text-xs text-muted-foreground">✦ {tokens.toLocaleString()} tokens</div>
              <b className="text-sm">Level {level}</b>
            </div>
            <button onClick={() => setPage("profile")} title="Profile & account" className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-xl transition hover:scale-105 overflow-hidden hover:border-primary"><AvatarView value={avatar} /></button>
          </div>
        </header>

        <motion.div key={page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="mx-auto max-w-7xl space-y-6 p-4 pb-28 md:p-8">
          {page === "home" && (
            <div className="space-y-6 fadeup">
              <HomeHub name={name} avatar={avatar} level={level} levelProg={levelProg} stats={{ runs: totalRuns, score: totalScore, played, tokens }} go={(p) => setPage(p as Page)} />

              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold">Featured</h2>
                <button onClick={() => setPage("library")} className="text-sm text-primary">View all →</button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{GAMES.slice(0, 6).map((g) => <GameTile key={g.id} g={g} />)}</div>

              <section className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center gap-2"><Trophy className="text-amber-300" size={18} /><h2 className="font-display text-lg font-semibold">Daily quests</h2></div>
                <p className="mt-1 text-xs text-muted-foreground">Hit a milestone, claim tokens. Resets daily.</p>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {QUESTS.map((q) => {
                    const value = q.metric === "plays" ? totalRuns : q.metric === "games" ? played : totalScore;
                    const done = value >= q.target, claimed = claimedToday(q.id);
                    return (
                      <div key={q.id} className="rounded-xl bg-secondary/60 p-3">
                        <div className="flex items-center justify-between">
                          <div><b className="text-sm">{q.name}</b><div className="text-xs text-muted-foreground">{q.desc}</div></div>
                          <button disabled={!done || claimed} onClick={() => doClaim(q.id)} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:bg-secondary disabled:text-muted-foreground">{claimed ? "Claimed" : done ? `+${q.reward}` : "Locked"}</button>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-background"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, (value / q.target) * 100)}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {page === "library" && (
            <div className="space-y-5 fadeup">
              <div className="flex flex-wrap gap-3">
                <div className="flex min-w-60 flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3">
                  <Search size={15} className="text-muted-foreground" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search games, categories, topics…" className="w-full bg-transparent py-2.5 text-sm outline-none" />
                </div>
                <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-border bg-card px-3 text-sm outline-none">{categories.map((c) => <option key={c}>{c}</option>)}</select>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-border bg-card px-3 text-sm outline-none">
                  <option value="recent">Default</option><option value="az">A–Z</option><option value="plays">Most played</option>
                </select>
              </div>
              {filtered.length === 0 ? <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No games match “{query}”.</div>
                : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((g) => <GameTile key={g.id} g={g} />)}</div>}
            </div>
          )}

          {page === "catalog" && (
            <div className="space-y-5 fadeup">
              <p className="text-sm text-muted-foreground">Single-file games you can keep. Download one, or play it right here — they boot instantly.</p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {GAMES.filter((g) => g.src).map((g) => (
                  <div key={g.id} className="rounded-2xl border border-border bg-card p-5">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{g.category}</div>
                    <h3 className="mt-3 font-display font-semibold">{g.name}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">{g.desc}</p>
                    <div className="mt-4 flex gap-2">
                      <button onClick={() => openGame(g)} className="flex-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"><Play className="mr-1 inline" size={13} /> Play</button>
                      <a href={g.src} download className="rounded-lg border border-border px-3 py-2 text-xs"><Download className="inline" size={13} /></a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === "store" && (
            <div className="space-y-5 fadeup">
              <div className="rounded-xl border border-amber-300/20 bg-amber-300/5 p-4 text-amber-100">Wallet balance: ✦ {tokens.toLocaleString()} tokens</div>
              <h3 className="font-display text-xl font-semibold">Cosmetics</h3>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {COSMETICS.map((cm) => {
                  const has = inventory.includes(cm.id);
                  return (
                    <div key={cm.id} className="rounded-2xl border border-border bg-card p-5">
                      <div className="flex items-center gap-3"><span className="h-8 w-8 rounded-full" style={{ background: cm.swatch }} /><div><h3 className="font-semibold">{cm.name}</h3><div className="text-amber-200 text-sm">✦ {cm.cost}</div></div></div>
                      <button disabled={has} onClick={() => doBuy("cosmetic", cm.id, cm.cost)} className="mt-4 w-full rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:bg-secondary disabled:text-muted-foreground">{has ? "Owned" : "Unlock"}</button>
                    </div>
                  );
                })}
              </div>
              <h3 className="pt-2 font-display text-xl font-semibold">Exclusive games</h3>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {GAMES.filter((g) => g.locked).map((g) => {
                  const has = unlockedGames.includes(g.id);
                  return (
                    <div key={g.id} className="rounded-2xl border border-border bg-card p-5">
                      <div className="font-mono text-[10px] uppercase tracking-widest text-primary">Exclusive</div>
                      <h3 className="mt-3 font-display font-semibold">{g.name}</h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">{g.desc}</p>
                      <button disabled={has} onClick={() => doBuy("game", g.id, 500)} className="mt-4 w-full rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:bg-secondary disabled:text-muted-foreground">{has ? "Unlocked" : "Unlock · ✦ 500"}</button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {page === "tools" && <div className="fadeup"><Tools /></div>}
          {page === "os" && <ShadeOS games={GAMES.filter((g) => g.src && !g.locked)} openGame={openGame} />}
          {page === "ai" && <ChatBot />}
          {page === "chatroom" && <ChatRoom myEmail={user.email} notify={notify} isAdmin={isAdminUser} />}
          {page === "games" && <CommunityGames notify={notify} />}
          {page === "stash" && <CodeVault notify={notify} />}
          {page === "learn" && <Learn onOpenSim={(id) => { const g = GAMES.find((x) => x.id === id); if (g) openGame(g); }} onAskTutor={() => setPage("ai")} />}
          {page === "music" && <MusicPage m={music} />}

          {page === "achievements" && (
            <div className="fadeup">
              <Achievements
                stats={{
                  totalRuns,
                  totalScore,
                  played,
                  tokens,
                  level,
                  bestSingle: Math.max(0, ...progress.map((p) => p.highScore || 0), ...runs.map((r) => r.score || 0)),
                  wins: runs.filter((r) => r.won).length,
                }}
              />
            </div>
          )}

          {page === "browser" && (
            <div className="space-y-4 fadeup">
              <form onSubmit={(e) => { e.preventDefault(); let u = browserUrl.trim(); if (!/^https?:\/\//.test(u)) u = "https://" + u; setFrameUrl(u); setBrowserUrl(u); }} className="flex gap-2">
                <input value={browserUrl} onChange={(e) => setBrowserUrl(e.target.value)} placeholder="Enter a URL…" className="min-w-0 flex-1 rounded-xl border border-border bg-card p-3 text-sm outline-none" />
                <button className="rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Go</button>
                <button type="button" onClick={() => window.open(frameUrl, "_blank", "noopener")} className="rounded-xl border border-border bg-card px-4 text-sm"><ExternalLink size={14} /></button>
              </form>
              <iframe title="Shadow browser" src={frameUrl} className="h-[65vh] w-full rounded-xl border border-border bg-white" sandbox="allow-scripts allow-forms allow-same-origin allow-popups" />
              <p className="text-xs text-muted-foreground">Some sites block being embedded in a frame — use the open-in-new-tab button for those.</p>
            </div>
          )}

          {page === "admin" && isAdminUser && <AdminTerminal />}

          {page === "profile" && <ProfilePage key={profile?.updatedDate || "p"} profile={profile} progress={progress} email={user.email} level={level} levelProg={levelProg} runs={runs} inventory={inventory} onSaved={load} notify={notify} />}

          {page === "game" && (
            <div className="space-y-4 fadeup">
              <button onClick={() => setPage("library")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> Library</button>
              <div className="rounded-3xl border border-border bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-primary">{game.category}</div>
                    <h2 className="mt-1 font-display text-2xl font-bold">{game.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{game.desc}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Shield size={14} className="text-accent" /> Best {progress.find((p) => p.gameId === game.id)?.highScore || 0}
                  </div>
                </div>

                {game.src ? (
                  <>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <button onClick={() => document.getElementById("hub-game-frame")?.requestFullscreen?.()} className="flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"><Zap size={13} /> Fullscreen</button>
                      <button onClick={() => { const u = new URL(game.src!, window.location.href).href; setBrowserUrl(u); setFrameUrl(u); setPage("browser"); }} className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs"><Globe size={13} /> Open in Shadowhub Browser</button>
                      <button onClick={() => { const f = document.getElementById("hub-game-frame") as HTMLIFrameElement | null; if (f) f.src = game.src!; }} className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs">↺ Restart</button>
                    </div>
                    <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-black">
                      <iframe id="hub-game-frame" key={game.id} title={game.name} src={game.src} className="h-[70vh] w-full" sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups" allow="autoplay; fullscreen; gamepad" allowFullScreen />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-secondary/50 p-4">
                      {runId ? (<><span className="font-mono text-lg tabular-nums">{String(Math.floor(Math.floor((nowTick - runStart) / 1000) / 60)).padStart(2, "0")}:{String(Math.floor((nowTick - runStart) / 1000) % 60).padStart(2, "0")}</span><button onClick={endRun} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">End & save run</button></>)
                        : <button onClick={beginRun} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Start session</button>}
                      <span className="text-xs text-muted-foreground">Rewards are based on real play time, tracked by the server (min 30s, max 1h per run).</span>
                    </div>
                  </>
                ) : game.id === "eaglercraft" ? (
                  <div className="mt-5 rounded-2xl border border-dashed border-border p-8 text-center">
                    <Zap className="mx-auto text-primary" />
                    <p className="mt-3 text-sm text-muted-foreground">Eaglercraft is a full voxel sandbox hosted on its own site. Launch the official web build in a new tab, start a session here while you play.</p>
                    <a href="https://eaglercraft.com/" target="_blank" rel="noreferrer noopener" className="mt-4 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Open Eaglercraft <ExternalLink className="ml-1 inline" size={13} /></a>
                    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-secondary/50 p-4">
                      {runId ? (<><span className="font-mono text-lg tabular-nums">{String(Math.floor(Math.floor((nowTick - runStart) / 1000) / 60)).padStart(2, "0")}:{String(Math.floor((nowTick - runStart) / 1000) % 60).padStart(2, "0")}</span><button onClick={endRun} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">End & save run</button></>)
                        : <button onClick={beginRun} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Start session</button>}
                      <span className="text-xs text-muted-foreground">Rewards are based on real play time, tracked by the server (min 30s, max 1h per run).</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl bg-secondary/50 p-8 text-center">
                    <p className="text-sm text-muted-foreground">This exclusive is unlocked. Start a session below while you play.</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-secondary/50 p-4">
                      {runId ? (<><span className="font-mono text-lg tabular-nums">{String(Math.floor(Math.floor((nowTick - runStart) / 1000) / 60)).padStart(2, "0")}:{String(Math.floor((nowTick - runStart) / 1000) % 60).padStart(2, "0")}</span><button onClick={endRun} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">End & save run</button></>)
                        : <button onClick={beginRun} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Start session</button>}
                      <span className="text-xs text-muted-foreground">Rewards are based on real play time, tracked by the server (min 30s, max 1h per run).</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>

        <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-border bg-card/95 p-2 backdrop-blur-xl lg:hidden">
          {NAV.slice(0, 6).map(([id, label, Icon]) => (
            <button key={id} onClick={() => setPage(id as Page)} className={"flex flex-col items-center gap-1 px-2 py-1 text-[10px] " + (page === id ? "text-primary" : "text-muted-foreground")}><Icon size={18} />{label}</button>
          ))}
        </nav>
      </main>

      {toast && <div className="fixed bottom-24 right-5 z-50 rounded-xl border border-border bg-popover px-4 py-3 text-sm shadow-2xl lg:bottom-6">{toast}</div>}
    </div>
  );
}

function Landing() {
  return (
    <div className="grid min-h-screen place-items-center p-6 text-foreground">
      <div className="aurora" /><div className="grid-veil" />
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card/80 p-8 backdrop-blur-xl fadeup">
        <div className="flex items-center gap-2.5">
          <Logo size={44} />
          <span className="font-mono text-xs uppercase tracking-[.3em] text-primary">Shadowhub</span>
        </div>
        <h1 className="mt-6 font-display text-4xl font-bold glow-text">Your games.<br />Your progress.</h1>
        <p className="mt-4 text-sm text-muted-foreground">A dark arcade hub — instant-boot games, auto-saving progress, daily quests, a store, an AI assistant, and a toolkit. Sign in to open your save.</p>
        <button onClick={() => loginWithRedirect()} className="mt-7 w-full rounded-xl bg-primary px-5 py-3.5 font-semibold text-primary-foreground transition hover:brightness-110">Sign in / create account</button>
        <p className="mt-4 text-center text-xs text-muted-foreground">Continue with Google.</p>
      </div>
    </div>
  );
}
