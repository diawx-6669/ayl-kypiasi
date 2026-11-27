/* Hand-drawn SVG night aul — layered for parallax.
   Layers read CSS vars --sy (scroll px) and --mx/--my (pointer -1..1) from an ancestor. */
import { memo } from 'react';

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const R = rng(7);
const STARS = Array.from({ length: 110 }, () => ({
  x: R() * 1600,
  y: R() * 470,
  r: R() < 0.12 ? 1.9 : R() * 1.1 + 0.4,
  d: (R() * 6).toFixed(2),
  t: (2.5 + R() * 4).toFixed(2),
}));

type House = { x: number; w: number; h: number; roof: 'gable' | 'flat' | 'yurt'; win: number; chimney?: boolean };
const HOUSES: House[] = [
  { x: 70, w: 120, h: 70, roof: 'gable', win: 2, chimney: true },
  { x: 215, w: 90, h: 58, roof: 'flat', win: 2 },
  { x: 330, w: 110, h: 46, roof: 'yurt', win: 1 },
  { x: 470, w: 150, h: 78, roof: 'gable', win: 3, chimney: true },
  { x: 650, w: 100, h: 60, roof: 'flat', win: 2 },
  { x: 1010, w: 130, h: 72, roof: 'gable', win: 3, chimney: true },
  { x: 1165, w: 95, h: 54, roof: 'flat', win: 2 },
  { x: 1285, w: 110, h: 46, roof: 'yurt', win: 1 },
  { x: 1420, w: 140, h: 76, roof: 'gable', win: 3, chimney: true },
];
const GROUND = 690;

function HouseShape({ h, lit }: { h: House; lit: number[] }) {
  const top = GROUND - h.h;
  const winW = 16;
  const gap = (h.w - h.win * winW) / (h.win + 1);
  return (
    <g>
      {h.roof === 'yurt' ? (
        <path
          d={`M${h.x} ${GROUND} V${top + 14} Q${h.x + h.w / 2} ${top - 30} ${h.x + h.w} ${top + 14} V${GROUND} Z`}
          fill="#0b171d"
        />
      ) : (
        <>
          <rect x={h.x} y={top} width={h.w} height={h.h} fill="#0b171d" />
          {h.roof === 'gable' ? (
            <path d={`M${h.x - 8} ${top} L${h.x + h.w / 2} ${top - 34} L${h.x + h.w + 8} ${top} Z`} fill="#0e1d24" />
          ) : (
            <rect x={h.x - 5} y={top - 6} width={h.w + 10} height={8} fill="#0e1d24" />
          )}
        </>
      )}
      {h.chimney && <rect x={h.x + h.w * 0.68} y={top - 40} width={11} height={30} fill="#0e1d24" />}
      {Array.from({ length: h.win }, (_, i) => {
        const on = lit.includes(i);
        const wx = h.x + gap + i * (winW + gap);
        const wy = h.roof === 'yurt' ? top + 18 : top + h.h * 0.32;
        return (
          <g key={i}>
            {on && <rect x={wx - 9} y={wy - 9} width={winW + 18} height={38} fill="url(#naWinGlow)" />}
            <rect
              x={wx}
              y={wy}
              width={winW}
              height={20}
              rx={1.5}
              fill={on ? '#ffcf7a' : '#1a2e36'}
              className={on ? 'na-win-on' : undefined}
              style={on ? { animationDelay: `${(i * 0.7 + h.x / 300).toFixed(2)}s` } : undefined}
            />
          </g>
        );
      })}
    </g>
  );
}

const LIT: number[][] = [[0], [1], [0], [0, 2], [], [1, 2], [0], [], [0, 1]];

