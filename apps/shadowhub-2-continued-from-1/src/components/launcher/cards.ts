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
