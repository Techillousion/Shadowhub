import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { listRooms, createRoom, joinRoom, leaveRoom, adminListRooms, ListRoomsOutputType, AdminListRoomsOutputType } from "zitejs/api";
import { ShieldAlert } from "lucide-react";
import { LogOut, Plus, X } from "lucide-react";

export type Room = ListRoomsOutputType["rooms"][0];
const ICONS = ["💬", "🎮", "🔥", "👾", "🧪", "📚", "🎧", "🦊", "⚡", "🌙"];

export function RoomRail({ current, onSelect, notify }: { current: Room | null; onSelect: (r: Room | null) => void; notify: (s: string) => void }) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => { try { const r = await listRooms({}); setRooms(r.rooms); return r.rooms; } catch (e) { console.error(e); return []; } }, []);
  useEffect(() => { load(); }, [load]);

  const leave = async () => {
    if (!current) return;
    try { await leaveRoom({ id: current.id }); onSelect(null); await load(); notify(current.isOwner ? "Room deleted." : "Left room."); } catch { notify("Could not leave."); }
  };

  const Pill = ({ active, label, icon, onClick }: { active: boolean; label: string; icon: string; onClick: () => void }) => (
    <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} onClick={onClick} title={label}
      className={"relative grid h-12 w-12 place-items-center text-xl transition-all " + (active ? "rounded-2xl bg-primary/30 ring-2 ring-primary" : "rounded-3xl bg-secondary hover:rounded-2xl")}>
      {active && <motion.span layoutId="rail-dot" className="absolute -left-2.5 h-8 w-1 rounded-r bg-primary" />}{icon}
    </motion.button>
  );

  return (
    <>
      <aside className="flex w-[72px] shrink-0 flex-col items-center gap-2 overflow-y-auto border-r border-border bg-background/50 py-3">
        <Pill active={!current} label="Global" icon="🌐" onClick={() => onSelect(null)} />
        <div className="my-1 h-px w-8 bg-border" />
        {rooms.map((r) => <Pill key={r.id} active={current?.id === r.id} label={r.name} icon={r.icon} onClick={() => onSelect(r)} />)}
        <motion.button whileHover={{ scale: 1.08, rotate: 90 }} onClick={() => setOpen(true)} title="Create or join a room" className="grid h-12 w-12 place-items-center rounded-3xl border border-dashed border-primary/50 text-primary hover:rounded-2xl"><Plus size={20} /></motion.button>
        {current && <button onClick={leave} title={current.isOwner ? "Delete room" : "Leave room"} className="mt-auto grid h-10 w-10 place-items-center rounded-xl text-muted-foreground hover:text-destructive"><LogOut size={16} /></button>}
      </aside>
      {open && <RoomDialog onClose={() => setOpen(false)} onDone={async (id) => { setOpen(false); const list = await load(); const r = list.find((x) => x.id === id); if (r) onSelect(r); }} notify={notify} />}
    </>
  );
}

function RoomDialog({ onClose, onDone, notify }: { onClose: () => void; onDone: (id: string) => void; notify: (s: string) => void }) {
  const [name, setName] = useState(""), [icon, setIcon] = useState("💬"), [code, setCode] = useState(""), [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<string>) => { setBusy(true); try { onDone(await fn()); } catch (e: any) { notify(e?.message || "Something went wrong."); } finally { setBusy(false); } };
  const inp = "w-full rounded-xl border border-border bg-background p-3 text-sm outline-none";
  const [all, setAll] = useState<AdminListRoomsOutputType["rooms"] | null>(null);
  useEffect(() => { adminListRooms({}).then((r) => setAll(r.rooms)).catch(() => setAll(null)); }, []);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.92, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between"><h3 className="font-display text-lg font-semibold">Rooms</h3><button onClick={onClose}><X size={16} /></button></div>
        {all && (
          <div className="mt-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary"><ShieldAlert size={13} /> All chats (admin)</div>
            <div className="mt-2 max-h-52 space-y-1 overflow-y-auto">
              {all.length === 0 && <p className="text-xs text-muted-foreground">No rooms exist yet.</p>}
              {all.map((r) => (
                <button key={r.id} disabled={busy} onClick={() => run(async () => { const j = await joinRoom({ code: r.joinCode }); return j.id; })} className="flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-secondary">
                  <span>{r.icon}</span><span className="flex-1 truncate">{r.name}</span><span className="text-xs text-muted-foreground">{r.memberCount} · {r.joined ? "joined" : "open"}</span>
                </button>
              ))}
            </div>
            <div className="my-5 h-px bg-border" />
          </div>
        )}
        <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Join with a code</div>
        <div className="mt-2 flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} placeholder="ABC123" className={inp + " font-mono tracking-[.3em]"} />
          <button disabled={busy || code.length < 6} onClick={() => run(async () => { const r = await joinRoom({ code }); notify(`Joined ${r.name}!`); return r.id; })} className="rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">Join</button>
        </div>
        <div className="my-5 h-px bg-border" />
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Create a private room</div>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Room name" className={inp + " mt-2"} />
        <div className="mt-2 flex flex-wrap gap-1.5">{ICONS.map((i) => <button key={i} onClick={() => setIcon(i)} className={"grid h-9 w-9 place-items-center rounded-lg border text-lg " + (icon === i ? "border-primary bg-primary/15" : "border-border")}>{i}</button>)}</div>
        <button disabled={busy || !name.trim()} onClick={() => run(async () => { const r = await createRoom({ name, icon }); notify(`Room created — code ${r.joinCode}`); return r.id; })} className="mt-4 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">Create room</button>
      </motion.div>
    </div>
  );
}
