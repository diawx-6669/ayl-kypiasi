import React from 'react';
import { motion } from 'motion/react';
import {
  Archive,
  BookOpenCheck,
  Brain,
  Eye,
  Flame,
  GraduationCap,
  HelpCircle,
  Map as MapIcon,
  RotateCcw,
  Compass,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppScreen, PlayerSaveData } from '../types/game';
import { UI_TEXT } from '../data/i18n';
import { playClick } from '../utils/soundFx';

interface GameHudProps {
  saveData: PlayerSaveData;
  activeScreen: AppScreen;
  activeCaseNumber: number;
  onNavigate: (screen: AppScreen) => void;
  onToggleMute: () => void;
  onOpenHelp: () => void;
  onOpenReset: () => void;
  onBackToTitle: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  saveData,
  activeScreen,
  activeCaseNumber,
  onNavigate,
  onToggleMute,
  onOpenHelp,
  onOpenReset,
  onBackToTitle,
}) => {
  const t = UI_TEXT[saveData.language];

  const navItems: {
    id: AppScreen;
    label: string;
    mobileLabel: string;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'investigation',
      label: `${t.nav.investigation} №${activeCaseNumber}`,
      mobileLabel: t.nav.investigation,
      Icon: BookOpenCheck,
    },
    {
      id: 'map',
      label: t.nav.map,
      mobileLabel: 'Карта',
      Icon: MapIcon,
    },
    {
      id: 'archive',
      label: t.nav.archive,
      mobileLabel: t.nav.archive,
      Icon: Archive,
    },
    {
      id: 'teacher',
      label: t.nav.teacher,
      mobileLabel: t.nav.teacher,
      Icon: GraduationCap,
    },
  ];

  return (
    <>
      {/* Compact Top App Bar (48px mobile / 56px desktop) */}
      <header className="hud3 shrink-0 z-30 h-12 md:h-14 bg-[#e9f0f9]/95 border-b border-[#c0cfe2] px-3.5 md:px-6 flex items-center">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              playClick(saveData.soundMuted);
              onBackToTitle();
            }}
            className="text-left font-display font-bold text-base md:text-lg text-[#18272C] hover:text-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] flex items-center"
            title="На стартовый экран"
          >
            {t.brandTitle}
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            aria-label="Основная навигация"
            className="hidden md:flex items-center gap-6"
          >
            {navItems.map(({ id, label, Icon }) => {
              const active = activeScreen === id;
              return (
                <button
                  key={id}
                  aria-current={active ? "page" : undefined}
                  type="button"
                  onClick={() => {
                    playClick(saveData.soundMuted);
                    onNavigate(id);
                  }}
                  className={`relative inline-flex items-center gap-1.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#18272C]'
                      : 'text-[#4F6266] hover:text-[#18272C]'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{label}</span>
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#c8202b] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Unboxed Daily Streak + Skills + Sound & Reset */}
          <div className="flex items-center gap-2.5 md:gap-4 shrink-0">
            {/* Unboxed Daily Streak Metric */}
            <motion.div
              key={saveData.streakCount}
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              data-testid="daily-streak-badge"
              title={`${t.streakTooltip}${
                saveData.lastLoginDate ? ` (${saveData.lastLoginDate})` : ''
              }`}
              aria-label={`Daily Streak: ${saveData.streakCount} ${t.streakDaysSuffix}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#18272C] whitespace-nowrap shrink-0"
            >
              <Flame
                className={`w-4 h-4 ${
                  saveData.streakCount > 0 ? 'text-amber-600 fill-amber-500' : 'text-[#84969B]'
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline text-[#4F6266]">{t.streakLabel}:</span>
              <span className="font-mono-tabular font-bold">
                {saveData.streakCount} {t.streakDaysSuffix}
              </span>
            </motion.div>

            {/* 3 Detective Skills on Large Screens */}
            <div className="hidden lg:flex items-center gap-3 text-xs font-medium text-[#3E5257] border-l border-[#c0cfe2] pl-3">
              <span className="inline-flex items-center gap-1 whitespace-nowrap" title={t.skills.eye}>
                <Eye className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                <span>{t.skills.eye}</span>
                <strong className="font-mono-tabular text-[#18272C]">{saveData.skills.eye}</strong>
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap" title={t.skills.mind}>
                <Brain className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                <span>{t.skills.mind}</span>
                <strong className="font-mono-tabular text-[#18272C]">{saveData.skills.mind}</strong>
              </span>
              <span
                className="inline-flex items-center gap-1 whitespace-nowrap"
                title={t.skills.intuition}
              >
                <Compass className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                <span>{t.skills.intuition}</span>
                <strong className="font-mono-tabular text-[#18272C]">
                  {saveData.skills.intuition}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                data-testid="hud-help-button"
                onClick={() => {
                  playClick(saveData.soundMuted);
                  onOpenHelp();
                }}
                aria-label="Как играть: правила и шаги"
                title="Как играть"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-1 px-2 rounded-lg border border-[#c0cfe2] bg-white hover:bg-amber-50 hover:border-amber-300 text-xs font-semibold text-[#18272C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <HelpCircle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                <span className="hidden sm:inline">Правила</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={onToggleMute}
                aria-label={saveData.soundMuted ? 'Включить звук' : 'Выключить звук'}
                title={saveData.soundMuted ? 'Включить звук' : 'Выключить звук'}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#c0cfe2] bg-white hover:bg-[#e9f0f9] text-[#18272C] transition-colors cursor-pointer"
              >
                {saveData.soundMuted ? (
                  <VolumeX className="w-4 h-4 text-[#6B7E84]" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4 text-teal-700" aria-hidden="true" />
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                data-testid="hud-reset-button"
                onClick={() => {
                  playClick(saveData.soundMuted);
                  onOpenReset();
                }}
                aria-label="Сбросить игру и начать заново"
                title="Начать всю игру с самого начала"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-lg border border-[#c0cfe2] bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-800 text-xs font-semibold text-[#3E5257] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.nav.reset}</span>
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone, 56px height) */}
      <nav
        aria-label="Мобильная навигация"
        className="hud3-tabs md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#f5f9ff]/95 border-t border-[#c0cfe2] grid grid-cols-4 items-center px-1"
      >
        {navItems.map(({ id, mobileLabel, Icon }) => {
          const active = activeScreen === id;
          return (
            <button
              key={id}
              aria-current={active ? "page" : undefined}
              type="button"
              onClick={() => {
                playClick(saveData.soundMuted);
                onNavigate(id);
              }}
              className={`relative h-full min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                active ? 'text-[#18272C]' : 'text-[#64787E]'
              }`}
            >
              {active && (
                <span className="absolute top-0 inset-x-4 h-[2.5px] bg-[#c8202b] rounded-b-full" />
              )}
              <Icon
                className={`w-5 h-5 ${active ? 'text-amber-700' : 'text-[#64787E]'}`}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
