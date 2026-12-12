import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp, HelpCircle, Sparkles, Search, AlertTriangle } from 'lucide-react';
import type { AgentMood } from '../types/game';
import { playClick } from '../utils/soundFx';

interface AgentProps {
  message: string;
  mood: AgentMood;
  canRequestHint?: boolean;
  soundMuted: boolean;
  onRequestHint?: () => void;
}

export const Agent: React.FC<AgentProps> = ({
  message,
  mood,
  canRequestHint = false,
  soundMuted,
  onRequestHint,
}) => {
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const moodAccent = {
    guiding: {
      ring: 'border-teal-600/40',
      badgeBg: 'bg-teal-700 text-white',
      label: 'Наставник',
      Icon: Sparkles,
    },
    thinking: {
      ring: 'border-sky-600/45',
      badgeBg: 'bg-sky-700 text-white',
      label: 'Размышляет',
      Icon: Search,
    },
    celebrating: {
      ring: 'border-amber-500',
      badgeBg: 'bg-amber-500 text-[#0D1B22]',
      label: 'Браво!',
      Icon: Sparkles,
    },
    warning: {
      ring: 'border-rose-500',
      badgeBg: 'bg-rose-600 text-white',
      label: 'Проверь факты',
      Icon: AlertTriangle,
    },
  }[mood];

  const MoodIcon = moodAccent.Icon;

  return (
    <aside
      aria-label="Персонаж-гид Марал апай"
      data-testid="maral-agent"
      className="fixed bottom-[66px] md:bottom-4 right-3 md:right-4 z-30 flex flex-row-reverse items-end gap-2.5 max-w-[calc(100vw-1.5rem)] pointer-events-none"
    >
      {/* Persistent Illustrated Portrait with Stationary & Reactive Animations */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        animate={
          mood === 'celebrating'
            ? { y: [0, -8, 0, -4, 0], rotate: [0, -3, 3, 0] }
            : mood === 'warning'
            ? { x: [0, -4, 4, -2, 0] }
            : mood === 'thinking'
            ? { rotate: [0, -2, 2, 0] }
            : { y: 0 }
        }
        transition={{ duration: 0.45 }}
        onClick={() => {
          playClick(soundMuted);
          setCollapsed((prev) => !prev);
        }}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Открыть подсказку Марал апай' : 'Марал апай — гид игры'}
        className={`pointer-events-auto relative group rounded-full p-1 bg-[#FFFCF5] border-2 ${moodAccent.ring} animate-maral-float ${
          mood === 'celebrating' ? 'animate-maral-glow' : 'shadow-lg shadow-[#18272C]/15'
        } cursor-pointer shrink-0`}
      >
        <div className="relative w-11 h-11 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-[#F3EDE0]">
          <img
            src="/img/maral_apai_portrait.webp"
            alt="Марал апай"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>

        <span className="absolute -bottom-0.5 -left-0.5 w-5 h-5 rounded-full bg-[#18272C] text-amber-300 flex items-center justify-center shadow border border-white">
          {collapsed ? (
            <ChevronUp className="w-3 h-3" aria-hidden="true" />
          ) : (
            <MoodIcon className="w-3 h-3" aria-hidden="true" />
          )}
        </span>
      </motion.button>

      {/* Compact Speech Bubble */}
      <AnimatePresence mode="wait">
        {!collapsed && (
          <motion.div
            key={message}
            initial={{ opacity: 0, x: 10, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-[250px] sm:w-[295px] rounded-2xl bg-[#FFFCF5] border border-[#DFD5C3] shadow-xl shadow-[#18272C]/12 p-3 text-[#18272C]"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-xs text-[#18272C]">
                  Марал апай
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${moodAccent.badgeBg}`}
                >
                  <MoodIcon className="w-2.5 h-2.5" aria-hidden="true" />
                  {moodAccent.label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick(soundMuted);
                  setCollapsed(true);
                }}
                aria-label="Свернуть диалог Марал апай"
                className="p-0.5 rounded-md text-[#5B7076] hover:text-[#18272C] hover:bg-[#F1ECE1] transition-colors cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#243F47]">{message}</p>

            {canRequestHint && onRequestHint && (
              <div className="mt-2 flex justify-end">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    playClick(soundMuted);
                    onRequestHint();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 font-semibold text-[11px] px-2.5 py-1 transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-3 h-3 text-amber-700" aria-hidden="true" />
                  <span>Подсказка Марал апай</span>
                </motion.button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
};
