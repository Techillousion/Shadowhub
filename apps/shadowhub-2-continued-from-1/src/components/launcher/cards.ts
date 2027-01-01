export type Theme = "flames" | "lightning" | "glitch" | "particles";
export type Card = { id: string; name: string; color: string; theme: Theme; speed: number; intensity: number; versions: { label: string; url: string }[] };

export const DEFAULT_CARDS: Card[] = [
  { id: "shadowhub", name: "Shadowhub*", color: "#a855f7", theme: "flames", speed: 1, intensity: 1, versions: [] },
  { id: "cantdonathan", name: "Cantdonathan*", color: "#a3e635", theme: "lightning", speed: 1, intensity: 1, versions: [{ label: "Cantdonathan 2", url: "https://cantdonathan2.zite.so" }, { label: "Cantdonathan", url: "https://cantdonathan.zite.so" }] },
  { id: "totalymathxd", name: "TotalymathXD*", color: "#38bdf8", theme: "glitch", speed: 1, intensity: 1, versions: [] },
  { id: "entropyx", name: "EntropyX", color: "#f97316", theme: "particles", speed: 1, intensity: 1, versions: [] },
];

export const TIPS = [
  "Press Tab any time to switch to study mode.",
  "Coins are earned while a game is running.",
  "Lore: the Shadows were here before the first login.",
  "Daily rewards stack for 7 days in a row.",
  "Admins and devs wear their titles for a reason.",
];

export type Variant = { id: string; name: string; tag: string; color: string; lore: string };
export const VARIANTS: Variant[] = [
  { id: "og", name: "Shadowhub", tag: "The OG. Black and purple neon shadow, every core feature.", color: "#a855f7", lore: "Where it all started." },
  { id: "eclipse", name: "Eclipse Hub", tag: "Gold corona over deep night. Shifts from day to totality.", color: "#f5b942", lore: "When the moon covers the sun, the Shadows wake." },
  { id: "phantom", name: "Phantom Network", tag: "Ghostly and translucent. Built for chat, friends and squads.", color: "#7dd3fc", lore: "Everyone is connected. Nobody is seen." },
  { id: "voidarcade", name: "VoidArcade", tag: "Retro void arcade. Games first, bigger leaderboards.", color: "#f0468c", lore: "Insert coin. The void is keeping score." },
];
