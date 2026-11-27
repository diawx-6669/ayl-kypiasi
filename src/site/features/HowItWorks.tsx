import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useInView, prefersReducedMotion } from '../lib/hooks';
import './howitworks.css';

/* ---------- hand-drawn node icons, drawn in a 100×100 box ---------- */
const IconTeacher = () => (
  <g>
    <rect x="18" y="20" width="64" height="40" rx="4" fill="#1f6f69" stroke="#18272c" strokeWidth="2.5" />
    <path d="M28 33h26M28 42h34M28 51h18" stroke="#fbf6ec" strokeWidth="3" strokeLinecap="round" opacity=".85" />
    <circle cx="66" cy="62" r="11" fill="#f3d2a6" stroke="#18272c" strokeWidth="2.5" />
    <path d="M55 61c2-9 20-11 22 1" fill="#3e2a1a" />
    <path d="M60 63h4M68 63h4" stroke="#18272c" strokeWidth="1.8" />
    <path d="M50 92c1-12 8-17 16-17s15 5 16 17" fill="#d4923a" stroke="#18272c" strokeWidth="2.5" />
    <path d="M54 76 40 50" stroke="#a8661c" strokeWidth="3" strokeLinecap="round" />
  </g>
);
const IconCase = () => (
  <g>
    <path d="M14 30h26l6 7h40v48H14z" fill="#c8a676" stroke="#18272c" strokeWidth="2.5" strokeLinejoin="round" />
    <rect x="22" y="22" width="50" height="40" fill="#fbf6ec" stroke="#18272c" strokeWidth="2" transform="rotate(-6 47 42)" />
    <path d="M28 34h30M28 42h22" stroke="#6f7f80" strokeWidth="2.4" strokeLinecap="round" transform="rotate(-6 47 42)" />
    <path d="M14 44h72v41H14z" fill="#d9b886" stroke="#18272c" strokeWidth="2.5" strokeLinejoin="round" />
    <g transform="rotate(-12 60 66)">
      <rect x="44" y="58" width="34" height="14" rx="2" fill="none" stroke="#a4241c" strokeWidth="2.5" />
      <path d="M49 65h24" stroke="#a4241c" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  </g>
);
const IconStudent = () => (
  <g>
    <rect x="30" y="10" width="40" height="80" rx="7" fill="#18272c" />
    <rect x="34" y="18" width="32" height="62" rx="2" fill="#fbf6ec" />
    <path d="M38 27h24M38 35h18M38 43h22M38 51h14M38 59h22M38 67h16" stroke="#9aa6a7" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="36" y="39.5" width="26" height="7" rx="2" fill="#ffd58a" opacity=".85" />
    <path d="M62 52 80 34l6 6-18 18-8 2z" fill="#f2b45a" stroke="#18272c" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M78 36l6 6" stroke="#18272c" strokeWidth="2" />
  </g>
);
const IconData = () => (
  <g>
    <rect x="14" y="16" width="72" height="68" rx="8" fill="#fbf6ec" stroke="#18272c" strokeWidth="2.5" />
    <g className="hw-bars">
      <rect x="26" y="50" width="12" height="24" rx="2" fill="#1f6f69" />
      <rect x="44" y="34" width="12" height="40" rx="2" fill="#d4923a" />
      <rect x="62" y="42" width="12" height="32" rx="2" fill="#b3332a" />
    </g>
    <path d="M24 30l12-6 12 4 14-8 14 6" fill="none" stroke="#18272c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 4" />
  </g>
);

type Step = { key: string; title: string; kk: string; text: string; icon: ReactNode };
const STEPS: Step[] = [
  { key: 'teacher', title: 'Учитель', kk: 'Мұғалім', text: 'Выбирает дело под тему урока и класс — за минуту, без подготовки.', icon: <IconTeacher /> },
  { key: 'case', title: 'Дело', kk: 'Іс', text: 'Расписание, чек, переписка, показания — короткие «живые» тексты из жизни аула.', icon: <IconCase /> },
  { key: 'student', title: 'Ученик', kk: 'Оқушы', text: 'Читает, выделяет строки, сверяет время — и доказывает версию двумя уликами.', icon: <IconStudent /> },
  { key: 'data', title: 'Данные', kk: 'Деректер', text: 'Видно не только «верно/неверно», а где сбой: нашёл факт, сравнил, сделал вывод.', icon: <IconData /> },
];

const NX = [125, 375, 625, 875];
const NY = 120;
const LOOP = `M125 ${NY} L875 ${NY} C 975 ${NY} 975 320 875 320 L125 320 C 25 320 25 ${NY} 125 ${NY}`;

