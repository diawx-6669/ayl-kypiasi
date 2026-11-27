import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useAutoProgress, seg } from '../lib/hooks';
import './casefile.css';

/* ---- Case №1 evidence (real data from the game, src/game/data/cases.ts) ---- */
type Doc = {
  id: string;
  kind: string;
  title: string;
  lines: { t: string; hl?: boolean }[];
};
const DOCS: Doc[] = [
  {
    id: 'sched',
    kind: 'Расписание',
    title: 'Автобус №12 · Аул → Райцентр',
    lines: [{ t: 'Послеобеденный 16:15 → 16:50' }, { t: 'Вечерний 17:40 → 18:15', hl: true }, { t: 'В пути: 35 минут' }],
  },
  {
    id: 'dan',
    kind: 'Объяснительная',
    title: 'Данияр, 9 «А»',
    lines: [{ t: '«Мелом в этот день не пользовался».', hl: true }, { t: '«Уже в 17:30 я был в райцентре на тренировке».', hl: true }],
  },
  {
    id: 'alma',
    kind: 'Показание',
    title: 'Тётя Алма, остановка',
    lines: [{ t: '«В 16:15 завхоз сел в автобус №12».' }, { t: '«В 17:35 прибежал старшеклассник с красным мелом на рукаве».', hl: true }],
  },
  {
    id: 'note',
    kind: 'Заметка директора',
    title: 'Кабинет №102',
    lines: [{ t: '14:00 — 48 000 ₸ на месте.' }, { t: '18:00 — конверт исчез. У порога красная меловая пыль.', hl: true }],
  },
];

/* design-space layouts (px). Board is scaled to fit. */
type Pos = { x: number; y: number; w: number; r: number };
type Layout = {
  W: number;
  H: number;
  docs: Record<string, Pos>;
  suspect: { x: number; y: number };
  threads: { d: string; label: string; lx: number; ly: number }[];
  stamp: { x: number; y: number };
};
const DESK: Layout = {
  W: 1100,
  H: 640,
  docs: {
    sched: { x: 40, y: 40, w: 300, r: -3 },
    dan: { x: 400, y: 330, w: 300, r: 1.5 },
    alma: { x: 760, y: 40, w: 300, r: 2.5 },
    note: { x: 760, y: 380, w: 300, r: -2 },
  },
  suspect: { x: 470, y: 50 },
  threads: [
    { d: 'M330 156 C 380 250, 380 380, 412 470', label: '17:30 в райцентре? Автобус только в 17:40', lx: 150, ly: 330 },
    { d: 'M690 470 C 730 400, 740 250, 770 178', label: 'в 17:35 он ещё в ауле', lx: 640, ly: 300 },
    { d: 'M690 418 C 720 430, 740 470, 772 500', label: 'мел', lx: 715, ly: 455 },
    { d: 'M550 236 L 550 330', label: '', lx: 0, ly: 0 },
  ],
  stamp: { x: 40, y: 470 },
};
const MOB: Layout = {
  W: 360,
  H: 640,
  docs: {
    sched: { x: 6, y: 6, w: 168, r: -2.5 },
    alma: { x: 186, y: 14, w: 168, r: 2 },
    dan: { x: 96, y: 296, w: 168, r: 1 },
    note: { x: 10, y: 470, w: 168, r: -1.5 },
  },
  suspect: { x: 120, y: 196 },
  threads: [
    { d: 'M90 140 C 70 220, 80 300, 110 360', label: '17:40', lx: 22, ly: 250 },
    { d: 'M262 360 C 300 300, 300 230, 280 182', label: '17:35', lx: 292, ly: 270 },
    { d: 'M150 440 C 140 470, 120 490, 100 520', label: 'мел', lx: 146, ly: 485 },
    { d: 'M180 276 L 180 300', label: '', lx: 0, ly: 0 },
  ],
  stamp: { x: 60, y: 200 },
};

