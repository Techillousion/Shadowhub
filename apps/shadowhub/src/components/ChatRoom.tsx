import { useCallback, useEffect, useRef, useState } from "react";
import { listChatMessages, sendChatMessage, ListChatMessagesOutputType } from "zitejs/api";
import { Hash, Loader2, Send } from "lucide-react";

const CHANNELS = [
  { id: "general", desc: "Hang out and say hi" },
  { id: "gaming", desc: "Scores, tips and game talk" },
  { id: "coding", desc: "Code help and projects" },
  { id: "homework", desc: "Study together" },
  { id: "memes", desc: "Keep it friendly" },
];
type M = ListChatMessagesOutputType["messages"][0];

export function ChatRoom({ myEmail }: { myEmail: string }) {
  const [channel, setChannel] = useState("general");
  const [msgs, setMsgs] = useState<M[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const lastId = useRef("");

  const load = useCallback(async (ch: string) => {
    try { const r = await listChatMessages({ channel: ch }); setMsgs(r.messages); } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    setLoading(true); setMsgs([]); load(channel);
    const t = window.setInterval(() => load(channel), 3000);
    return () => window.clearInterval(t);
  }, [channel, load]);

  useEffect(() => {
    const id = msgs[msgs.length - 1]?.id || "";
    if (id !== lastId.current) { lastId.current = id; end.current?.scrollIntoView({ behavior: "smooth" }); }
  }, [msgs]);

  const send = async () => {
    const m = text.trim();
    if (!m || sending) return;
    setSending(true); setText("");
    try { await sendChatMessage({ channel, message: m }); await load(channel); }
    catch (e) { console.error(e); setText(m); }
    finally { setSending(false); }
  };

  const fmt = (s: string) => s ? new Date(s).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";

  return (
    <div className="grid h-[calc(100vh-190px)] min-h-[480px] overflow-hidden rounded-2xl border border-border bg-card fadeup md:grid-cols-[210px_1fr]">
      <aside className="border-b border-border bg-background/40 p-3 md:border-b-0 md:border-r">
        <div className="px-2 pb-2 font-mono text-[10px] uppercase tracking-[.25em] text-muted-foreground">Channels</div>
        <div className="flex gap-1 overflow-x-auto md:block md:space-y-0.5">
          {CHANNELS.map((c) => (
            <button key={c.id} onClick={() => setChannel(c.id)} className={"flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm transition md:w-full " + (channel === c.id ? "bg-primary/20 text-foreground" : "text-muted-foreground hover:bg-secondary")}>
              <Hash size={15} />{c.id}
            </button>
          ))}
        </div>
      </aside>
      <section className="flex min-h-0 flex-col">
        <div className="flex items-center gap-2 border-b border-border p-4"><Hash size={17} className="text-primary" /><b>{channel}</b><span className="text-xs text-muted-foreground">· {CHANNELS.find((c) => c.id === channel)?.desc}</span></div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {loading && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={14} className="animate-spin" /> Loading…</div>}
          {!loading && msgs.length === 0 && <div className="pt-10 text-center text-sm text-muted-foreground">No messages in #{channel} yet — start the conversation!</div>}
          {msgs.map((m) => (
            <div key={m.id} className="flex gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-background text-lg">{m.authorAvatar}</div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2"><b className={"text-sm " + (m.authorEmail === myEmail ? "text-primary" : "")}>{m.authorName}</b><span className="text-[11px] text-muted-foreground">{fmt(m.sentAt)}</span></div>
                <p className="whitespace-pre-wrap break-words text-sm text-foreground/90">{m.message}</p>
              </div>
            </div>
          ))}
          <div ref={end} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t border-border p-3">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder={`Message #${channel}`} className="min-w-0 flex-1 rounded-xl border border-border bg-background p-3 text-sm outline-none" />
          <button disabled={sending || !text.trim()} className="grid w-12 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-50">{sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}</button>
        </form>
      </section>
    </div>
  );
}