export default function HowItWorks() {
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -25% 0px');
  const pathRef = useRef<SVGPathElement | null>(null);
  const dotRef = useRef<SVGGElement | null>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) { setActive(4); return; }
    const path = pathRef.current;
    const dot = dotRef.current;
    if (!path || !dot) return;
    const len = path.getTotalLength();
    const topLen = 750; // length of the forward (top) segment
    let raf = 0;
    const t0 = performance.now() + 2200; // start after the path is drawn
    const period = 9000;
    let last = -2;
    const tick = (t: number) => {
      const el = t - t0;
      if (el >= 0) {
        const p = (el % period) / period;
        const d = p * len;
        const pt = path.getPointAtLength(d);
        dot.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
        let a = 4; // 4 = return path (data → teacher)
        if (d <= topLen + 20) a = Math.min(3, Math.max(0, Math.round((pt.x - 125) / 250)));
        if (a !== last) { last = a; setActive(a); }
        dot.style.opacity = '1';
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView]);

  return (
    <section id="how" className="sec sec--paper hw">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">Как это работает</span>
          <h2 className="h2">
            Один круг — <em>и учитель знает</em>, где класс спотыкается
          </h2>
          <p className="lede">
            Не ещё одна платформа с тестами. Короткий цикл, который помещается в урок: дело → чтение → доказательство →
            подсказка учителю, что делать завтра.
          </p>
        </div>

        <div ref={ref} className={`hw-stage ${inView ? 'is-in' : ''}`}>
          {/* desktop loop */}
          <svg className="hw-loop" viewBox="0 0 1000 380" aria-hidden="true">
            <path d={LOOP} className="hw-track" />
            <path ref={pathRef} d={LOOP} className="hw-path" pathLength={1} />
            <text className="hw-return-label" x="500" y="352" textAnchor="middle">
              данные → учителю · синхронизация, как только появится связь
            </text>
            <path d="M495 320 l12 -7 v14z" className="hw-arrow" />
            {[250, 500, 750].map((x) => (
              <path key={x} d={`M${x + 6} ${NY} l-12 -7 v14z`} className="hw-arrow hw-arrow--fwd" />
            ))}
            {STEPS.map((s, i) => (
              <g key={s.key} transform={`translate(${NX[i]} ${NY})`}>
                <g className={`hw-node ${active === i || (active === 4 && i === 0) ? 'is-active' : ''}`} style={{ ['--i' as string]: i }}>
                  <circle r="70" className="hw-node-glow" />
                  <circle r="56" className="hw-node-bg" />
                  <g transform="translate(-36 -36) scale(.72)">{s.icon}</g>
                  <circle r="56" className="hw-node-ring" transform="rotate(-90)" />
                </g>
              </g>
            ))}
            <g ref={dotRef} className="hw-dot" style={{ opacity: 0 }}>
              <circle r="13" className="hw-dot-glow" />
              <rect x="-7" y="-9" width="14" height="18" rx="2" className="hw-dot-paper" />
              <path d="M-4 -4h8M-4 0h8M-4 4h5" className="hw-dot-lines" />
            </g>
          </svg>

          <ol className="hw-steps">
            {STEPS.map((s, i) => (
              <li key={s.key} className={`hw-step ${active === i ? 'is-active' : ''}`} style={{ ['--i' as string]: i }}>
                <svg className="hw-step-icon" viewBox="0 0 100 100" aria-hidden="true">{s.icon}</svg>
                <div>
                  <span className="hw-num mono">0{i + 1}</span>
                  <h3 className="h3">
                    {s.title} <span className="kk hw-kk">· {s.kk}</span>
                  </h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
            <li className={`hw-step hw-step--return ${active === 4 ? 'is-active' : ''}`} style={{ ['--i' as string]: 4 }}>
              <svg className="hw-step-icon" viewBox="0 0 100 100" aria-hidden="true">
                <path d="M78 40A30 30 0 1 0 80 62" fill="none" stroke="#a8661c" strokeWidth="7" strokeLinecap="round" />
                <path d="M66 36l14 5 2-15" fill="none" stroke="#a8661c" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div>
                <span className="hw-num mono">↺</span>
                <h3 className="h3">Снова учитель</h3>
                <p>
                  Панель подсказывает следующий шаг: «класс путает время в расписании — дайте дело №2 парами». Без
                  интернета всё копится на телефоне и уходит при первой связи.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
