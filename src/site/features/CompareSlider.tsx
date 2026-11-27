import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, useInView } from '../lib/hooks';
import './compare-slider.css';

/** Feature 5 — before/after slider: «обычный тест» vs «наша игра». */

const ROWS: { k: string; test: string; game: string }[] = [
  {
    k: 'Что видит учитель',
    test: 'Балл: 6 из 10',
    game: 'Нашёл факт ✓ · Сопоставил ✓ · Доказал ✗',
  },
  {
    k: 'Почему ошибка',
    test: 'Неизвестно — видна только буква',
    game: 'Выбрал подозреваемого по мотиву, не сверив чек и расписание',
  },
  {
    k: 'Можно списать?',
    test: 'Букву у соседа — за секунду',
    game: 'Нужно отметить свои строки-доказательства и объяснить связь',
  },
  {
    k: 'Что делать завтра',
    test: '«Повторить тему»',
    game: 'Парная сверка двух таблиц — Дело №2',
  },
  {
    k: 'Зачем стараться',
    test: 'Ради оценки',
    game: 'Чтобы восстановить школу на карте аула',
  },
];

export default function CompareSlider() {
  const [pos, setPos] = useState(50);
  const [touched, setTouched] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -30% 0px');
  const [tableRef, tableIn] = useInView<HTMLDivElement>();

  // hint sweep once visible
  useEffect(() => {
    if (!inView || touched || prefersReducedMotion()) return;
    const keys = [50, 72, 30, 50];
    let i = 0;
    let raf = 0;
    let from = 50;
    let t0 = performance.now();
    const dur = 700;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      setPos(from + (keys[i + 1] - from) * e);
      if (p >= 1) {
        i++;
        if (i >= keys.length - 1) return;
        from = keys[i];
        t0 = now + 120;
      }
      raf = requestAnimationFrame(step);
    };
    const start = setTimeout(() => (raf = requestAnimationFrame(step)), 400);
    return () => {
      clearTimeout(start);
      cancelAnimationFrame(raf);
    };
  }, [inView, touched]);

  const setFromX = useCallback((clientX: number) => {
    const el = frame.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <section id="compare" className="sec sec--paper cs">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Тест против дела</span>
          <h2 className="h2">
            Тот же текст. <em>Другая</em> работа головы
          </h2>
          <p className="lede">
            Потяните ручку. Слева — привычная проверка чтения: выбери букву. Справа — то же умение в игре: найди строку,
            сопоставь два документа, докажи версию.
          </p>
        </div>

        <div ref={ref}>
          <div
            className={`cs-frame ${touched ? 'is-touched' : ''}`}
            ref={frame}
            style={{ ['--p' as string]: `${pos}%` }}
            onPointerDown={(e) => {
              dragging.current = true;
              setTouched(true);
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              setFromX(e.clientX);
            }}
            onPointerMove={(e) => dragging.current && setFromX(e.clientX)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            {/* ---------- LEFT: ordinary test ---------- */}
            <div className="cs-layer cs-test" aria-hidden="true">
              <div className="cs-sheet">
                <div className="cs-sheet-top">
                  <span>Контрольная работа · Чтение</span>
                  <span>Вариант 2</span>
                </div>
                <p className="cs-instr">Прочитайте текст и выберите один правильный ответ.</p>
                <div className="cs-lines">
                  {[92, 100, 88, 96, 70, 98, 84, 60].map((w, i) => (
                    <i key={i} style={{ width: `${w}%` }} />
                  ))}
                </div>
                {[
                  ['Кто взял деньги?', 1],
                  ['Во сколько ушёл автобус?', 2],
                  ['Где был Данияр в 17:30?', 0],
                ].map(([q, pick], qi) => (
                  <div className="cs-q" key={qi}>
                    <span className="cs-qn">{qi + 4}.</span>
                    <span className="cs-qt">{q}</span>
                    <span className="cs-opts">
                      {['А', 'Б', 'В', 'Г'].map((o, oi) => (
                        <span key={o} className={`cs-opt ${oi === pick ? 'is-filled' : ''}`}>
                          {o}
                        </span>
                      ))}
                    </span>
                  </div>
                ))}
                <div className="cs-grade">
                  <span className="cs-grade-n">6/10</span>
                  <span className="cs-grade-l">и всё?</span>
                </div>
              </div>
            </div>

            {/* ---------- RIGHT: our case file ---------- */}
            <div className="cs-layer cs-game" aria-hidden="true">
              <div className="cs-file">
                <div className="cs-tabs">
                  <span className="is-on">Расписание №12</span>
                  <span>Объяснительная</span>
                  <span>Показания</span>
                </div>
                <div className="cs-paper">
                  <div className="cs-doc-title">Расписание автобуса №12 · Аул → Райцентр</div>
                  <div className="cs-row">
                    <span>Послеобеденный</span>
                    <b className="mono">16:15</b>
                    <span className="mono">35 мин</span>
                  </div>
                  <div className="cs-row cs-row--hl">
                    <span>Вечерний</span>
                    <b className="mono">17:40</b>
                    <span className="mono">35 мин</span>
                    <em className="cs-tag cs-tag--eye">Глаз</em>
                  </div>
                  <div className="cs-quote">
                    «Уже в <mark>17:30</mark> я находился в районном центре» — Данияр
                    <em className="cs-tag cs-tag--mind">Ум</em>
                  </div>
                  <div className="cs-quote cs-quote--b">
                    «В <mark>17:35</mark> прибежал старшеклассник с красным мелом» — тётя Алма
                  </div>
                  <svg className="cs-thread" viewBox="0 0 200 120" preserveAspectRatio="none">
                    <path d="M186 22 C 200 50, 196 70, 170 86" />
                  </svg>
                  <div className="cs-proof">
                    <span className="cs-proof-l">Доказательство</span>
                    17:40 + 35 мин ≠ «17:30 в райцентре»
                  </div>
                  <span className="cs-stamp">Раскрыто</span>
                </div>
                <div className="cs-skills">
                  <span className="ok">Глаз ✓</span>
                  <span className="ok">Ум ✓</span>
                  <span className="warn">Чутьё — подсказка 2</span>
                </div>
              </div>
            </div>

            <div className="cs-labels" aria-hidden="true">
              <span className="cs-label cs-label--l">Обычный тест</span>
              <span className="cs-label cs-label--r">Ауыл құпиясы</span>
            </div>

            <div className="cs-handle" aria-hidden="true">
              <span className="cs-knob">
                <svg viewBox="0 0 24 24">
                  <path d="M9 6 3 12l6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>

            <input
              className="cs-range"
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(pos)}
              aria-label="Сравнение: обычный тест и игра. Стрелками влево-вправо двигайте границу"
              onChange={(e) => {
                setTouched(true);
                setPos(Number(e.target.value));
              }}
              onPointerDown={(e) => e.stopPropagation()}
            />
          </div>
        </div>

        <div className={`cs-table ${tableIn ? 'is-in' : ''}`} role="table" aria-label="Что узнаёт учитель" ref={tableRef}>
          <div className="cs-tr cs-th" role="row">
            <span role="columnheader">
              Пример одного ученика <span className="demo-badge">демо</span>
            </span>
            <span role="columnheader">Обычный тест</span>
            <span role="columnheader">Ауыл құпиясы</span>
          </div>
          {ROWS.map((r, i) => (
            <div className="cs-tr cs-tr--anim" role="row" key={r.k} style={{ transitionDelay: `${i * 70}ms` }}>
              <span role="rowheader" className="cs-k">
                {r.k}
              </span>
              <span role="cell" className="cs-v cs-v--test" data-label="Тест">
                {r.test}
              </span>
              <span role="cell" className="cs-v cs-v--game" data-label="Игра">
                {r.game}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
