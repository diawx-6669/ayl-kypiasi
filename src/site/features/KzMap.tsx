import { useEffect, useMemo, useState } from 'react';
import { useCountUp, useInView, prefersReducedMotion } from '../lib/hooks';
import './kzmap.css';

/* ------------------------------------------------------------------
   Hand-made simplified outline of Kazakhstan (approx. lon/lat of the
   border, ~95 points), equirectangular projection with cos(48°).
   ------------------------------------------------------------------ */
const BORDER: [number, number][] = [
  [48.9, 46.5], [47.9, 47.3], [47.1, 47.8], [46.6, 48.4], [46.8, 49.2], [47.3, 50.0], [47.9, 50.4],
  [48.7, 50.6], [48.6, 51.1], [49.5, 51.4], [50.4, 51.7], [51.6, 51.6], [52.4, 51.8], [53.5, 51.4],
  [54.6, 51.0], [55.7, 50.6], [56.6, 51.1], [57.6, 50.9], [58.6, 51.1], [59.6, 50.6], [60.4, 50.7],
  [61.4, 50.8], [61.7, 51.5], [60.4, 51.9], [60.0, 52.4], [61.0, 52.9], [60.9, 53.6], [61.6, 53.9],
  [62.6, 54.0], [63.8, 54.2], [65.2, 54.6], [66.6, 54.8], [67.8, 54.95], [68.6, 55.2], [69.3, 55.4],
  [70.3, 55.25], [70.9, 55.1], [71.2, 54.6], [71.2, 54.15], [72.2, 54.15], [73.1, 54.0], [73.7, 53.95],
  [73.4, 53.5], [74.4, 53.6], [75.4, 54.0], [76.3, 54.3], [76.8, 53.9], [77.4, 53.45], [78.2, 52.95],
  [78.9, 52.3], [79.4, 51.8], [80.1, 51.25], [80.7, 50.9], [81.5, 50.8], [82.5, 50.8], [83.3, 51.0],
  [83.9, 50.7], [84.4, 50.3], [85.1, 50.1], [85.6, 49.6], [86.4, 49.7], [86.9, 49.4], [87.3, 49.1],
  [86.6, 48.6], [85.8, 48.4], [85.6, 47.7], [85.5, 47.05], [84.7, 46.95], [83.9, 46.9], [83.0, 47.2],
  [82.6, 46.4], [82.3, 45.55], [81.4, 45.3], [80.5, 45.1], [80.0, 44.9], [80.4, 44.15], [80.3, 43.3],
  [80.2, 42.9], [79.3, 42.8], [78.3, 42.85], [77.2, 42.95], [76.2, 42.9], [75.4, 42.8], [74.5, 43.2],
  [73.6, 43.05], [73.1, 42.55], [72.0, 42.6], [71.2, 42.75], [70.5, 42.15], [69.9, 41.85], [69.2, 41.4],
  [68.6, 40.6], [68.1, 40.95], [67.4, 41.15], [66.6, 41.2], [66.4, 42.0], [66.0, 42.95], [65.2, 43.4],
  [64.3, 43.6], [63.2, 43.55], [62.0, 43.5], [61.0, 44.35], [59.9, 44.95], [58.6, 45.6], [57.4, 45.25],
  [56.0, 45.0], [56.0, 43.0], [56.0, 41.3], [55.3, 41.3], [54.7, 41.95], [54.1, 42.35], [53.0, 42.1],
  [52.5, 41.85], [52.75, 42.6], [52.3, 42.95], [51.4, 43.15], [51.15, 43.7], [50.85, 44.3], [50.35, 44.6],
  [51.0, 44.95], [51.3, 45.35], [52.2, 45.45], [52.9, 45.5], [53.15, 45.95], [53.1, 46.6],
  [52.4, 46.9], [51.9, 47.05], [51.2, 47.0], [50.2, 46.75], [49.4, 46.5],
];

const LON0 = 46.0;
const LAT0 = 55.8;
const K = 35.5;
const COS = Math.cos((48 * Math.PI) / 180);
const VW = Math.round((87.8 - LON0) * COS * K);
const VH = Math.round((LAT0 - 40.3) * K);
const px = (lon: number, lat: number) => [(lon - LON0) * COS * K, (LAT0 - lat) * K] as const;