function NightAulInner({ className = '' }: { className?: string }) {
  return (
    <svg className={`na ${className}`} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="naSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060f14" />
          <stop offset=".38" stopColor="#0f222a" />
          <stop offset=".55" stopColor="#1f3a42" />
          <stop offset=".64" stopColor="#5a5544" />
          <stop offset=".71" stopColor="#b8742a" />
          <stop offset=".76" stopColor="#e9954a" />
        </linearGradient>
        <radialGradient id="naMoonHalo">
          <stop offset="0" stopColor="#ffe9bf" stopOpacity=".55" />
          <stop offset=".35" stopColor="#ffd58a" stopOpacity=".14" />
          <stop offset="1" stopColor="#ffd58a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="naWinGlow">
          <stop offset="0" stopColor="#ffcf7a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="naLamp">
          <stop offset="0" stopColor="#ffd58a" stopOpacity=".75" />
          <stop offset=".4" stopColor="#f2b45a" stopOpacity=".2" />
          <stop offset="1" stopColor="#f2b45a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="naMist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d98a3e" stopOpacity="0" />
          <stop offset=".6" stopColor="#d98a3e" stopOpacity=".16" />
          <stop offset="1" stopColor="#d98a3e" stopOpacity="0" />
        </linearGradient>
        <filter id="naBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <rect width="1600" height="900" fill="url(#naSky)" />

      {/* stars */}
      <g className="na-l" style={{ ['--k' as string]: 0.05, ['--kx' as string]: 4 }}>
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#fbf6ec"
            className="na-star"
            style={{ animationDelay: `${s.d}s`, animationDuration: `${s.t}s` }}
          />
        ))}
      </g>

      {/* moon */}
      <g className="na-l" style={{ ['--k' as string]: 0.12, ['--kx' as string]: 8 }}>
        <circle cx="1230" cy="190" r="190" fill="url(#naMoonHalo)" />
        <circle cx="1230" cy="190" r="44" fill="#fbe8c4" />
        <circle cx="1216" cy="178" r="8" fill="#ead2a2" opacity=".7" />
        <circle cx="1246" cy="204" r="5" fill="#ead2a2" opacity=".6" />
        <circle cx="1238" cy="170" r="3.5" fill="#ead2a2" opacity=".6" />
      </g>

      {/* drifting cloud wisps */}
      <g className="na-l" style={{ ['--k' as string]: 0.18, ['--kx' as string]: 14 }} opacity=".5">
        <path className="na-cloud" d="M-60 300c90-26 170-20 240-4 60-18 140-22 230 2H-60z" fill="#2c4a4f" />
        <path className="na-cloud na-cloud--2" d="M980 360c80-22 150-16 220-2 70-16 150-14 230 4H980z" fill="#2c4a4f" />
      </g>

      {/* far range (Алатау hint) */}
      <g className="na-l" style={{ ['--k' as string]: 0.22, ['--kx' as string]: 10 }}>
        <path
          d="M0 610 L90 560 L170 585 L260 520 L330 560 L420 500 L520 565 L600 540 L700 585 L800 545 L880 570 L980 515 L1070 560 L1160 530 L1260 575 L1360 520 L1450 560 L1530 535 L1600 560 V900 H0Z"
          fill="#1b333b"
        />
        <rect y="560" width="1600" height="90" fill="url(#naMist)" />
      </g>

      {/* mid steppe */}
      <g className="na-l" style={{ ['--k' as string]: 0.32, ['--kx' as string]: 16 }}>
        <path d="M0 650 Q200 610 420 640 T860 630 T1300 640 T1600 625 V900 H0Z" fill="#122830" />
        {/* poplars */}
        {[760, 790, 905, 935, 960].map((x, i) => (
          <g key={x} className="na-poplar" style={{ animationDelay: `${i * 0.4}s`, transformOrigin: `${x}px 690px` }}>
            <rect x={x - 2} y={600} width={4} height={90} fill="#0b171d" />
            <ellipse cx={x} cy={575 - (i % 2) * 18} rx={15} ry={70 + (i % 2) * 14} fill="#0d1d23" />
          </g>
        ))}
      </g>

      {/* aul houses + smoke */}
      <g className="na-l" style={{ ['--k' as string]: 0.45, ['--kx' as string]: 22 }}>
        {HOUSES.map((h, i) => h.chimney && (
          <g key={`s${i}`} className="na-smoke" style={{ transform: `translate(${h.x + h.w * 0.68 + 5}px, ${GROUND - h.h - 44}px)` }}>
            {[0, 1, 2, 3].map((k) => (
              <circle key={k} r={9 + k * 3} fill="#9fb0b0" opacity=".22" filter="url(#naBlur)" style={{ animationDelay: `${k * 1.1 + i * 0.3}s` }} />
            ))}
          </g>
        ))}
        {HOUSES.map((h, i) => (
          <HouseShape key={i} h={h} lit={LIT[i]} />
        ))}
        {/* school with flag & bell-tower */}
        <g>
          <rect x="790" y="590" width="190" height="100" fill="#0b171d" />
          <path d="M778 592 L885 540 L992 592Z" fill="#0e1d24" />
          <rect x="872" y="505" width="26" height="40" fill="#0e1d24" />
          <path d="M868 507 L885 482 L902 507Z" fill="#0e1d24" />
          <line x1="760" y1="690" x2="760" y2="560" stroke="#0e1d24" strokeWidth="3" />
          <path className="na-flag" d="M761 562 q16 -6 32 0 t32 0 v20 q-16 6 -32 0 t-32 0z" fill="#2f8c84" />
          <circle cx="777" cy="572" r="4" fill="#f2b45a" opacity=".8" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={806 + i * 44} y={612} width={18} height={24} fill="url(#naWinGlow)" />
              <rect x={806 + i * 44} y={612} width={18} height={24} rx={1.5} fill={i === 1 ? '#1a2e36' : '#ffcf7a'} className={i === 1 ? '' : 'na-win-on'} style={{ animationDelay: `${i * 0.9}s` }} />
            </g>
          ))}
          <rect x="873" y="650" width="24" height="40" fill="#ffcf7a" opacity=".85" />
          <text x="885" y="603" textAnchor="middle" fontFamily="JetBrains Mono Variable, monospace" fontSize="11" fill="#f2b45a" opacity=".85" letterSpacing="2">МЕКТЕП</text>
        </g>
      </g>

      {/* foreground */}
      <g className="na-l" style={{ ['--k' as string]: 0.7, ['--kx' as string]: 36 }}>
        <path d="M0 720 Q300 690 640 712 T1240 705 T1600 716 V900 H0Z" fill="#081217" />
        {/* fence */}
        <g stroke="#0e1d24" strokeWidth="6" strokeLinecap="round">
          {Array.from({ length: 16 }, (_, i) => (
            <line key={i} x1={1060 + i * 30} y1={712} x2={1060 + i * 30} y2={662 - (i % 3) * 4} />
          ))}
          <line x1="1050" y1="680" x2="1540" y2="676" strokeWidth="4" />
        </g>
        {/* lantern */}
        <circle cx="1020" cy="650" r="90" fill="url(#naLamp)" className="na-lamp" />
        <line x1="1020" y1="720" x2="1020" y2="660" stroke="#0e1d24" strokeWidth="5" />
        <rect x="1010" y="638" width="20" height="24" rx="3" fill="#ffd58a" className="na-lamp-core" />
        {/* grass */}
        <g stroke="#13272f" strokeWidth="2" strokeLinecap="round" className="na-grass">
          {Array.from({ length: 70 }, (_, i) => {
            const x = (i * 23.7) % 1600;
            const hgt = 10 + ((i * 7) % 16);
            return <path key={i} d={`M${x} 760 q2 -${hgt / 2} ${(i % 2 ? 4 : -4)} -${hgt}`} fill="none" />;
          })}
        </g>
        {/* young detective with magnifier */}
        <g transform="translate(1180 640)">
          <ellipse cx="0" cy="92" rx="34" ry="6" fill="#000" opacity=".35" />
          <path d="M-14 90 L-11 50 L11 50 L14 90 Z" fill="#0d1b22" />
          <path d="M-20 52 Q-22 14 0 10 Q22 14 20 52 Z" fill="#16262c" />
          <rect x="-24" y="18" width="12" height="30" rx="5" fill="#101e24" />
          <circle cx="0" cy="-4" r="13" fill="#16262c" />
          <path d="M-13 -8 Q0 -26 13 -8 Z" fill="#a8661c" />
          <g className="na-lens">
            <line x1="16" y1="24" x2="34" y2="6" stroke="#16262c" strokeWidth="5" strokeLinecap="round" />
            <circle cx="40" cy="0" r="11" fill="#ffd58a" opacity=".85" stroke="#16262c" strokeWidth="3.5" />
            <circle cx="40" cy="0" r="30" fill="url(#naLamp)" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export const NightAul = memo(NightAulInner);
