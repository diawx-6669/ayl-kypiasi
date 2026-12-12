import { say } from '../data/copy';
import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * «РАСКРЫТО» — red rubber stamp that slams onto the case file:
 * drop from above (scale 2.6 → 1), ink splash at impact, slight wobble.
 * The parent applies a screen shake (see InvestigationView resolution section).
 */
export const SolvedStamp: React.FC<{ label?: string; sub?: string }> = ({
  label = say("РАСКРЫТО"),
  sub = say("Дело закрыто · доказано документами"),
}) => {
  const reduce = useReducedMotion();
  const IMPACT = 0.32;

  const splats = [
    [-118, -26, 7], [-96, 34, 4], [-60, -48, 3], [104, -40, 6], [126, 18, 4],
    [70, 46, 5], [-20, 52, 3], [30, -54, 4], [146, -6, 3], [-140, 8, 3],
  ];

  return (
    <div className="relative flex justify-center py-2 select-none" aria-hidden="false">
      {/* ink splash at impact */}
      {!reduce &&
        splats.map(([x, y, r], i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 rounded-full"
            style={{ width: r * 2, height: r * 2, background: '#a4241c', marginLeft: -r, marginTop: -r }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.2 }}
            animate={{ x, y, opacity: [0, 0.85, 0.55], scale: 1 }}
            transition={{ delay: IMPACT, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}

      <motion.div
        role="img"
        aria-label={`${label}. ${sub}`}
        initial={reduce ? { opacity: 1, rotate: -7 } : { scale: 2.6, opacity: 0, rotate: -16, y: -30 }}
        animate={
          reduce
            ? { opacity: 1, rotate: -7 }
            : { scale: [2.6, 0.92, 1.04, 1], opacity: [0, 1, 1, 1], rotate: [-16, -6, -8, -7], y: [-30, 0, 0, 0] }
        }
        transition={{ duration: 0.62, times: [0, IMPACT / 0.62, 0.75, 1], ease: ['easeIn', 'easeOut', 'easeOut'] }}
        className="relative px-6 py-2.5 md:px-9 md:py-3 rounded-md text-center"
        style={{
          color: '#a4241c',
          border: '4px double #a4241c',
          boxShadow: 'inset 0 0 0 2px rgba(164,36,28,0.25)',
          filter: 'url(#stampRough)',
          mixBlendMode: 'multiply',
        }}
      >
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <filter id="stampRough">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
          </filter>
        </svg>
        <div
          className="font-display font-extrabold text-4xl md:text-6xl leading-none tracking-[0.08em]"
          style={{ fontVariationSettings: "'opsz' 72" }}
        >
          {label}
        </div>
        <div className="font-mono text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase mt-1.5 opacity-85">
          {sub}
        </div>
      </motion.div>
    </div>
  );
};
