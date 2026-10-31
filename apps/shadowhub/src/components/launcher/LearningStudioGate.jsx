import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Lock, X } from 'lucide-react';
import { STUDIO_PASSWORD, openStudio } from '@/lib/studio';

export default function LearningStudioGate({ onClose }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    if (value.trim().toLowerCase() === STUDIO_PASSWORD) {
      openStudio();
      onClose();
    } else {
      setError(true);
      setValue('');
      inputRef.current?.focus();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#05050d]/80 px-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="relative w-full max-w-[400px] overflow-hidden rounded-3xl border border-white/12 bg-[#0a0a17] p-7 noise"
      >
        <div className="absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-arcade-lime/25 blur-[70px]" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/50 transition hover:bg-white/5 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-arcade-lime to-arcade-amber text-[#07070f] shadow-[0_0_30px_-8px_rgba(185,255,91,0.9)]">
            <BookOpen className="h-6 w-6" />
          </span>
          <h2 className="mt-5 font-display text-xl font-semibold text-white">Complete Learning Studio</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">
            Enter the access key to open the studio workspace.
          </p>

          <form onSubmit={submit} className="mt-5">
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
              <input
                ref={inputRef}
                type="password"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setError(false);
                }}
                placeholder="Access key"
                className={`h-11 w-full rounded-xl border bg-white/[0.04] pl-10 pr-3 text-[14px] text-white placeholder:text-white/30 outline-none transition ${
                  error ? 'border-arcade-pink/70 focus:border-arcade-pink' : 'border-white/12 focus:border-arcade-lime/60'
                }`}
              />
            </div>
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-2 text-[12px] text-arcade-pink"
                >
                  Incorrect key — try again.
                </motion.p>
              )}
            </AnimatePresence>
            <button
              type="submit"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-arcade-lime to-arcade-amber px-6 py-3 font-display text-sm font-semibold text-[#07070f] transition hover:scale-[1.02]"
            >
              Open studio
            </button>
          </form>

          <p className="mono mt-5 text-center text-[10px] uppercase tracking-[0.2em] text-white/25">
            Press P anywhere for instant cover · type the key to exit
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}