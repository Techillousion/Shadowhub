import { AvatarView } from "../AvatarView";
import { motion, AnimatePresence } from "framer-motion";
import { Headphones, Loader2, Mic, MicOff, PhoneOff } from "lucide-react";
import { useVoiceChat } from "../../hooks/useVoiceChat";

export function VoicePanel({ roomId, myEmail, notify }: { roomId: string; myEmail: string; notify: (s: string) => void }) {
  const v = useVoiceChat(roomId, myEmail);
  const join = () => v.join().catch(() => notify("Microphone access was blocked — allow it to use voice."));
  return (
    <div className="border-b border-border bg-secondary/30 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <Headphones size={15} className={v.joined ? "text-primary" : "text-muted-foreground"} />
        <span className="text-sm font-medium">Voice</span>
        {v.joined && <span className="flex items-center gap-1 text-xs text-emerald-400"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Live · {v.people.length}</span>}
        <div className="ml-auto flex gap-2">
          {!v.joined ? (
            <button onClick={join} disabled={v.joining} className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50">
              {v.joining ? <Loader2 size={13} className="animate-spin" /> : <Mic size={13} />} Join voice
            </button>
          ) : (<>
            <button onClick={v.toggleMute} className={"flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs " + (v.muted ? "border-destructive/60 text-destructive" : "border-border")}>
              {v.muted ? <MicOff size={13} /> : <Mic size={13} />} {v.muted ? "Unmute" : "Mute"}
            </button>
            <button onClick={v.leave} className="flex items-center gap-1.5 rounded-lg bg-destructive px-3 py-1.5 text-xs font-semibold text-destructive-foreground"><PhoneOff size={13} /> Leave</button>
          </>)}
        </div>
      </div>
      <AnimatePresence>
        {v.joined && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-wrap gap-3 overflow-hidden pt-3">
            {v.people.map((p) => (
              <div key={p.email} className="flex w-16 flex-col items-center gap-1">
                <div className={"relative grid h-11 w-11 place-items-center rounded-full border-2 bg-background text-xl transition " + (v.speaking[p.email] ? "border-emerald-400 shadow-[0_0_12px_hsl(150_80%_50%/.6)]" : "border-border")}>
                  <span className="h-full w-full overflow-hidden rounded-full grid place-items-center"><AvatarView value={p.avatar} /></span>
                  {p.muted && <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-destructive"><MicOff size={10} /></span>}
                </div>
                <span className="w-full truncate text-center text-[11px] text-muted-foreground">{p.email === myEmail.toLowerCase() ? "You" : p.name}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
