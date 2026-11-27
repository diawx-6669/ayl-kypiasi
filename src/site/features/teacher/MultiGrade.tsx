import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, useInView } from '../../lib/hooks';

/** Feature 13 — one room, grades 7/8/9, same case, three task levels, teacher rotates. */

type G = 7 | 8 | 9;
const GRADES: G[] = [7, 8, 9];

const TASKS: Record<G, { skill: string; task: string; product: string; color: string }> = {
  7: {
    skill: 'Глаз',
    task: 'Найти в расписании автобуса №12 точное время вечернего рейса и сколько он едет.',
    product: 'Строка-доказательство из документа',
    color: '#d4923a',
  },
  8: {
    skill: 'Ум',
    task: 'Сопоставить журнал вахты, показание тёти Алмы и расписание: кто где был в 16:15 и в 17:35?',
    product: 'Таблица «время — кто — где»',
    color: '#2f8c84',
  },
  9: {
    skill: 'Чутьё',
    task: 'Назвать виновного, выбрать 2 документа и письменно объяснить, где ложь в объяснительной.',
    product: 'Абзац-обоснование с 2 уликами',
    color: '#b3332a',
  },
};

// 45-minute plan: who is with the teacher; others play independently on phones (offline)
const SLOTS: { from: number; to: number; with: G | 'all'; label: string }[] = [
  { from: 0, to: 6, with: 'all', label: 'Общая завязка дела' },
  { from: 6, to: 14, with: 7, label: 'Учитель с 7 классом' },
  { from: 14, to: 23, with: 8, label: 'Учитель с 8 классом' },
  { from: 23, to: 33, with: 9, label: 'Учитель с 9 классом' },
  { from: 33, to: 41, with: 'all', label: 'Старшие объясняют младшим' },
  { from: 41, to: 45, with: 'all', label: 'Версия класса и рефлексия' },
];

const DESK_X: Record<G | 'all', number> = { 7: 70, 8: 190, 9: 310, all: 190 };

export default function MultiGrade() {
  const [sel, setSel] = useState<G>(8);
  const [minute, setMinute] = useState(10);
  const [playing, setPlaying] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>();
  const raf = useRef(0);

  useEffect(() => {
    if (inView && !prefersReducedMotion()) {
      setMinute(0);
      setPlaying(true);
    }
  }, [inView]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setMinute((m) => {
        const n = (m >= 44.9 ? 0 : m) + dt * 3; // 3 lesson minutes per second
        return Math.min(n, 44.95);
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);

  useEffect(() => {
    if (playing && minute >= 44.95) setPlaying(false);
  }, [minute, playing]);

  const slot = SLOTS.find((s) => minute >= s.from && minute < s.to) || SLOTS[SLOTS.length - 1];
  const teacherX = DESK_X[slot.with];
  const t = TASKS[sel];

  return (
    <div className="tt-mg" ref={ref}>
      <div className="tt-mg-room card">
        <svg viewBox="0 0 380 210" className="tt-mg-svg" role="img" aria-label={`Минута ${Math.floor(minute)}: ${slot.label}`}>
          <rect x="0" y="0" width="380" height="210" rx="14" fill="#efe4cd" />
          <rect x="90" y="10" width="200" height="36" rx="4" fill="#1d3a43" />
          <text x="190" y="34" textAnchor="middle" fontSize="13" fill="#fbf6ec" fontFamily="JetBrains Mono Variable, monospace">
            Дело №1 · один кабинет
          </text>
          {GRADES.map((g) => {
            const active = slot.with === g || slot.with === 'all';
            return (
              <g
                key={g}
                className={`tt-mg-desk ${sel === g ? 'is-sel' : ''}`}
                onClick={() => setSel(g)}
                style={{ cursor: 'pointer' }}
                role="button"
                aria-label={`${g} класс`}
              >
                <rect x={DESK_X[g] - 48} y="110" width="96" height="40" rx="6" fill="#c8a676" stroke={sel === g ? TASKS[g].color : 'transparent'} strokeWidth="3" />
                {[-30, 0, 30].map((dx) => (
                  <g key={dx}>
                    <circle cx={DESK_X[g] + dx} cy="168" r="9" fill={TASKS[g].color} opacity={active ? 1 : 0.55} />
                    <rect x={DESK_X[g] + dx - 10} y="177" width="20" height="16" rx="6" fill={TASKS[g].color} opacity={active ? 1 : 0.55} />
                    {/* phone glow = independent play */}
                    {slot.with !== g && slot.with !== 'all' && (
                      <rect x={DESK_X[g] + dx - 5} y="124" width="10" height="14" rx="2" fill="#ffd58a" className="tt-mg-phone" />
                    )}
                  </g>
                ))}
                <text x={DESK_X[g]} y="104" textAnchor="middle" fontSize="16" fontWeight="700" fill="#18272c" fontFamily="Onest Variable, sans-serif">
                  {g} класс
                </text>
              </g>
            );
          })}
          <g className="tt-mg-teacher" style={{ transform: `translateX(${teacherX - 190}px)` }}>
            <circle cx="190" cy="64" r="10" fill="#18272c" />
            <path d="M178 92c0-12 5-18 12-18s12 6 12 18z" fill="#18272c" />
            <path d="M190 52l-6-6h12z" fill="#f2b45a" />
          </g>
        </svg>

        <div className="tt-mg-timeline">
          <div className="tt-mg-track" aria-hidden="true">
            {SLOTS.map((s) => (
              <span
                key={s.from}
                className={`tt-mg-seg ${slot === s ? 'is-on' : ''}`}
                style={{
                  left: `${(s.from / 45) * 100}%`,
                  width: `${((s.to - s.from) / 45) * 100}%`,
                  background: s.with === 'all' ? '#1d3a43' : TASKS[s.with].color,
                }}
              />
            ))}
            <span className="tt-mg-head" style={{ left: `${(minute / 45) * 100}%` }} />
          </div>
          <input
            type="range"
            min={0}
            max={44}
            step={1}
            value={Math.floor(minute)}
            onChange={(e) => {
              setPlaying(false);
              setMinute(+e.target.value);
            }}
            aria-label="Минута урока"
            className="tt-mg-range"
          />
          <div className="tt-mg-now">
            <span className="mono">{String(Math.floor(minute)).padStart(2, '0')}:00</span>
            <b>{slot.label}</b>
            <button type="button" className="tt-mg-play" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Пауза' : 'Воспроизвести'}>
              {playing ? '❚❚' : '▶'}
            </button>
          </div>
          <p className="tt-mg-hint">Пока учитель с одной группой, остальные играют дело в телефоне — без интернета, со своими подсказками.</p>
        </div>
      </div>

      <div className="tt-mg-side">
        <div className="tt-seg tt-seg--lg" role="tablist" aria-label="Класс">
          {GRADES.map((g) => (
            <button key={g} type="button" role="tab" aria-selected={sel === g} onClick={() => setSel(g)}>
              {g} класс
            </button>
          ))}
        </div>
        <div className="tt-mg-task" key={sel} style={{ ['--c' as string]: t.color }}>
          <span className="tt-mg-skill">Навык «{t.skill}»</span>
          <p className="tt-mg-task-text">{t.task}</p>
          <p className="tt-mg-product">
            <span className="mono">Результат:</span> {t.product}
          </p>
        </div>
        <p className="tt-mg-foot">
          Одно и то же дело — три уровня задания. Старшие в конце урока объясняют младшим свою версию: так 9 класс
          проговаривает доказательство, а 7 класс слышит образец рассуждения.
        </p>
      </div>
    </div>
  );
}