function useMobile() {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 759px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 759px)');
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return m;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function SuspectPhoto() {
  return (
    <div className="cf-suspect">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <rect width="120" height="120" fill="#d9c7a3" />
        <circle cx="60" cy="122" r="46" fill="#2c4f7a" />
        <path d="M30 120 Q34 84 60 82 Q86 84 90 120Z" fill="#3a659a" />
        <path d="M44 96 l8 24 M76 96 l-8 24" stroke="#fbf6ec" strokeWidth="3" opacity=".7" />
        <circle cx="60" cy="54" r="22" fill="#c98f5d" />
        <path d="M37 50 Q40 26 60 26 Q82 26 84 50 Q76 38 60 38 Q46 38 37 50Z" fill="#2a1d14" />
        <circle cx="52" cy="56" r="2.4" fill="#2a1d14" />
        <circle cx="68" cy="56" r="2.4" fill="#2a1d14" />
        <path d="M53 67 q7 4 14 0" stroke="#7a4b2c" strokeWidth="2" fill="none" strokeLinecap="round" />
        <rect x="78" y="100" width="12" height="5" rx="2" fill="#c0392b" transform="rotate(-20 84 102)" />
      </svg>
      <span>Данияр · 9 «А»</span>
      <i className="cf-pin" />
    </div>
  );
}

