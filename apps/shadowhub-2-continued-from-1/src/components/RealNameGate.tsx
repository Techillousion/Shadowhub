import { useState } from "react";
import { motion } from "framer-motion";
import { setRealName } from "zitejs/api";
import { ScanFace, Loader2, ShieldCheck } from "lucide-react";
import { Logo } from "./Brand";

export function RealNameGate({ googleName, onDone }: { googleName: string; onDone: () => void }) {
  const [name, setName] = useState(googleName);
  const [reasons, setReasons] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true); setReasons([]);
    try { const r = await setRealName({ realName: name }); if (r.ok) onDone(); else setReasons(r.reasons); }
    catch (e) { console.error(e); setReasons(["Something went wrong — try again."]); } finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-[150] grid place-items-center bg-background p-4">
      <div className="aurora" /><div className="grid-veil" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md rounded-3xl border border-primary/30 bg-card/90 p-7 backdrop-blur-xl">
        <Logo size={44} />
        <h1 className="mt-4 font-display text-2xl font-bold">One last step</h1>
        <p className="mt-1 text-sm text-muted-foreground">Enter your real first and last name. Our name scanner rejects nicknames and checks it against your Google account. Only admins can see it — everyone else sees your display name.</p>
        <label className="mt-5 block text-xs text-muted-foreground">Real name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="First Last" className="mt-1 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
        {googleName && <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck size={13} className="text-primary" /> From your Google account: {googleName}</p>}
        {reasons.length > 0 && <ul className="mt-3 space-y-1 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">{reasons.map((r) => <li key={r}>• {r}</li>)}</ul>}
        <button onClick={submit} disabled={busy || !name.trim()} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {busy ? <><Loader2 size={15} className="animate-spin" /> Scanning name…</> : <><ScanFace size={15} /> Verify & continue</>}
        </button>
      </motion.div>
    </div>
  );
}
