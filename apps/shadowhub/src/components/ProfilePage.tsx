import { useState } from "react";
import { motion } from "framer-motion";
import { saveProfile } from "zitejs/api";
import { logout } from "zitejs/auth";
import { User, Palette, Shield, LogOut, Trophy, Check, Loader2, BarChart3, Clock, Gamepad2, Flame } from "lucide-react";
import { ProfileStats } from "./ProfileStats";

export const ACCENTS: { id: string; name: string; hsl: string }[] = [
  { id: "accent-violet", name: "Violet", hsl: "265 95% 68%" },
  { id: "accent-cyan", name: "Cyan", hsl: "190 100% 55%" },
  { id: "accent-pink", name: "Pink", hsl: "312 100% 65%" },
  { id: "accent-lime", name: "Lime", hsl: "155 75% 43%" },
];
export const BANNERS = ["from-primary/50 to-accent/30", "from-destructive/50 to-primary/30", "from-accent/50 to-secondary", "from-secondary to-primary/50", "from-primary to-background"];
export function applyAccent(id?: string) {
  const a = ACCENTS.find((x) => x.id === id) || ACCENTS[0];
  document.documentElement.style.setProperty("--primary", a.hsl);
}
const AVATARS = ["🌑", "🦊", "👾", "🛸", "🐉", "⚡", "🔮", "🌸", "🤖", "🎮", "🦅", "💀"];

type Props = { profile: any; email: string; level: number; levelProg: number; runs: any[]; progress: any[]; inventory: string[]; onSaved: () => Promise<void>; notify: (s: string) => void };

