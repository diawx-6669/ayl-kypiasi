import { useMemo } from 'react';
import { useAutoProgress, seg } from '../lib/hooks';
import './pisa.css';

type Win = { x: number; y: number; i: number };
type Bld = { x: number; y: number; w: number; h: number; roof: number };

function layout(cols: number, rows: number, perHouse: [number, number], W: number) {
  // cols×rows houses, each with perHouse[0]×perHouse[1] windows → 100 total
  const [wc, wr] = perHouse;
  const houses: Bld[] = [];
  const wins: Win[] = [];
  const hw = W / cols;
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const w = hw * 0.8;
      const h = wr * 34 + 22 + ((c * 7 + r * 3) % 3) * 6;
      const x = c * hw + hw * 0.1;
      const baseY = 300 + r * 130;
      const y = baseY - h;
      houses.push({ x, y, w, h, roof: (c + r) % 3 });
      const cw = (w - 16) / wc;
      for (let yy = 0; yy < wr; yy++)
        for (let xx = 0; xx < wc; xx++) wins.push({ x: x + 8 + xx * cw + cw * 0.18, y: y + 18 + yy * 34, i: idx++ });
    }
  }
  return { houses, wins, cw: (hw * 0.8 - 16) / wc };
}

function order(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  let s = 42;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  const rank = new Array(n);
  a.forEach((v, k) => (rank[v] = k));
  return rank as number[];
}
const RANK = order(100);

function Scene({ lit, mobile }: { lit: number; mobile: boolean }) {
  const L = useMemo(() => (mobile ? layout(2, 5, [5, 2], 500) : layout(5, 2, [5, 2], 1000)), [mobile]);
  const vb = mobile ? '0 150 500 660' : '0 150 1000 290';
  return (
    <svg className={`pisa-scene ${mobile ? 'is-m' : 'is-d'}`} viewBox={vb} aria-hidden="true">
      <defs>
        <radialGradient id="pwGlow">
          <stop offset="0" stopColor="#ffcf7a" stopOpacity=".6" />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {L.houses.map((h, i) => (
        <g key={i}>
          <rect x={h.x} y={h.y} width={h.w} height={h.h} fill="#0b171d" />
          {h.roof === 0 && <path d={`M${h.x - 6} ${h.y} L${h.x + h.w / 2} ${h.y - 26} L${h.x + h.w + 6} ${h.y}Z`} fill="#0e1d24" />}
          {h.roof === 1 && <rect x={h.x - 4} y={h.y - 6} width={h.w + 8} height={7} fill="#0e1d24" />}
          {h.roof === 2 && <path d={`M${h.x} ${h.y} Q${h.x + h.w / 2} ${h.y - 30} ${h.x + h.w} ${h.y}Z`} fill="#0e1d24" />}
        </g>
      ))}
      {L.wins.map((w) => {
        const on = RANK[w.i] < lit;
        return (
          <g key={w.i} className={`pw ${on ? 'is-on' : ''}`}>
            <rect className="pw-glow" x={w.x - 9} y={w.y - 8} width={L.cw * 0.64 + 18} height={38} fill="url(#pwGlow)" />
            <rect className="pw-pane" x={w.x} y={w.y} width={L.cw * 0.64} height={22} rx={1.5} />
          </g>
        );
      })}
    </svg>
  );
}

export default function Pisa() {
  const [ref, p, replay] = useAutoProgress<HTMLElement>(4200, 0.45);
  const lit = Math.round(36 * seg(p, 0.15, 0.75));
  const phase = p < 0.15 ? 0 : p < 0.8 ? 1 : 2;
  const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 759px)').matches;

  return (
    <section id="pisa" className="pisa" ref={ref} aria-labelledby="pisa-h">
      <div className="pisa-sticky">
        <div className="wrap pisa-top">
          <span className="eyebrow">PISA 2022 · читательская грамотность</span>
          <h2 id="pisa-h" className="h2 pisa-h">
            <span className={`pisa-phase ${phase === 0 ? 'is-on' : ''}`}>В ауле <em>100 окон.</em> За каждым — подросток 15 лет.</span>
            <span className={`pisa-phase ${phase === 1 ? 'is-on' : ''}`}>Свет горит там, где текст <em>понимают</em>, а не угадывают.</span>
            <span className={`pisa-phase ${phase === 2 ? 'is-on' : ''}`}>Горят только <em>36 из 100.</em> Остальные 64 — наша работа.</span>
          </h2>
        </div>
        <div className="pisa-stage">
          <Scene lit={lit} mobile={mobile} />
          <div className="pisa-ground" />
        </div>
        <div className="wrap pisa-bottom">
          <div className="pisa-counter" aria-live="polite">
            <span className="mono pisa-n">{String(lit).padStart(2, '0')}</span>
            <span className="pisa-of">/ 100 читают на базовом уровне и выше</span>
          </div>
          <p className={`pisa-note ${phase === 2 ? 'is-on' : ''}`}>
            Казахстан: <b>36%</b> учащихся достигли уровня 2+ по чтению. В среднем по ОЭСР — <b>74%</b>.
            <br />
            <span className="mono">Источник: OECD, PISA 2022 Results, Country Note: Kazakhstan</span>
          </p>
          {p >= 1 && (
            <button type="button" className="btn btn-dark btn-sm pisa-replay" onClick={replay}>
              ↻ Повторить
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
