import { useCallback, useEffect, useRef, useState } from 'react';
import { setNetMode } from '../../shared/net';
import { prefersReducedMotion } from '../lib/hooks';
import './jury.css';

/* «Режим жюри»: one button → 90-second guided auto-tour with 5 criteria highlighted. */

const CRITERIA = [
  { k: 'Проблема', d: 'актуальность' },
  { k: 'Педагогика', d: 'как учит' },
  { k: 'Доступность', d: 'офлайн, 0 ₸' },
  { k: 'Масштаб', d: 'от класса до страны' },
  { k: 'Продукт', d: 'готовность, вовлечение' },
];

type Step = {
  sel: string; // section to visit
  focus?: string; // element to spotlight
  crit: number;
  sec: number;
  title: string;
  text: string;
  sweep?: boolean; // auto-scroll through a tall sticky section
  enter?: () => void;
  leave?: () => void;
};

const STEPS: Step[] = [
  { sel: '#hero', focus: '.hero-title', crit: 0, sec: 7, title: 'Детектив, который учит читать', text: 'Ауыл құпиясы — офлайн-игра для 7–9 классов сельских школ: дело раскрывается только внимательным чтением документов.' },
  { sel: '#pisa', crit: 0, sec: 10, sweep: true, title: '36 из 100 — данные PISA 2022', text: 'Только 36% подростков Казахстана читают на базовом уровне и выше (ОЭСР — 74%). Каждое окно — ученик.' },
  { sel: '#case', crit: 1, sec: 14, sweep: true, title: 'Доказательство, а не угадывание', text: 'Ученик связывает строки разных документов. Ответ «наугад» не засчитывается — нужны 2 улики и объяснение противоречия.' },
  { sel: '#detector', crit: 1, sec: 8, title: 'ChatGPT не спишет', text: 'Без текста дела ИИ не знает ответа, а проверяются выбранные строки-улики — их у соседа не перепишешь.' },
  { sel: '#teacher', crit: 1, sec: 9, title: 'Учитель видит, где споткнулось чтение', text: 'Найти факт, сопоставить или доказать — не просто балл. Плюс план урока ҚМЖ/КСП из дела за минуту.' },
  {
    sel: '#offline', crit: 2, sec: 10, title: 'Интернет выключен — всё работает', text: 'Прямо сейчас сеть «выключена»: игра, дела и панель учителя открываются из памяти телефона. Прогресс догонит сервер позже.',
    enter: () => setNetMode('offline'), leave: () => setNetMode('online'),
  },
  { sel: '#map', crit: 3, sec: 8, title: 'Карта пилотов', text: 'Школы загораются по мере синхронизации; серые — давно без связи. Это демо-данные, помечены.' },
  { sel: '#scale', crit: 3, sec: 8, title: 'Класс → школа → район → область → страна', text: 'Работает уже на уровне класса без затрат. Каждый следующий шаг — без новой инфраструктуры.' },
  { sel: '#residents', crit: 4, sec: 8, title: 'Вовлечение', text: 'Карточки жителей, восстановление аула, ежедневное мини-дело, газета с никами — мотивация без двоек.' },
  { sel: '#finale', focus: '.fin-cta', crit: 4, sec: 7, title: 'Готово к пилоту завтра', text: 'Откройте игру и пройдите дело №1 за 10 минут — на любом телефоне, без регистрации.' },
];
const TOTAL = STEPS.reduce((a, s) => a + s.sec, 0);

