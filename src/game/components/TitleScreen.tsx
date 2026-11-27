import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, Globe } from 'lucide-react';
import type { Language } from '../types/game';
import { UI_TEXT } from '../data/i18n';
import { playClick } from '../utils/soundFx';

interface TitleScreenProps {
  playerName: string;
  language: Language;
  hasExistingProgress: boolean;
  soundMuted: boolean;
  onStart: (name: string) => void;
  onToggleLanguage: (lang: Language) => void;
  onOpenReset: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  playerName,
  language,
  hasExistingProgress,
  soundMuted,
  onStart,
  onToggleLanguage,
  onOpenReset,
}) => {
  const [nameInput, setNameInput] = useState(playerName);
  const t = UI_TEXT[language];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') {
        if (e.key === 'Enter') {
          e.preventDefault();
          playClick(soundMuted);
          onStart(nameInput.trim() || 'Алихан');
        }
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        playClick(soundMuted);
        onStart(nameInput.trim() || 'Алихан');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nameInput, onStart, soundMuted]);

  return (
    <div className="relative flex-1 min-h-0 w-full native-scroll bg-[#0D1B22] text-[#FBF6EC] flex flex-col justify-between">
      {/* Illustrated Key-Art Backdrop */}
      <img
        src="/img/title_aul_keyart.webp"
        alt="Аул Көктал на закате"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center select-none pointer-events-none"
      />
      {/* Measured scrim over the left 40% calm sky negative space for crisp contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(95deg, rgba(16, 33, 40, 0.92) 0%, rgba(16, 33, 40, 0.72) 44%, rgba(16, 33, 40, 0.18) 100%)',
        }}
      />

      {/* Top right language selector only (no website navbar) */}
      <div className="relative z-10 flex items-center justify-end px-6 pt-5 md:px-12">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#18272C]/80 p-1 border border-[#FBF6EC]/15">
          <Globe className="w-3.5 h-3.5 text-amber-300 ml-2 mr-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              playClick(soundMuted);
              onToggleLanguage('ru');
            }}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              language === 'ru'
                ? 'bg-amber-500 text-[#0D1B22]'
                : 'text-[#FBF6EC]/80 hover:text-white'
            }`}
          >
            RU
          </button>
          <button
            type="button"
            onClick={() => {
              playClick(soundMuted);
              onToggleLanguage('kk');
            }}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              language === 'kk'
                ? 'bg-amber-500 text-[#0D1B22]'
                : 'text-[#FBF6EC]/80 hover:text-white'
            }`}
          >
            ҚАЗ
          </button>
        </div>
      </div>

      {/* Main Hero Left-Third Lockup */}
      <main className="relative z-10 flex-1 flex items-center px-6 py-8 md:px-14 lg:px-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-lg w-full"
        >
          {/* Title lockup — same typography as the site (Literata display + mono eyebrow) */}
          <div className="mb-6">
            <div className="flex items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.18em] uppercase text-amber-400 mb-3">
              <span className="h-px w-6 bg-amber-400/70" aria-hidden="true" />
              Тайна аула · 7–9 классы
            </div>
            <h1 className="flex items-center gap-3 text-[#FBF6EC]">
              <svg viewBox="0 0 40 40" className="w-11 h-11 md:w-14 md:h-14 shrink-0 text-[#FBF6EC]" aria-hidden="true">
                <defs>
                  <radialGradient id="tsLens" cx="40%" cy="35%" r="70%">
                    <stop offset="0" stopColor="#ffe3a8" />
                    <stop offset="1" stopColor="#d4923a" />
                  </radialGradient>
                </defs>
                <path d="M27.5 27.5 36 36" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
                <circle cx="17" cy="17" r="13" fill="url(#tsLens)" stroke="currentColor" strokeWidth="2.6" />
                <circle cx="17" cy="17" r="4.2" fill="none" stroke="#5a3510" strokeWidth="1.6" />
                <path d="M17 6.5v6.3M17 21.2v6.3M6.5 17h6.3M21.2 17h6.3" stroke="#5a3510" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              <span
                className="font-display text-[42px] sm:text-5xl md:text-6xl leading-[0.95] font-semibold"
                style={{ fontVariationSettings: "'opsz' 72", letterSpacing: '-0.02em' }}
              >
                Ауыл <em className="italic font-medium text-amber-400">құпиясы</em>
              </span>
            </h1>
          </div>

          <p className="text-sm sm:text-base md:text-lg text-[#FBF6EC]/90 leading-relaxed mb-5 max-w-md">
            Раскрывай загадки современного аула через чтение записок, расписаний,
            чеков и переписок. Здесь побеждает не догадка, а точное доказательство.
          </p>

          {/* Quick 3-Step How to Play Briefing */}
          <div className="grid grid-cols-3 gap-2 mb-5 max-w-md text-left">
            <div className="rounded-xl bg-[#18272C]/85 border border-[#FBF6EC]/15 p-2.5">
              <div className="text-[11px] font-bold text-amber-300 mb-0.5">1. Читай</div>
              <p className="text-[11px] text-[#FBF6EC]/85 leading-snug">
                Отмечай факты маркером в документах
              </p>
            </div>
            <div className="rounded-xl bg-[#18272C]/85 border border-[#FBF6EC]/15 p-2.5">
              <div className="text-[11px] font-bold text-amber-300 mb-0.5">2. Сверяй</div>
              <p className="text-[11px] text-[#FBF6EC]/85 leading-snug">
                Ищи несостыковки во времени и алиби
              </p>
            </div>
            <div className="rounded-xl bg-[#18272C]/85 border border-[#FBF6EC]/15 p-2.5">
              <div className="text-[11px] font-bold text-amber-300 mb-0.5">3. Докажи</div>
              <p className="text-[11px] text-[#FBF6EC]/85 leading-snug">
                Подтверди виновного 2 уликами
              </p>
            </div>
          </div>

          {/* Detective Name Input */}
          <div className="mb-5 max-w-sm">
            <label
              htmlFor="detective-name"
              className="block text-xs font-semibold text-amber-200/90 mb-1.5"
            >
              {t.yourNameLabel}
            </label>
            <input
              id="detective-name"
              type="text"
              maxLength={24}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Алихан"
              className="w-full min-h-[44px] rounded-xl bg-[#18272C]/90 border border-[#FBF6EC]/25 px-4 py-2.5 text-base font-medium text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>

          {/* Primary Start CTA + Optional Reset */}
          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              data-start="true"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                playClick(soundMuted);
                onStart(nameInput.trim() || 'Алихан');
              }}
              className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-b from-[#f6c46e] to-[#d4923a] hover:brightness-105 text-[#1c1206] border border-[#a8661c]/50 font-bold text-base px-7 py-3.5 shadow-[0_10px_30px_-10px_rgba(242,180,90,0.7)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>{hasExistingProgress ? t.continueGame : t.startGame}</span>
            </motion.button>

            {hasExistingProgress && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  playClick(soundMuted);
                  onOpenReset();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#18272C]/85 hover:bg-[#1D3A43] text-[#FBF6EC] font-medium text-sm px-4 py-3.5 border border-[#FBF6EC]/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Начать заново</span>
              </motion.button>
            )}
          </div>
        </motion.div>
      </main>

      {/* Single flat bottom control-hint line */}
      <footer className="relative z-10 px-6 pb-5 md:px-14 lg:px-20 flex flex-wrap items-center justify-between gap-4 text-xs text-[#FBF6EC]/70">
        <span>{t.controlHint} · Enter / Space — Старт</span>
        <span>{t.offlineBadge} · 100% без интернета</span>
      </footer>
    </div>
  );
};
