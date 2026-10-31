import React, { useEffect, useRef, useState } from 'react';
import { FolderOpen, Play, Upload, X } from 'lucide-react';

const MAX = 6 * 1024 * 1024;

export default function FileOpener({ onOpen }) {
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const madeUrls = useRef([]);

  useEffect(
    () => () => {
      madeUrls.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );

  const handle = async (file) => {
    setError('');
    if (!file) return;
    if (!/\.(html?|htm)$/i.test(file.name)) {
      setError('That file is not a page. Choose a .html file you downloaded.');
      return;
    }
    if (file.size > MAX) {
      setError('That file is too large to open here (6 MB limit).');
      return;
    }
    const text = await file.text();
    const blob = new Blob([text], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    madeUrls.current.push(url);
    onOpen({ name: file.name, src: url, download: url, downloadName: file.name });
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handle(e.dataTransfer.files?.[0]);
      }}
      className={`rounded-2xl border border-dashed p-7 text-center transition ${
        dragging ? 'border-arcade-cyan/60 bg-arcade-cyan/[0.06]' : 'border-white/12 bg-white/[0.02]'
      }`}
    >
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-arcade-cyan">
        <FolderOpen className="h-5 w-5" />
      </span>
      <h3 className="mt-3 font-display text-[15px] font-semibold text-white">Open a game from your device</h3>
      <p className="mx-auto mt-1 max-w-[360px] text-[12.5px] leading-relaxed text-white/45">
        Downloaded something from the catalog? Drop the .html file here and it runs inside Shadowhub — no extra app needed.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept=".html,.htm"
        className="hidden"
        onChange={(e) => handle(e.target.files?.[0])}
      />

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-arcade-violet to-arcade-cyan px-5 py-2.5 font-display text-[12.5px] font-semibold text-[#07070f] transition hover:scale-[1.02]"
        >
          <Upload className="h-4 w-4" /> Choose a file
        </button>
        <span className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-white/25">
          <Play className="h-3 w-3" /> .html only
        </span>
      </div>

      {error && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-arcade-pink">
          <X className="h-3.5 w-3.5" /> {error}
        </p>
      )}
    </div>
  );
}