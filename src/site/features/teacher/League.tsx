import { useEffect, useState } from 'react';
import { useCountUp, useInView } from '../../lib/hooks';

/** Feature 16 — league of auls: classes ranked by evidence accuracy, not speed (demo data). */

interface Row {
  cls: string;
  aul: string;
  acc: number;
  cases: number;
}

const DATA: Record<'week' | 'term', Row[]> = {
  week: [
    { cls: '8 «Б»', aul: 'Көктал', acc: 92, cases: 3 },
    { cls: '9 «А»', aul: 'Ақбұлақ', acc: 88, cases: 3 },
    { cls: '7 «А»', aul: 'Жаңаталап', acc: 81, cases: 2 },
    { cls: '7–9 (малокомплект)', aul: 'Бірлік', acc: 79, cases: 2 },
    { cls: '8 «А»', aul: 'Қызылжар', acc: 74, cases: 3 },
    { cls: '9 «Б»', aul: 'Көктал', acc: 68, cases: 1 },
  ],
  term: [
    { cls: '9 «А»', aul: 'Ақбұлақ', acc: 90, cases: 11 },
    { cls: '7–9 (малокомплект)', aul: 'Бірлік', acc: 87, cases: 9 },
    { cls: '8 «Б»', aul: 'Көктал', acc: 85, cases: 12 },
    { cls: '8 «А»', aul: 'Қызылжар', acc: 80, cases: 10 },
    { cls: '7 «А»', aul: 'Жаңаталап', acc: 77, cases: 8 },
    { cls: '9 «Б»', aul: 'Көктал', acc: 71, cases: 7 },
  ],
};

function Bar({ r, i, run }: { r: Row; i: number; run: boolean }) {
  const v = useCountUp(r.acc, run, 1200 + i * 120);
  return (
    <li className={`tt-lg-row ${i === 0 ? 'is-first' : ''}`} style={{ ['--i' as string]: i }}>
      <span className="tt-lg-place mono">{i + 1}</span>
      <div className="tt-lg-who">
        <b>{r.cls}</b>
        <span lang="kk">аул {r.aul}</span>
      </div>
      <div className="tt-lg-bar" aria-hidden="true">
        <span style={{ width: run ? `${r.acc}%` : '0%', transitionDelay: `${i * 90}ms` }} />
      </div>
      <span className="tt-lg-acc mono" aria-label={`точность ${r.acc}%`}>
        {v}%
      </span>
      <span className="tt-lg-cases mono">{r.cases} дел</span>
    </li>
  );
}

export default function League() {
  const [period, setPeriod] = useState<'week' | 'term'>('week');
  const [ref, inView] = useInView<HTMLDivElement>();
  const [run, setRun] = useState(false);
  useEffect(() => {
    if (!inView) return;
    setRun(false);
    const t = setTimeout(() => setRun(true), 40);
    return () => clearTimeout(t);
  }, [inView, period]);

  return (
    <div className="tt-lg" ref={ref}>
      <div className="tt-lg-head">
        <div>
          <p className="tt-lg-title">
            Лига аулов <span className="demo-badge">демо</span>
          </p>
          <p className="tt-lg-sub">
            Рейтинг классов по <b>точности доказательств</b>: доля верно выбранных строк-улик среди всех выбранных. Скорость
            не учитывается — угадывать бесполезно.
          </p>
        </div>
        <div className="tt-seg" role="radiogroup" aria-label="Период">
          <button type="button" role="radio" aria-checked={period === 'week'} onClick={() => setPeriod('week')}>
            Неделя
          </button>
          <button type="button" role="radio" aria-checked={period === 'term'} onClick={() => setPeriod('term')}>
            Четверть
          </button>
        </div>
      </div>
      <ol className="tt-lg-list" key={period}>
        {DATA[period].map((r, i) => (
          <Bar key={r.cls + r.aul} r={r} i={i} run={run} />
        ))}
      </ol>
      <p className="tt-lg-foot">
        Сравниваются классы, а не дети: в лиге нет фамилий. Малокомплектная школа соревнуется на равных — считается
        точность, а не число учеников. Названия и цифры — демонстрационные.
      </p>
    </div>
  );
}
