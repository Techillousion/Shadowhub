import React from 'react';

export default function GameArt({ game, className = '', iconClass = 'h-36 w-36' }) {
  const Icon = game.icon;
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 130% at 18% 0%, ${game.accent}38 0%, transparent 58%), radial-gradient(100% 100% at 92% 102%, ${game.accent2}30 0%, transparent 62%), #07070f`,
      }}
    >
      <div className="absolute inset-0 grid-veil opacity-70" />
      <div
        className="absolute -left-12 -top-16 h-44 w-44 rounded-full blur-3xl"
        style={{ background: game.accent, opacity: 0.32 }}
      />
      <div
        className="absolute -bottom-20 right-2 h-44 w-44 rounded-full blur-3xl"
        style={{ background: game.accent2, opacity: 0.22 }}
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
      {Icon && (
        <Icon
          strokeWidth={1.1}
          className={`absolute -bottom-6 -right-5 transition-transform duration-700 ease-out group-hover:-rotate-6 group-hover:scale-110 ${iconClass}`}
          style={{ color: game.accent, opacity: 0.34, filter: `drop-shadow(0 0 22px ${game.accent})` }}
        />
      )}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: `linear-gradient(115deg, transparent 40%, ${game.accent2} 50%, transparent 60%)`,
          backgroundSize: '260% 100%',
        }}
      />
    </div>
  );
}