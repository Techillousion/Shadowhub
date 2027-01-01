import { AvatarView } from "./AvatarView";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { listChatMessages, sendChatMessage, deleteChatMessage, ListChatMessagesOutputType } from "zitejs/api";
import { Loader2, Trash2 } from "lucide-react";
import { Composer } from "./chat/Composer";
import { RoomRail, Room } from "./chat/RoomRail";
import { VoicePanel } from "./chat/VoicePanel";

type M = ListChatMessagesOutputType["messages"][0];

export function ChatRoom({ myEmail, notify, isAdmin = false }: { myEmail: string; notify: (s: string) => void; isAdmin?: boolean }) {
  const [room, setRoom] = useState<Room | null>(null);
  const roomId = room?.id || "global";
  const [msgs, setMsgs] = useState<M[]>([]);
  const [loading, setLoading] = useState(true);
  const end = useRef<HTMLDivElement>(null);
  const lastId = useRef("");

  const load = useCallback(async (id: string) => {
    try { const r = await listChatMessages({ roomId: id }); setMsgs(r.messages); } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    setLoading(true); setMsgs([]); load(roomId);
    const t = window.setInterval(() => load(roomId), 3000);
    return () => window.clearInterval(t);
  }, [roomId, load]);

  useEffect(() => {
    const id = msgs[msgs.length - 1]?.id || "";
    if (id !== lastId.current) { lastId.current = id; end.current?.scrollIntoView({ behavior: "smooth" }); }
  }, [msgs]);

  const send = async (message: string, isSpoiler: boolean, voiceUrl: string) => {
    await sendChatMessage({ roomId, message, isSpoiler, voiceUrl });
    await load(roomId);
  };

  const del = async (id: string) => {
    setMsgs((m) => m.filter((x) => x.id !== id));
    try { await deleteChatMessage({ id }); } catch (e: any) { notify(e?.message || "Could not delete."); load(roomId); }
  };

  return (
    <div className="flex h-[calc(100vh-190px)] min-h-[480px] overflow-hidden rounded-2xl border border-border bg-card fadeup">
      <RoomRail current={room} onSelect={setRoom} notify={notify} />
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-border p-4">
          <span className="text-xl">{room ? room.icon : "🌐"}</span>
          <div className="min-w-0">
            <b className="font-display">{room ? room.name : "Global"}</b>
            <div className="text-xs text-muted-foreground">{room ? `${room.memberCount} members · code ${room.joinCode}` : "Everyone on Shadowhub"}</div>
          </div>
          {room && <button onClick={() => { navigator.clipboard.writeText(room.joinCode); notify("Room code copied."); }} className="ml-auto rounded-lg border border-border px-3 py-1.5 font-mono text-xs hover:bg-secondary">Copy code</button>}
        </div>
        <VoicePanel key={roomId} roomId={roomId} myEmail={myEmail} notify={notify} />
        <div className="flex-1 space-y-1 overflow-y-auto p-4">
          {loading && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={14} className="animate-spin" /> Loading…</div>}
          {!loading && msgs.length === 0 && <div className="pt-12 text-center text-sm text-muted-foreground">No messages yet — say something!</div>}
          <AnimatePresence initial={false}>
            {msgs.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="group relative flex gap-3 rounded-lg px-2 py-1.5 hover:bg-secondary/40">
                {(isAdmin || m.authorEmail === myEmail.toLowerCase()) && <button onClick={() => del(m.id)} title="Delete message" className="absolute right-2 top-1.5 hidden text-muted-foreground hover:text-destructive group-hover:block"><Trash2 size={14} /></button>}
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-background overflow-hidden text-lg"><AvatarView value={m.authorAvatar} /></div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2"><b className={"text-sm " + (m.authorEmail === myEmail.toLowerCase() ? "text-primary" : "")}>{m.authorName}</b><span className="text-[11px] text-muted-foreground">{m.sentAt && new Date(m.sentAt).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span></div>
                  {m.message && (m.isSpoiler ? <Spoiler text={m.message} /> : <p className="whitespace-pre-wrap break-words text-sm text-foreground/90">{m.message}</p>)}
                  {m.voiceUrl && <audio controls src={m.voiceUrl} className="mt-1 h-9 max-w-full" />}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={end} />
        </div>
        <Composer placeholder={`Message ${room ? room.name : "Global"}${room?.isOwner ? " — type /help for host commands" : ""}`} onSend={send} notify={notify} />
      </section>
    </div>
  );
}

function Spoiler({ text }: { text: string }) {
  const [shown, setShown] = useState(false);
  return (
    <button onClick={() => setShown((s) => !s)} title={shown ? "Hide" : "Click to reveal"} className="block text-left">
      <p className={"whitespace-pre-wrap break-words rounded px-1 text-sm transition-all duration-300 " + (shown ? "bg-secondary/60" : "select-none bg-secondary blur-[5px]")}>{text}</p>
    </button>
  );
}
