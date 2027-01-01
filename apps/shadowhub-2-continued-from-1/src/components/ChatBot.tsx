import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { askBot } from "zitejs/api";
import { Bot, Loader2, Send, Trash2 } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };
const KEY = "shadowhub-bot-chat";
const STARTERS = ["Explain recursion with an example", "Help me debug a JavaScript error", "Quiz me on photosynthesis", "Ideas for a small game to code"];

export function ChatBot() {
  const [msgs, setMsgs] = useState<Msg[]>(() => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(msgs.slice(-60))); end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  const send = async (q: string) => {
    q = q.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next); setText(""); setBusy(true);
    try {
      const r = await askBot({ messages: next });
      setMsgs((m) => [...m, { role: "assistant", content: r.answer }]);
    } catch (e) {
      console.error(e);
      setMsgs((m) => [...m, { role: "assistant", content: "Something went wrong — try again in a moment." }]);
    } finally { setBusy(false); }
  };

  return (
    <div className="flex h-[calc(100vh-190px)] min-h-[480px] flex-col rounded-2xl border border-border bg-card fadeup">
      <div className="flex items-center justify-between border-b border-border p-4">
        <div className="flex items-center gap-2"><Bot size={18} className="text-primary" /><b className="font-display">Shade AI</b><span className="text-xs text-muted-foreground">· ask anything</span></div>
        {msgs.length > 0 && <button onClick={() => setMsgs([])} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><Trash2 size={13} /> New chat</button>}
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {msgs.length === 0 && (
          <div className="mx-auto max-w-lg pt-10 text-center">
            <Bot className="mx-auto text-primary" size={36} />
            <h3 className="mt-3 font-display text-xl font-semibold">How can I help?</h3>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {STARTERS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-xl border border-border bg-background p-3 text-left text-sm hover:bg-secondary">{s}</button>)}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={"max-w-[85%] rounded-2xl px-4 py-3 text-sm " + (m.role === "user" ? "ml-auto bg-primary/20" : "bg-secondary")}>
            {m.role === "user" ? <p className="whitespace-pre-wrap">{m.content}</p>
              : <div className="prose prose-sm prose-invert max-w-none prose-pre:bg-background"><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown></div>}
          </div>
        ))}
        {busy && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={14} className="animate-spin" /> Shade is thinking…</div>}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 border-t border-border p-3">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); } }}
          placeholder="Message Shade AI…" className="min-w-0 flex-1 resize-none rounded-xl border border-border bg-background p-3 text-sm outline-none" />
        <button disabled={busy || !text.trim()} className="grid w-12 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-50"><Send size={16} /></button>
      </form>
    </div>
  );
}