export function ProfilePage({ profile, email, level, levelProg, runs, progress, inventory, onSaved, notify }: Props) {
  const equipped = (() => { try { return JSON.parse(profile?.equippedJson || "{}"); } catch { return {}; } })();
  const [tab, setTab] = useState<"profile" | "stats" | "look" | "account">("profile");
  const [name, setName] = useState(profile?.displayName || "Pilot");
  const [tagline, setTagline] = useState(profile?.tagline || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [avatar, setAvatar] = useState(profile?.avatar || "🌑");
  const [banner, setBanner] = useState(profile?.banner || BANNERS[0]);
  const [accent, setAccent] = useState(equipped.accent || "accent-violet");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim()) return notify("Display name can't be empty.");
    setSaving(true);
    try { await saveProfile({ displayName: name.trim().slice(0, 30), tagline: tagline.slice(0, 80), bio, avatar, banner, equippedJson: JSON.stringify({ ...equipped, accent }) }); await onSaved(); notify("Profile saved."); }
    catch (e) { console.error(e); notify("Could not save profile."); } finally { setSaving(false); }
  };
  const inp = "mt-1 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary";
  const TABS = [["profile", "Profile", User], ["stats", "Stats", BarChart3], ["look", "Appearance", Palette], ["account", "Account", Shield]] as const;

  return (
    <div className="space-y-5 fadeup">
      <div className="overflow-hidden rounded-3xl border border-border bg-card">
        <div className={"h-32 bg-gradient-to-br " + banner} />
        <div className="-mt-12 flex flex-wrap items-end gap-4 px-6 pb-5">
          <motion.div whileHover={{ scale: 1.05, rotate: -4 }} className="grid h-24 w-24 place-items-center rounded-full border-4 border-card bg-background text-5xl pulse-glow">{avatar}</motion.div>
          <div className="min-w-0 flex-1"><h2 className="font-display text-2xl font-bold">{name || "Pilot"}</h2><p className="text-sm text-muted-foreground">{tagline}</p>{profile?.bio && <p className="mt-1 max-w-xl text-xs text-muted-foreground/80 line-clamp-2">{profile.bio}</p>}</div>
          <div className="w-44 text-xs text-muted-foreground"><div className="flex justify-between"><span>Level {level}</span><span>{level + 1}</span></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-background"><motion.div className="h-full bg-primary" initial={{ width: 0 }} animate={{ width: `${levelProg * 100}%` }} /></div></div>
        </div>
      </div>

      <div className="flex gap-1 rounded-xl border border-border bg-card p-1">
        {TABS.map(([id, label, I]) => (
          <button key={id} onClick={() => setTab(id)} className="relative flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm">
            {tab === id && <motion.span layoutId="ptab" className="absolute inset-0 rounded-lg bg-primary/20" />}<I size={15} className="relative" /><span className="relative">{label}</span>
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted-foreground">Display name<input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} className={inp} /></label>
            <label className="text-xs text-muted-foreground">Tagline<input value={tagline} maxLength={80} onChange={(e) => setTagline(e.target.value)} className={inp} /></label>
          </div>
          <label className="mt-4 block text-xs text-muted-foreground">Bio<textarea value={bio} maxLength={500} rows={3} onChange={(e) => setBio(e.target.value)} placeholder="Tell people about yourself…" className={inp} /></label>
          <div className="mt-4 text-xs text-muted-foreground">Avatar</div>
          <div className="mt-2 flex flex-wrap gap-2">{AVATARS.map((a) => <motion.button whileTap={{ scale: 0.9 }} key={a} onClick={() => setAvatar(a)} className={"grid h-11 w-11 place-items-center rounded-xl border text-xl " + (avatar === a ? "border-primary bg-primary/15" : "border-border bg-background hover:bg-secondary")}>{a}</motion.button>)}</div>
        </div>
      )}

      {tab === "stats" && <ProfileStats progress={progress} runs={runs} tokens={profile?.tokens || 0} level={level} icons={{ Clock, Gamepad2, Flame, Trophy }} />}

      {tab === "look" && (
        <div className="space-y-5 rounded-2xl border border-border bg-card p-6">
          <div><div className="text-xs text-muted-foreground">Banner</div>
            <div className="mt-2 grid grid-cols-5 gap-2">{BANNERS.map((b) => <button key={b} onClick={() => setBanner(b)} className={"relative h-14 rounded-xl bg-gradient-to-br " + b + (banner === b ? " ring-2 ring-primary" : "")}>{banner === b && <Check size={16} className="absolute right-1.5 top-1.5" />}</button>)}</div>
          </div>
          <div><div className="text-xs text-muted-foreground">Accent color <span className="opacity-70">(unlock more in the Store)</span></div>
            <div className="mt-2 flex flex-wrap gap-2">{ACCENTS.map((a) => {
              const owned = a.id === "accent-violet" || inventory.includes(a.id);
              return <button key={a.id} disabled={!owned} onClick={() => { setAccent(a.id); applyAccent(a.id); }} className={"flex items-center gap-2 rounded-xl border px-3 py-2 text-sm disabled:opacity-40 " + (accent === a.id ? "border-primary bg-primary/10" : "border-border")}><span className="h-4 w-4 rounded-full" style={{ background: `hsl(${a.hsl})` }} />{a.name}{!owned && " 🔒"}</button>;
            })}</div>
          </div>
        </div>
      )}

      {tab === "account" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-display font-semibold">Account</h3>
            <div className="mt-3 text-xs text-muted-foreground">Signed in as</div><div className="break-all text-sm">{email}</div>
            <div className="mt-3 text-xs text-muted-foreground">Member since</div><div className="text-sm">{profile?.createdDate ? new Date(profile.createdDate).toLocaleDateString() : "—"}</div>
            <p className="mt-4 text-xs text-muted-foreground">Your progress is tied to this email. Sign in with the same email on any device.</p>
            <button onClick={() => logout()} className="mt-4 flex items-center gap-1.5 rounded-xl border border-destructive/50 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10"><LogOut size={15} /> Sign out</button>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-display font-semibold">Recent runs</h3>
            {runs.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No runs yet.</p> : runs.slice(0, 8).map((r) => (
              <div key={r.id} className="flex items-center justify-between border-b border-border py-2.5 text-sm last:border-0"><span className="flex items-center gap-2">{r.won && <Trophy size={13} className="text-primary" />}{r.gameName || r.gameId}</span><span className="text-muted-foreground">{(r.score || 0).toLocaleString()} pts</span></div>
            ))}
          </div>
        </div>
      )}

      {(tab === "profile" || tab === "look") && <button onClick={save} disabled={saving} className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving && <Loader2 size={15} className="animate-spin" />} Save changes</button>}
    </div>
  );
}
