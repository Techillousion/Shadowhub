import { useRef, useState } from "react";
import { useUpload } from "zitejs/upload";
import { EyeOff, Loader2, Mic, Send, Square } from "lucide-react";

export function Composer({ placeholder, onSend, notify }: { placeholder: string; onSend: (m: string, spoiler: boolean, voice: string) => Promise<void>; notify: (s: string) => void }) {
  const { upload } = useUpload();
  const [text, setText] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const rec = useRef<MediaRecorder | null>(null);

  const submit = async () => {
    const m = text.trim();
    if (!m || busy) return;
    setBusy(true); setText("");
    try { await onSend(m, spoiler, ""); setSpoiler(false); } catch (e) { console.error(e); setText(m); notify((e as any)?.userFacingMessage || (e as any)?.message || "Could not send."); }
    finally { setBusy(false); }
  };

  const toggleRecord = async () => {
    if (recording) { rec.current?.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false); setBusy(true);
        try {
          const blob = new Blob(chunks, { type: r.mimeType || "audio/webm" });
          const ext = (r.mimeType || "").includes("mp4") ? "m4a" : "webm";
          const { url } = await upload(blob, `voice-${Date.now()}.${ext}`);
          await onSend("", false, url);
        } catch (e) { console.error(e); notify("Could not send voice message."); }
        finally { setBusy(false); }
      };
      rec.current = r; r.start(); setRecording(true);
    } catch { notify("Microphone access was blocked."); }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex items-center gap-2 border-t border-border p-3">
      <button type="button" onClick={() => setSpoiler((s) => !s)} title="Blur this message (spoiler)" className={"grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition " + (spoiler ? "border-primary bg-primary/20 text-primary" : "border-border text-muted-foreground hover:bg-secondary")}><EyeOff size={16} /></button>
      {recording
        ? <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-destructive/50 bg-destructive/10 px-3 text-sm text-destructive"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-destructive" /> Recording… tap stop to send</div>
        : <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder={spoiler ? "Blurred message…" : placeholder} className={"h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm outline-none transition " + (spoiler ? "italic" : "")} />}
      <button type="button" onClick={toggleRecord} disabled={busy} title="Voice message" className={"grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition disabled:opacity-50 " + (recording ? "border-destructive bg-destructive text-destructive-foreground" : "border-border text-muted-foreground hover:bg-secondary")}>{recording ? <Square size={15} /> : <Mic size={16} />}</button>
      {!recording && <button disabled={busy || !text.trim()} className="grid h-11 w-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-50">{busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}</button>}
    </form>
  );
}