function sweepTo(el: HTMLElement, ms: number) {
  const top = el.getBoundingClientRect().top + window.scrollY;
  const span = Math.max(0, el.offsetHeight - window.innerHeight);
  if (prefersReducedMotion()) {
    window.scrollTo(0, top + span * 0.95);
    return () => {};
  }
  const from = window.scrollY;
  const t0 = performance.now();
  const lead = 700;
  let raf = 0;
  const tick = (t: number) => {
    const e = t - t0;
    let y: number;
    if (e < lead) {
      const k = e / lead;
      y = from + (top - from) * (1 - Math.pow(1 - k, 3));
    } else {
      const k = Math.min(1, (e - lead) / (ms - lead));
      y = top + span * 0.95 * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
    }
    window.scrollTo(0, y);
    if (e < ms) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

function Button() {
  return (
    <button type="button" className="jm-btn" onClick={() => window.dispatchEvent(new Event('auyl:jury'))} aria-label="Режим жюри: автотур за 90 секунд">
      <span className="jm-dot" aria-hidden="true" />
      <span className="jm-btn-l">Режим жюри</span>
      <span className="jm-btn-s">Жюри</span>
    </button>
  );
}

function Overlay() {
  const [on, setOn] = useState(false);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0); // seconds within current step
  const [done, setDone] = useState(false);
  const [ring, setRing] = useState<DOMRect | null>(null);
  const stopSweep = useRef<() => void>(() => {});
  const step = STEPS[i];

  const start = useCallback(() => {
    setDone(false);
    setI(0);
    setElapsed(0);
    setPaused(false);
    setOn(true);
  }, []);
  const exit = useCallback(() => {
    stopSweep.current();
    STEPS.forEach((s) => s.leave?.());
    setOn(false);
    setRing(null);
  }, []);

  useEffect(() => {
    const h = () => start();
    window.addEventListener('auyl:jury', h);
    if (new URLSearchParams(location.search).get('jury') === '1') setTimeout(start, 900);
    return () => window.removeEventListener('auyl:jury', h);
  }, [start]);

  // enter a step: scroll + side effects
  useEffect(() => {
    if (!on || done) return;
    const el = document.querySelector<HTMLElement>(step.sel);
    if (!el) return;
    step.enter?.();
    if (step.sweep) {
      stopSweep.current = sweepTo(el, step.sec * 1000 - 400);
    } else {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      stopSweep.current = () => {};
    }
    return () => {
      stopSweep.current();
      step.leave?.();
    };
  }, [on, i, done, step]);

  // timer
  useEffect(() => {
    if (!on || paused || done) return;
    const t0 = performance.now() - elapsed * 1000;
    let raf = 0;
    const tick = (t: number) => {
      const e = (t - t0) / 1000;
      if (e >= step.sec) {
        if (i < STEPS.length - 1) {
          setI(i + 1);
          setElapsed(0);
        } else {
          setDone(true);
          setRing(null);
        }
        return;
      }
      setElapsed(e);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, paused, done, i]);

  // spotlight ring follows focus element
  useEffect(() => {
    if (!on || done || !step.focus) {
      setRing(null);
      return;
    }
    let raf = 0;
    const tick = () => {
      const el = document.querySelector(`${step.sel} ${step.focus}`);
      setRing(el ? el.getBoundingClientRect() : null);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, done, step]);

  // keyboard
  useEffect(() => {
    if (!on) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exit();
      else if (e.key === ' ' && !done) {
        e.preventDefault();
        setPaused((v) => !v);
      } else if (e.key === 'ArrowRight' && !done) next();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const next = () => {
    if (i < STEPS.length - 1) {
      setI(i + 1);
      setElapsed(0);
    } else setDone(true);
  };

  if (!on) return null;
  const before = STEPS.slice(0, i).reduce((a, s) => a + s.sec, 0);
  const totalElapsed = done ? TOTAL : before + elapsed;
  const left = Math.max(0, Math.ceil(TOTAL - totalElapsed));

  return (
    <div className="jm" role="dialog" aria-modal="false" aria-label="Режим жюри">
      {ring && (
        <div
          className="jm-ring"
          style={{ left: ring.left - 14, top: ring.top - 12, width: ring.width + 28, height: ring.height + 24 }}
          aria-hidden="true"
        />
      )}
      <div className={`jm-hud ${done ? 'is-done' : ''}`}>
        <div className="jm-top">
          <span className="jm-rec mono">
            <i />
            {done ? 'ТУР ЗАВЕРШЁН' : paused ? 'ПАУЗА' : 'ТУР ДЛЯ ЖЮРИ'}
          </span>
          <span className="jm-time mono">{done ? '90 сек' : `0:${String(left).padStart(2, '0')}`}</span>
          <button type="button" className="jm-x" onClick={exit} aria-label="Выйти из режима жюри">
            ✕
          </button>
        </div>
        <ol className="jm-crit">
          {CRITERIA.map((c, k) => {
            const state = done || k < step.crit ? 'is-ok' : k === step.crit ? 'is-now' : '';
            return (
              <li key={k} className={state}>
                <span className="jm-crit-n mono">{state === 'is-ok' ? '✓' : k + 1}</span>
                <span className="jm-crit-k">{c.k}</span>
              </li>
            );
          })}
        </ol>
        {done ? (
          <div className="jm-body" key="done">
            <h3 className="jm-title">Все 5 критериев — за 90 секунд</h3>
            <p className="jm-text">Дальше — сами: игра открывается без регистрации и работает без интернета.</p>
            <div className="jm-actions">
              <a className="btn btn-primary btn-sm" href="/game">Играть дело №1</a>
              <button type="button" className="btn btn-dark btn-sm" onClick={start}>Ещё раз</button>
              <button type="button" className="btn btn-dark btn-sm" onClick={exit}>Закрыть</button>
            </div>
          </div>
        ) : (
          <div className="jm-body" key={i}>
            <p className="jm-kicker mono">
              {String(i + 1).padStart(2, '0')}/{STEPS.length} · {CRITERIA[step.crit].k} — {CRITERIA[step.crit].d}
            </p>
            <h3 className="jm-title">{step.title}</h3>
            <p className="jm-text">{step.text}</p>
            <div className="jm-actions">
              <button type="button" className="btn btn-dark btn-sm" onClick={() => setPaused((v) => !v)}>
                {paused ? '▶ Продолжить' : '❚❚ Пауза'}
              </button>
              <button type="button" className="btn btn-dark btn-sm" onClick={next}>
                Дальше →
              </button>
            </div>
          </div>
        )}
        <div className="jm-bar" aria-hidden="true">
          {STEPS.map((s, k) => (
            <i key={k} style={{ flexGrow: s.sec }}>
              <b style={{ transform: `scaleX(${done || k < i ? 1 : k === i ? elapsed / s.sec : 0})` }} />
            </i>
          ))}
        </div>
      </div>
    </div>
  );
}

export default { Button, Overlay };
