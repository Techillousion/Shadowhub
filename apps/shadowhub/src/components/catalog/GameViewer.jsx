import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, X } from 'lucide-react';

export default function GameViewer({ name, src, download, downloadName, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[130] flex flex-col bg-[#04030a]/97 backdrop-blur-md"
    >
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] px-4">
        <span className="truncate font-display text-[13px] font-semibold tracking-[0.16em] text-white/85">{name}</span>
        <div className="flex items-center gap-2">
          {download && (
            <a
              href={download}
              download={downloadName}
              className="flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 text-[11px] text-white/70 transition hover:bg-white/[0.06] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" /> Save a copy
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>
      <iframe
        src={src}
        title={name}
        allow="fullscreen; autoplay; gamepad; pointer-lock"
        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-modals allow-forms"
        className="w-full flex-1 border-0 bg-[#07060f]"
      />
    </motion.div>
  );
}