const OUTLINE =
  BORDER.map(([lo, la], i) => {
    const [x, y] = px(lo, la);
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ') + ' Z';

/* Caspian & Aral (simplified, decorative) */
const CASPIAN = [[47.4, 43.6], [47.2, 44.6], [47.6, 45.6], [48.9, 46.5], [49.4, 46.5], [50.2, 46.75], [51.2, 47.0], [51.9, 47.05], [52.4, 46.9], [53.1, 46.6], [53.15, 45.95], [52.9, 45.5], [52.2, 45.45], [51.3, 45.35], [51.0, 44.95], [50.35, 44.6], [50.85, 44.3], [51.15, 43.7], [51.4, 43.15], [52.3, 42.95], [52.75, 42.6], [52.5, 41.85], [52.8, 40.9], [52.0, 40.4], [50.0, 40.4], [49.2, 41.2], [48.0, 42.3]];
const ARAL = [[58.4, 46.6], [59.6, 46.7], [61.2, 46.6], [61.6, 46.0], [60.9, 45.4], [59.6, 45.1], [58.6, 45.3], [58.2, 45.9]];
const blob = (pts: number[][]) =>
  pts.map(([lo, la], i) => { const [x, y] = px(lo, la); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ') + ' Z';

/* 17 regions (administrative centres) + 3 cities of republican significance */
const CITIES: { name: string; lon: number; lat: number; capital?: boolean; major?: boolean }[] = [
  { name: 'Астана', lon: 71.43, lat: 51.13, capital: true },
  { name: 'Алматы', lon: 76.89, lat: 43.24, major: true },
  { name: 'Шымкент', lon: 69.6, lat: 42.32, major: true },
  { name: 'Кокшетау', lon: 69.4, lat: 53.28 },
  { name: 'Актобе', lon: 57.17, lat: 50.28 },
  { name: 'Конаев', lon: 77.1, lat: 43.87 },
  { name: 'Атырау', lon: 51.92, lat: 47.1 },
  { name: 'Усть-Каменогорск', lon: 82.6, lat: 49.95 },
  { name: 'Тараз', lon: 71.37, lat: 42.9 },
  { name: 'Талдыкорган', lon: 78.38, lat: 45.0 },
  { name: 'Уральск', lon: 51.37, lat: 51.23 },
  { name: 'Караганда', lon: 73.1, lat: 49.8 },
  { name: 'Костанай', lon: 63.62, lat: 53.21 },
  { name: 'Кызылорда', lon: 65.5, lat: 44.85 },
  { name: 'Актау', lon: 51.3, lat: 43.65 },
  { name: 'Павлодар', lon: 76.95, lat: 52.29 },
  { name: 'Петропавловск', lon: 69.15, lat: 54.87 },
  { name: 'Туркестан', lon: 68.25, lat: 43.3 },
  { name: 'Жезказган', lon: 67.71, lat: 47.8 },
  { name: 'Семей', lon: 80.25, lat: 50.41 },
];

/* DEMO pilot schools — invented points, not real data. daysAgo = last sync. */
type School = { id: number; region: string; lon: number; lat: number; daysAgo: number; students: number };
const SCHOOLS: School[] = [
  { id: 3, region: 'Туркестанская обл.', lon: 68.9, lat: 42.9, daysAgo: 0, students: 64 },
  { id: 11, region: 'Жамбылская обл.', lon: 72.4, lat: 43.4, daysAgo: 1, students: 48 },
  { id: 7, region: 'Кызылординская обл.', lon: 64.6, lat: 45.3, daysAgo: 14, students: 37 },
  { id: 21, region: 'Алматинская обл.', lon: 76.2, lat: 44.0, daysAgo: 0, students: 71 },
  { id: 2, region: 'обл. Жетісу', lon: 79.5, lat: 45.4, daysAgo: 2, students: 29 },
  { id: 15, region: 'Абайская обл.', lon: 79.0, lat: 49.4, daysAgo: 19, students: 22 },
  { id: 4, region: 'ВКО', lon: 83.4, lat: 49.4, daysAgo: 1, students: 41 },
  { id: 9, region: 'Павлодарская обл.', lon: 75.6, lat: 51.6, daysAgo: 0, students: 53 },
  { id: 18, region: 'Карагандинская обл.', lon: 74.6, lat: 48.6, daysAgo: 3, students: 46 },
  { id: 6, region: 'обл. Ұлытау', lon: 66.4, lat: 48.6, daysAgo: 23, students: 18 },
  { id: 12, region: 'Акмолинская обл.', lon: 70.2, lat: 52.3, daysAgo: 0, students: 58 },
  { id: 5, region: 'СКО', lon: 68.0, lat: 54.3, daysAgo: 1, students: 34 },
  { id: 16, region: 'Костанайская обл.', lon: 64.6, lat: 52.0, daysAgo: 11, students: 27 },
  { id: 8, region: 'Актюбинская обл.', lon: 58.6, lat: 49.2, daysAgo: 0, students: 44 },
  { id: 14, region: 'ЗКО', lon: 52.6, lat: 50.4, daysAgo: 2, students: 31 },
  { id: 10, region: 'Атырауская обл.', lon: 53.4, lat: 47.6, daysAgo: 9, students: 26 },
  { id: 19, region: 'Мангистауская обл.', lon: 52.6, lat: 44.2, daysAgo: 1, students: 39 },
  { id: 1, region: 'Туркестанская обл.', lon: 67.4, lat: 42.2, daysAgo: 0, students: 82 },
  { id: 13, region: 'Жамбылская обл.', lon: 74.2, lat: 44.6, daysAgo: 16, students: 19 },
  { id: 17, region: 'Алматинская обл.', lon: 78.3, lat: 43.6, daysAgo: 0, students: 67 },
  { id: 20, region: 'Акмолинская обл.', lon: 72.6, lat: 51.9, daysAgo: 4, students: 36 },
  { id: 22, region: 'Кызылординская обл.', lon: 62.4, lat: 45.8, daysAgo: 1, students: 33 },
  { id: 23, region: 'Карагандинская обл.', lon: 71.6, lat: 47.3, daysAgo: 12, students: 21 },
  { id: 24, region: 'Павлодарская обл.', lon: 77.6, lat: 50.6, daysAgo: 0, students: 42 },
  { id: 25, region: 'Актюбинская обл.', lon: 61.0, lat: 48.3, daysAgo: 2, students: 28 },
];
const STALE = 7;

function syncText(d: number) {
  if (d === 0) return 'сегодня';
  if (d === 1) return 'вчера';
  const m10 = d % 10, m100 = d % 100;
  const w = m10 === 1 && m100 !== 11 ? 'день' : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 'дня' : 'дней';
  return `${d} ${w} назад`;
}

export default function KzMap() {
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -20% 0px');
  const [lit, setLit] = useState(0);
  const [sel, setSel] = useState<School | null>(null);

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) { setLit(SCHOOLS.length); return; }
    let i = 0;
    const t = setInterval(() => { i += 1; setLit(i); if (i >= SCHOOLS.length) clearInterval(t); }, 140);
    return () => clearInterval(t);
  }, [inView]);

  const active = SCHOOLS.filter((s) => s.daysAgo < STALE);
  const stale = SCHOOLS.filter((s) => s.daysAgo >= STALE);
  const totalStudents = SCHOOLS.reduce((a, s) => a + s.students, 0);
  const cSchools = useCountUp(SCHOOLS.length, inView, 1600);
  const cStudents = useCountUp(totalStudents, inView, 1900);
  const cCases = useCountUp(3214, inView, 2200);

  const cities = useMemo(() => CITIES.map((c) => ({ ...c, p: px(c.lon, c.lat) })), []);
  const schools = useMemo(() => SCHOOLS.map((s) => ({ ...s, p: px(s.lon, s.lat) })), []);
  const selP = sel ? px(sel.lon, sel.lat) : null;

  return (
    <section id="map" className="sec sec--night km">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">Карта пилота</span>
          <h2 className="h2">
            Аулы <em>загораются</em>, когда класс раскрывает дело
          </h2>
          <p className="lede">
            Так будет выглядеть карта для района и области: тёплая точка — школа синхронизировалась недавно, серая —
            давно без связи. Игра в серых школах продолжает работать: данные приходят, как только появится интернет.
          </p>
        </div>

        <div className="km-stage reveal" ref={ref}>
          <div className="km-demo-flag" role="note">
            <span>ДЕМО</span> данные условные: школы и цифры придуманы для показа
          </div>

          <div className="km-mapbox">
            <svg viewBox={`0 0 ${VW} ${VH}`} className="km-svg" role="img" aria-label="Карта Казахстана с демонстрационными пилотными школами">
              <defs>
                <radialGradient id="kmGlow">
                  <stop offset="0" stopColor="#ffd58a" stopOpacity="0.9" />
                  <stop offset="0.4" stopColor="#f2b45a" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#f2b45a" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="kmLand" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#1d3a43" />
                  <stop offset="1" stopColor="#15303a" />
                </linearGradient>
                <pattern id="kmHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(242,180,90,.06)" strokeWidth="2" />
                </pattern>
              </defs>
              <path d={blob(CASPIAN)} className="km-water" />
              <path d={blob(ARAL)} className="km-water" />
              <path d={OUTLINE} className={`km-land ${inView ? 'is-drawn' : ''}`} fill="url(#kmLand)" />
              <path d={OUTLINE} fill="url(#kmHatch)" pointerEvents="none" />
              <path d={OUTLINE} className={`km-border ${inView ? 'is-drawn' : ''}`} pathLength={1} />

              {cities.map((c) => (
                <g key={c.name} className={`km-city ${c.capital ? 'is-capital' : ''}`} transform={`translate(${c.p[0].toFixed(1)} ${c.p[1].toFixed(1)})`}>
                  {c.capital ? <path d="M0 -6 L1.8 -1.9 6 -1.9 2.6 0.8 3.8 5 0 2.5 -3.8 5 -2.6 0.8 -6 -1.9 -1.8 -1.9Z" /> : <circle r={c.major ? 3 : 2.2} />}
                  {(c.capital || c.major) && (
                    <text x="8" y="4">{c.name}</text>
                  )}
                </g>
              ))}

              {schools.map((s, i) => {
                const on = i < lit;
                const isStale = s.daysAgo >= STALE;
                return (
                  <g key={s.id} transform={`translate(${s.p[0].toFixed(1)} ${s.p[1].toFixed(1)})`}>
                  <g
                    className={`km-school ${on ? 'is-on' : ''} ${isStale ? 'is-stale' : 'is-live'} ${sel?.id === s.id ? 'is-sel' : ''}`}
                    tabIndex={0}
                    role="button"
                    aria-label={`Школа №${s.id} (демо), ${s.region}, последняя синхронизация ${syncText(s.daysAgo)}`}
                    onClick={() => setSel(sel?.id === s.id ? null : s)}
                    onMouseEnter={() => setSel(s)}
                    onFocus={() => setSel(s)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(s); } }}
                    style={{ ['--d' as string]: `${(i % 7) * 0.37}s` }}
                  >
                    {!isStale && <circle r="22" fill="url(#kmGlow)" className="km-halo" />}
                    {!isStale && <circle r="7" className="km-ring" />}
                    <circle r="11" className="km-hit" />
                    <circle r="4.6" className="km-dot" />
                  </g>
                  </g>
                );
              })}
            </svg>

            {sel && selP && (
              <div
                className={`km-tip ${sel.daysAgo >= STALE ? 'is-stale' : ''}`}
                style={{ left: `${(selP[0] / VW) * 100}%`, top: `${(selP[1] / VH) * 100}%` }}
                role="status"
              >
                <b>Школа №{sel.id}</b> <span className="km-tip-demo">демо</span>
                <span>{sel.region}</span>
                <span>
                  синхронизация: <i>{syncText(sel.daysAgo)}</i>
                </span>
                <span>{sel.students} учеников в игре</span>
              </div>
            )}
          </div>

          <div className="km-side">
            <ul className="km-legend" aria-label="Легенда">
              <li><i className="km-lg km-lg--live" /> на связи (≤ {STALE - 1} дн.) — {active.length}</li>
              <li><i className="km-lg km-lg--stale" /> давно без связи — {stale.length}</li>
              <li><i className="km-lg km-lg--city" /> областные центры</li>
            </ul>
            <div className="km-stats">
              <div><b className="mono">{cSchools}</b><span>школ-пилотов</span></div>
              <div><b className="mono">{cStudents.toLocaleString('ru-RU')}</b><span>учеников</span></div>
              <div><b className="mono">{cCases.toLocaleString('ru-RU')}</b><span>дел раскрыто</span></div>
            </div>
            <p className="km-note">
              <span className="demo-badge">демо</span> Все числа на этой карте — пример интерфейса, а не результаты
              пилота. Нажмите на точку, чтобы увидеть, когда школа последний раз выходила на связь.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
