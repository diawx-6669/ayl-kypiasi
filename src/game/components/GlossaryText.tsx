import { say } from '../data/copy';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookA, Check, HelpCircle, X } from 'lucide-react';
import { findGlossaryEntry, type GlossaryEntry } from '../data/glossary';

/**
 * Renders a document line, turning dictionary words into tappable terms (dotted underline)
 * and the season code «Б-04» into a secret tap target (easter egg).
 */
export const GlossaryText: React.FC<{
  text: string;
  onTerm: (entry: GlossaryEntry, el: HTMLElement) => void;
  onSecret?: () => void;
}> = ({ text, onTerm, onSecret }) => {
  const parts = text.split(/(Б-04|[А-Яа-яЁёӘәҚқӨөҢңҮүҰұІіҒғҺһ]+)/g);
  const seen = new Set<string>();
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (part === 'Б-04' && onSecret) {
          return (
            <span
              key={i}
              role="button"
              tabIndex={0}
              data-testid="b04-token"
              onClick={(e) => {
                e.stopPropagation();
                onSecret();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onSecret();
                }
              }}
              className="font-mono-tabular font-semibold text-[#a4241c] cursor-help decoration-[#a4241c]/40 hover:underline underline-offset-2"
              title={say("Странный код…")}
            >
              {part}
            </span>
          );
        }
        if (/^[А-Яа-яЁёӘәҚқӨөҢңҮүҰұІіҒғҺһ]+$/.test(part)) {
          const entry = findGlossaryEntry(part);
          // underline only the first occurrence per line to keep text calm
          if (entry && !seen.has(entry.id)) {
            seen.add(entry.id);
            return (
              <span
                key={i}
                role="button"
                tabIndex={0}
                data-glossary={entry.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onTerm(entry, e.currentTarget);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    onTerm(entry, e.currentTarget as HTMLElement);
                  }
                }}
                className="underline decoration-dotted decoration-[#1f6f69]/70 decoration-[1.5px] underline-offset-[3px] cursor-help hover:bg-[#1f6f69]/10 rounded-sm transition-colors"
              >
                {part}
              </span>
            );
          }
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
};

/** Floating translation card anchored to the tapped word. */
export const GlossaryPopover: React.FC<{
  entry: GlossaryEntry | null;
  anchor: HTMLElement | null;
  markedUnknown: boolean;
  onUnknown: () => void;
  onClose: () => void;
}> = ({ entry, anchor, markedUnknown, onUnknown, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; above: boolean }>({ left: 0, top: 0, above: false });

  useLayoutEffect(() => {
    if (!anchor || !entry) return;
    const r = anchor.getBoundingClientRect();
    const W = Math.min(300, window.innerWidth - 24);
    const left = Math.max(12, Math.min(window.innerWidth - W - 12, r.left + r.width / 2 - W / 2));
    const above = r.bottom + 190 > window.innerHeight;
    setPos({ left, top: above ? window.innerHeight - r.top + 8 : r.bottom + 8, above });
  }, [anchor, entry]);

  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && e.target !== anchor) onClose();
    };
    const onScroll = () => onClose();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [entry, anchor, onClose]);

  return (
    <AnimatePresence>
      {entry && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-label={say("Словарик: {0}", entry.ru)}
          initial={{ opacity: 0, y: pos.above ? 6 : -6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'fixed',
            left: pos.left,
            ...(pos.above ? { bottom: pos.top } : { top: pos.top }),
            width: Math.min(300, typeof window !== 'undefined' ? window.innerWidth - 24 : 300),
            zIndex: 80,
          }}
          className="rounded-2xl bg-[#0D1B22] text-[#e9f0f9] border border-amber-400/30 shadow-2xl p-4"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-amber-400">
                <BookA className="w-3.5 h-3.5" aria-hidden="true" />{say("Словарик · ru → kk")} </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={say("Закрыть словарик")}
                className="-mt-1 -mr-1 p-1 rounded-md text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
              <span className="font-display text-lg font-semibold">{entry.ru}</span>
              <span className="text-white/40">→</span>
              <span lang="kk" className="font-display text-lg font-semibold italic text-amber-300">
                {entry.kk}
              </span>
            </div>
            <p className="text-[13px] text-white/75 mt-1 leading-snug">{entry.meaning}</p>
            <button
              type="button"
              onClick={onUnknown}
              disabled={markedUnknown}
              className={`mt-3 w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                markedUnknown
                  ? 'bg-teal-700/40 text-teal-100 cursor-default'
                  : 'bg-[#e9f0f9] text-[#0D1B22] hover:bg-white'
              }`}
            >
              {markedUnknown ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" /> {say("Отмечено — учитель увидит")} </>
              ) : (
                <>
                  <HelpCircle className="w-4 h-4" aria-hidden="true" /> {say("Не знал это слово")} </>
              )}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
