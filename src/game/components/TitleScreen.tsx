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
    <div className="relative flex-1 min-h-0 w-full native-scroll bg-[#13252C] text-[#F6F3EC] flex flex-col justify-between">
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
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#183138]/80 p-1 border border-[#F6F3EC]/15">
          <Globe className="w-3.5 h-3.5 text-amber-300 ml-2 mr-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              playClick(soundMuted);
              onToggleLanguage('ru');
            }}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              language === 'ru'
                ? 'bg-amber-500 text-[#13252C]'
                : 'text-[#F6F3EC]/80 hover:text-white'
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
                ? 'bg-amber-500 text-[#13252C]'
                : 'text-[#F6F3EC]/80 hover:text-white'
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
          {/* Bespoke inline SVG Title Emblem */}
          <div className="mb-6">
            <svg
              viewBox="0 0 420 112"
              className="w-full max-w-[390px] h-auto"
              role="img"
              aria-label="Ауыл құпиясы — Тайна аула"
            >
              <g>
                {/* Magnifying glass + traditional diamond emblem */}
                <circle
                  cx="38"
                  cy="44"
                  r="26"
                  fill="#1E3D47"
                  stroke="#F59E0B"
                  strokeWidth="3"
                />
                <polygon
                  points="38,26 51,44 38,62 25,44"
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="2"
                />
                <line
                  x1="57"
                  y1="63"
                  x2="72"
                  y2="78"
                  stroke="#F59E0B"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <text
                  x="86"
                  y="44"
                  fill="#FFFDF8"
                  fontSize="31"
                  fontWeight="700"
                  fontFamily="Bricolage Grotesque, system-ui, sans-serif"
                >
                  АУЫЛ ҚҰПИЯСЫ
                </text>
                <text
                  x="88"
                  y="73"
                  fill="#FCD34D"
                  fontSize="19"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
                >
                  Тайна аула · 7–9 классы
                </text>
              </g>
            </svg>
          </div>

          <p className="text-sm sm:text-base md:text-lg text-[#F6F3EC]/90 leading-relaxed mb-5 max-w-md">
            Раскрывай загадки современного аула через чтение записок, расписаний,
            чеков и переписок. Здесь побеждает не догадка, а точное доказательство.
          </p>

          {/* Quick 3-Step How to Play Briefing */}
          <div className="grid grid-cols-3 gap-2 mb-5 max-w-md text-left">
            <div className="rounded-xl bg-[#183138]/85 border border-[#F6F3EC]/15 p-2.5">
              <div className="text-[11px] font-bold text-amber-300 mb-0.5">1. Читай</div>
              <p className="text-[11px] text-[#F6F3EC]/85 leading-snug">
                Отмечай факты маркером в документах
              </p>
            </div>
            <div className="rounded-xl bg-[#183138]/85 border border-[#F6F3EC]/15 p-2.5">
              <div className="text-[11px] font-bold text-amber-300 mb-0.5">2. Сверяй</div>
              <p className="text-[11px] text-[#F6F3EC]/85 leading-snug">
                Ищи несостыковки во времени и алиби
              </p>
            </div>
            <div className="rounded-xl bg-[#183138]/85 border border-[#F6F3EC]/15 p-2.5">
              <div className="text-[11px] font-bold text-amber-300 mb-0.5">3. Докажи</div>
              <p className="text-[11px] text-[#F6F3EC]/85 leading-snug">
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
              className="w-full min-h-[44px] rounded-xl bg-[#183138]/90 border border-[#F6F3EC]/25 px-4 py-2.5 text-base font-medium text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400 transition-colors"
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
              className="inline-flex items-center gap-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#13252C] font-bold text-base px-6 py-3.5 shadow-lg shadow-amber-950/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
                className="inline-flex items-center gap-2 rounded-xl bg-[#183138]/85 hover:bg-[#234752] text-[#F6F3EC] font-medium text-sm px-4 py-3.5 border border-[#F6F3EC]/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Начать заново</span>
              </motion.button>
            )}
          </div>
        </motion.div>
      </main>

      {/* Single flat bottom control-hint line */}
      <footer className="relative z-10 px-6 pb-5 md:px-14 lg:px-20 flex flex-wrap items-center justify-between gap-4 text-xs text-[#F6F3EC]/70">
        <span>{t.controlHint} · Enter / Space — Старт</span>
        <span>{t.offlineBadge} · 100% без интернета</span>
      </footer>
    </div>
  );
};