export default function CaseFile() {
  const [ref, p, replay] = useAutoProgress<HTMLElement>(9000, 0.45);
  const mobile = useMobile();
  const L = mobile ? MOB : DESK;
  const fitRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [slam, setSlam] = useState(false);

  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setScale(Math.min(r.width / L.W, r.height / L.H));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [L.W, L.H]);

  useEffect(() => {
    setSlam(p > 0.86);
  }, [p]);

  // phases
  const rise = ease(seg(p, 0.0, 0.16)); // folder rises from drawer
  const open = ease(seg(p, 0.16, 0.27)); // cover opens
  const out = seg(p, 0.27, 0.36); // folder fades away
  const hl = seg(p, 0.48, 0.6);
  const threadT = (i: number) => seg(p, 0.6 + i * 0.06, 0.72 + i * 0.06);
  const caption =
    p < 0.16 ? 0 : p < 0.36 ? 1 : p < 0.6 ? 2 : p < 0.86 ? 3 : 4;
  const captions = [
    'Архив аула Көктал. Ящик «ІС № 1».',
    'Дело №1: пропали 48 000 ₸ на ремонт спортзала.',
    'Шесть документов. Ответ — в тексте, а не в догадке.',
    'Ученик связывает строки нитками: время, мел, расписание.',
    'Две строки противоречат друг другу. Версия доказана.',
  ];

  const folderStyle: CSSProperties = {
    transform: `translate(-50%, ${lerp(70, -50, rise)}%) scale(${lerp(0.62, 1, rise) * (1 + out * 0.2)}) rotate(${lerp(-6, 0, rise)}deg)`,
    opacity: 1 - out,
  };

  return (
    <section id="case" className="cf" ref={ref} aria-labelledby="cf-h">
      <div className="cf-sticky">
        <div className="wrap cf-head">
          <span className="eyebrow">Как играется дело</span>
          <h2 id="cf-h" className="h2 cf-h">
            Дело <em>вылетает из архива</em> — и раскрывается только чтением
          </h2>
        </div>

        <div className="cf-fit" ref={fitRef}>
          <div
            className={`cf-board lens-cursor ${slam ? 'is-slam' : ''}`}
            style={{ width: L.W, height: L.H, transform: `translate(-50%, -50%) scale(${scale})` }}
          >
            {/* archive cabinet + folder */}
            <div className="cf-cabinet" style={{ opacity: 1 - seg(p, 0.12, 0.3), transform: `translate(-50%, ${seg(p, 0.12, 0.3) * 40}px)` }}>
              <div className="cf-drawer" style={{ transform: `translateY(${lerp(0, 26, ease(seg(p, 0, 0.08)))}px)` }}>
                <span className="mono">ІС № 1 · ДЕЛО №1</span>
                <i />
              </div>
              <div className="cf-drawer cf-drawer--2"><span className="mono">ІС № 2–5</span><i /></div>
              <div className="cf-drawer cf-drawer--2"><span className="mono">ІС № 6–9</span><i /></div>
            </div>
            <div className="cf-folder" style={folderStyle} aria-hidden={out > 0.9}>
              <div className="cf-folder-back">
                <div className="cf-folder-page">
                  <span className="mono">ІС № 1 · ДЕЛО №1</span>
                  <b>Пропавшие деньги на ремонт школы</b>
                  <span>Школа аула Көктал · 48 000 ₸ · 6 документов · 4 подозреваемых</span>
                </div>
              </div>
              <div className="cf-folder-cover" style={{ transform: `rotateY(${-170 * open}deg)`, opacity: open > 0.97 ? 0 : 1 }}>
                <span className="cf-tab mono">№1</span>
                <span className="cf-cover-title">ІС · ДЕЛО</span>
                <span className="cf-cover-sub mono">аул Көктал · 14 қазан</span>
                <span className="cf-cover-seal" style={{ opacity: open > 0.45 ? 0 : 0.75 }}>Б-04</span>
              </div>
            </div>

            {/* threads */}
            <svg className="cf-threads" viewBox={`0 0 ${L.W} ${L.H}`} aria-hidden="true">
              {L.threads.map((t, i) => {
                const k = threadT(i);
                return (
                  <g key={i} style={{ opacity: k > 0 ? 1 : 0 }}>
                    <path d={t.d} className="cf-thread-shadow" pathLength={1} style={{ strokeDashoffset: 1 - k }} />
                    <path d={t.d} className="cf-thread" pathLength={1} style={{ strokeDashoffset: 1 - k }} />
                    {t.label && (
                      <text x={t.lx} y={t.ly} className="cf-thread-label" style={{ opacity: seg(k, 0.6, 1) }}>
                        {t.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* documents fly out of the folder */}
            {DOCS.map((d, i) => {
              const pos = L.docs[d.id];
              const t = ease(seg(p, 0.27 + i * 0.035, 0.42 + i * 0.035));
              const cx = L.W / 2 - pos.w / 2;
              const cy = L.H / 2 - 80;
              const st: CSSProperties = {
                width: pos.w,
                transform: `translate(${lerp(cx, pos.x, t)}px, ${lerp(cy, pos.y, t)}px) rotate(${lerp((i - 1.5) * 14, pos.r, t)}deg) scale(${lerp(0.4, 1, t)})`,
                opacity: t > 0 ? Math.min(1, t * 3) : 0,
              };
              return (
                <article key={d.id} className={`cf-doc cf-doc--${d.id}`} style={st}>
                  <header>
                    <span className="mono">{d.kind}</span>
                    <b>{d.title}</b>
                  </header>
                  {d.lines.map((ln, k) => (
                    <p key={k} className={ln.hl ? 'is-hl' : ''} style={ln.hl ? ({ '--hl': hl } as CSSProperties) : undefined}>
                      <span>{ln.t}</span>
                    </p>
                  ))}
                  <i className="cf-pin" />
                </article>
              );
            })}

            <div
              className="cf-suspect-wrap"
              style={{
                transform: `translate(${L.suspect.x}px, ${L.suspect.y}px) rotate(-3deg) scale(${lerp(0.6, 1, ease(seg(p, 0.42, 0.52)))})`,
                opacity: seg(p, 0.42, 0.5),
              }}
            >
              <SuspectPhoto />
            </div>

            <div className="cf-stamp" style={{ left: L.stamp.x, top: L.stamp.y }} aria-hidden={!slam}>
              <span>РАСКРЫТО</span>
              <small>доказано 3 документами</small>
            </div>
          </div>
        </div>

        <div className="wrap cf-foot">
          <div className="cf-captions" aria-live="polite">
            {captions.map((c, i) => (
              <p key={i} className={i === caption ? 'is-on' : ''}>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                {c}
              </p>
            ))}
          </div>
          <div className="cf-progress-row">
            <div className="cf-progress" aria-hidden="true">
              <i style={{ transform: `scaleX(${p})` }} />
            </div>
            <button type="button" className="btn btn-sm cf-replay" onClick={replay} disabled={p > 0 && p < 1}>
              ↻ Ещё раз
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
