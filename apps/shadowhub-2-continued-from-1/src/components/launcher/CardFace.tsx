import type { Card } from "./cards";
import type { CSSProperties } from "react";

export function CardFace({ card, onClick, preview }: { card: Card; onClick?: () => void; preview?: boolean }) {
  const vars = { "--c": card.color, "--spd": `${2.4 / card.speed}s`, "--int": card.intensity } as CSSProperties;
  return (
    <button onClick={onClick} style={vars} className={`lc-card lc-${card.theme} group relative h-28 w-full overflow-hidden rounded-lg border text-left ${preview ? "" : "sm:h-32"}`}>
      <div className="lc-fx" />
      {card.theme === "flames" && <div className="lc-flames">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ right: `${i * 9}%`, animationDelay: `${i * 0.17}s` }} />)}</div>}
      {card.theme === "lightning" && <svg className="lc-bolt" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M60 0 L40 45 L55 45 L30 100" /></svg>}
      {card.theme === "particles" && <div className="lc-parts">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.4}s` }} />)}</div>}
      <div className="relative z-10 flex h-full flex-col justify-center px-6">
        <span className="font-mono text-[10px] uppercase tracking-[.3em] text-white/50">{card.versions.length ? `${card.versions.length} version${card.versions.length > 1 ? "s" : ""}` : card.id === "shadowhub" ? "Main hub" : "Link not set"}</span>
        <span className="lc-name mt-1 text-3xl font-black tracking-tight text-white" data-text={card.name}>{card.name}</span>
      </div>
    </button>
  );
}
