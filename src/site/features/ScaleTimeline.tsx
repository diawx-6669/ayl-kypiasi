import { useEffect, useRef, useState } from 'react';
import { useInView } from '../lib/hooks';
import './scaletimeline.css';

type Status = 'live' | 'next' | 'future';
type Step = { title: string; kk: string; size: string; status: Status; need: string[]; change: string };

const STATUS_LABEL: Record<Status, string> = { live: 'уже работает', next: 'следующий шаг', future: 'будущее' };

const STEPS: Step[] = [
  {
    title: 'Класс', kk: 'Сынып', size: '10–25 учеников', status: 'live',
    need: ['1 учитель', 'телефоны или компьютерный класс', '0 ₸ и ноль интернета'],
    change: 'Ученики читают документы, а не угадывают ответ. Учитель видит «Глаз / Ум / Чутьё» каждого и где именно сбой.',
  },
  {
    title: 'Школа', kk: 'Мектеп', size: 'несколько классов', status: 'next',
    need: ['ответственный учитель', 'школьный Wi-Fi раз в день для синхронизации'],
    change: 'Общий рейтинг классов «Лига аулов», завуч видит сводку по параллелям, малокомплектный класс 7/8/9 — в одном кабинете.',
  },
  {
    title: 'Район', kk: 'Аудан', size: 'десятки школ', status: 'next',
    need: ['методист района', 'сводка без персональных данных', 'синхронизация, когда появляется сеть'],
    change: 'Методист видит, в каких школах просела «сверка фактов», и отправляет нужное дело, а не общую методичку.',
  },
  {
    title: 'Область', kk: 'Облыс', size: 'сотни школ', status: 'future',
    need: ['банк дел на казахском и русском, проверенный носителями', 'обучение методистов'],
    change: 'Курсы повышения квалификации строятся на реальных данных: какие навыки чтения проседают именно в этой области.',
  },
  {
    title: 'Страна', kk: 'Ел', size: 'тысячи сельских школ', status: 'future',
    need: ['калибровка заданий по уровням PISA', 'открытый конструктор дел для учителей'],
    change: 'Регулярный срез читательской грамотности между циклами PISA — без отдельного теста, из обычных уроков.',
  },
];

const RADII = [34, 70, 108, 148, 190];

function Rings({ active, small = false }: { active: number; small?: boolean }) {
  return (
    <svg viewBox="-200 -200 400 400" className={small ? 'sc-mini' : 'sc-rings'} aria-hidden="true">
      {RADII.map((r, i) => (
        <g key={r} className={`sc-ring ${i <= active ? 'is-on' : ''} ${i === active ? 'is-cur' : ''}`} style={{ ['--i' as string]: i }}>
          <circle r={r} className="sc-ring-fill" />
          <circle r={r} className="sc-ring-line" />
          {!small && i > 0 && (
            <g className="sc-ring-dots">
              {Array.from({ length: 6 + i * 4 }).map((_, k, arr) => {
                const a = (k / arr.length) * Math.PI * 2 + i * 0.4;
                return <circle key={k} cx={(Math.cos(a) * r).toFixed(1)} cy={(Math.sin(a) * r).toFixed(1)} r={i < 3 ? 3.2 : 2.4} />;
              })}
            </g>
          )}
        </g>
      ))}
      {!small && (
        <g className="sc-core">
          <circle r="14" />
          <path d="M-7 4 0 -6 7 4z" />
        </g>
      )}
    </svg>
  );
}

export default function ScaleTimeline() {
  const [active, setActive] = useState(0);
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -20% 0px');
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const i = Number((e.target as HTMLElement).dataset.i);
            setActive(i);
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const cur = STEPS[active];

  return (
    <section id="scale" className="sec sec--night2 sc">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">Масштаб</span>
          <h2 className="h2">
            От одного класса — <em>до страны</em>
          </h2>
          <p className="lede">
            Каждый шаг добавляет одного человека и одну сводку, а не новый сервер. Честно отмечаем, что уже работает, а
            что пока план.
          </p>
        </div>

        <div ref={ref} className={`sc-grid ${inView ? 'is-in' : ''}`}>
          <div className="sc-visual" aria-hidden="true">
            <div className="sc-visual-inner">
              <Rings active={active} />
              <div className="sc-caption">
                <span className="mono">{String(active + 1).padStart(2, '0')} / 05</span>
                <b>{cur.title}</b>
                <span>{cur.size}</span>
              </div>
            </div>
          </div>

          <ol className="sc-steps" style={{ ['--p' as string]: active / (STEPS.length - 1) }}>
            <span className="sc-rail" aria-hidden="true">
              <span className="sc-rail-fill" />
            </span>
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => { stepRefs.current[i] = el; }}
                data-i={i}
                className={`sc-step ${i <= active ? 'is-past' : ''} ${i === active ? 'is-active' : ''}`}
              >
                <span className="sc-node" aria-hidden="true">
                  <Rings active={i} small />
                </span>
                <div className="sc-body">
                  <div className="sc-top">
                    <h3 className="h3">
                      {s.title} <span className="kk sc-kk">· {s.kk}</span>
                    </h3>
                    <span className={`chip chip--${s.status}`}>{STATUS_LABEL[s.status]}</span>
                  </div>
                  <p className="sc-size mono">{s.size}</p>
                  <div className="sc-cols">
                    <div>
                      <span className="sc-lbl">Что нужно</span>
                      <ul>
                        {s.need.map((n) => (
                          <li key={n}>{n}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="sc-lbl">Что меняется</span>
                      <p>{s.change}</p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
