import React from "react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="grid-veil pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-arcade-violet/25 blur-[110px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-arcade-cyan/20 blur-[110px]" />

      <div className="relative w-full max-w-md">
        <div className="mb-9 flex flex-col items-center text-center">
          <div className="flex items-center gap-3">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-arcade-violet to-arcade-cyan shadow-[0_0_30px_-8px_rgba(139,92,255,0.95)]">
              <span className="font-display text-base font-bold text-[#07070f]">N</span>
              <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/30" />
            </span>
            <span className="text-left leading-none">
              <span className="block font-display text-[13px] font-semibold tracking-[0.26em] text-white">SHADOW</span>
              <span className="mt-1 block text-[9px] tracking-[0.4em] text-white/35">ARCADE</span>
            </span>
          </div>

          <div className="mt-8 flex items-center gap-2">
            {Icon && (
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05]">
                <Icon className="h-4 w-4 text-arcade-cyan" aria-hidden="true" />
              </span>
            )}
            <h1 className="font-display text-[26px] font-semibold tracking-tight text-white">{title}</h1>
          </div>
          {subtitle && <p className="mt-2 text-[13.5px] text-white/45">{subtitle}</p>}
        </div>

        <div className="noise relative overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.035] p-6 shadow-[0_40px_90px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-8">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          {children}
        </div>

        {footer && <p className="mt-6 text-center text-[13px] text-white/40">{footer}</p>}

        <p className="mono mt-8 text-center text-[9px] uppercase tracking-[0.34em] text-white/20">
          Progress syncs to your account
        </p>
      </div>
    </div>
  );
}