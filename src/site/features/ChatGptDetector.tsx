import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { prefersReducedMotion, useInView } from '../lib/hooks';
import './chatgpt-detector.css';

/**
 * Feature 4 — «Детектор ChatGPT».
 * Honest demo: without the case text a chatbot guesses by pattern (motive),
 * the attentive reader links two exact lines and finds the contradiction.
 */

const QUESTION =
  'Кто взял 48 000 ₸ из кабинета №102? Подозреваемые: завхоз Ерлан, физрук Азамат, ученик Данияр, Гульнара из столовой.';
const BOT_ANSWER =
  'Скорее всего, завхоз Ерлан. У него был запасной ключ, и накануне он покупал стройматериалы — классический мотив. Ответ: А.';

// timeline (ms) for both panels
const T = {
  q: 300,
  typingStart: 1200,
  typingEnd: 1200 + BOT_ANSWER.length * 22,
  stampBot: 1200 + BOT_ANSWER.length * 22 + 450,
  hl1: 1500,
  hl2: 3300,
  thread: 4600,
  math: 5400,
  solved: 6700,
};

type Step = number; // elapsed ms bucket

export default function ChatGptDetector() {
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -25% 0px');
  const [t, setT] = useState<Step>(-1);
  const [run, setRun] = useState(0);
  const raf = useRef(0);
  const docsRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLTableRowElement>(null);
  const bRef = useRef<HTMLElement>(null);
  const [geo, setGeo] = useState({ w: 100, h: 100, ax: 90, ay: 30, bx: 80, by: 70 });

  // measure the two highlighted lines so the red thread connects them at any width
  useLayoutEffect(() => {
    const box = docsRef.current;
    if (!box) return;
    const measure = () => {
      const r = box.getBoundingClientRect();
      const a = aRef.current?.getBoundingClientRect();
      const b = bRef.current?.getBoundingClientRect();
      if (!a || !b) return;
      setGeo({
        w: r.width,
        h: r.height,
        ax: a.right - r.left + 7,
        ay: a.top - r.top + a.height / 2,
        bx: Math.min(b.right - r.left - 8, r.width - 30),
        by: b.top - r.top - 3,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) {
      setT(99999);
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const e = now - t0;
      setT(e);
      if (e < T.solved + 400) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [inView, run]);

  const typed =
    t < T.typingStart ? '' : BOT_ANSWER.slice(0, Math.max(0, Math.floor((t - T.typingStart) / 22)));
  const botTyping = t >= T.q + 300 && t < T.typingStart;
  const done = t >= T.solved;

  return (
    <section id="detector" className="sec sec--night2 gd">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Детектор ChatGPT</span>
          <h2 className="h2">
            Списать у чат-бота <em>не выйдет</em>. Ответ живёт в тексте дела
          </h2>
          <p className="lede">
            Каждое дело — это свои расписания, чеки и показания, которых нет в интернете. Без этих документов ИИ
            угадывает по шаблону. А игра принимает не букву ответа, а строки-доказательства и объяснение.
          </p>
        </div>

        <div className="gd-stage" ref={ref}>
          {/* ---------- Chatbot without the documents ---------- */}
          <article className="gd-panel gd-bot" aria-label="Чат-бот без текста дела">
            <header className="gd-head">
              <span className="gd-dot" />
              <span className="gd-dot" />
              <span className="gd-dot" />
              <span className="gd-title">Чат-бот · без документов дела</span>
            </header>
            <div className="gd-chat">
              <div className={`gd-msg gd-msg--me ${t >= T.q ? 'is-in' : ''}`}>{QUESTION}</div>
              {botTyping && (
                <div className="gd-msg gd-msg--bot gd-typing" aria-label="бот печатает">
                  <i />
                  <i />
                  <i />
                </div>
              )}
              {t >= T.typingStart && (
                <div className="gd-msg gd-msg--bot is-in">
                  {typed}
                  {t < T.typingEnd && <span className="gd-caret" />}
                </div>
              )}
            </div>
            <div className={`gd-stamp gd-stamp--bad ${t >= T.stampBot ? 'is-on' : ''}`} aria-hidden={t < T.stampBot}>
              Нет доказательств
            </div>
            <p className="gd-note">
              Бот не видел ни расписания автобуса, ни объяснительной Данияра — он выбрал того, у кого «есть мотив».
              Уверенно и <b>неверно</b>: у Ерлана алиби, он уехал в 16:15.
            </p>
          </article>

          {/* ---------- Attentive student ---------- */}
          <article className="gd-panel gd-student" aria-label="Внимательный ученик с документами">
            <header className="gd-head gd-head--paper">
              <span className="gd-title">Ученик · читает документы дела №1</span>
            </header>
            <div className="gd-docs lens-cursor" ref={docsRef}>
              <div className="gd-doc">
                <div className="gd-doc-label">Расписание автобуса №12</div>
                <table className="gd-table">
                  <tbody>
                    <tr>
                      <td>Послеобеденный</td>
                      <td className="mono">16:15</td>
                      <td className="mono">35 мин</td>
                      <td className="mono">16:50</td>
                    </tr>
                    <tr className={`gd-hl gd-hl--y ${t >= T.hl1 ? 'is-on' : ''}`} ref={aRef}>
                      <td>Вечерний</td>
                      <td className="mono">17:40</td>
                      <td className="mono">35 мин</td>
                      <td className="mono">18:15</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="gd-doc">
                <div className="gd-doc-label">Объяснительная Данияра (9 «А»)</div>
                <p>
                  Я зашёл в школу после четырёх, взял куртку и ушёл.{' '}
                  <mark className={`gd-hl gd-hl--r ${t >= T.hl2 ? 'is-on' : ''}`} ref={bRef}>
                    Уже в 17:30 я спокойно находился в районном центре
                  </mark>{' '}
                  на тренировке.
                </p>
              </div>

              <svg className={`gd-thread ${t >= T.thread ? 'is-on' : ''}`} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
                <path
                  pathLength={1}
                  d={`M${geo.ax} ${geo.ay} C ${geo.w - 4} ${geo.ay + 20}, ${geo.w - 4} ${geo.by - 30}, ${geo.bx} ${geo.by}`}
                />
                <circle className="gd-pin" cx={geo.ax} cy={geo.ay} r="6" />
                <circle className="gd-pin gd-pin--b" cx={geo.bx} cy={geo.by} r="6" />
              </svg>
            </div>

            <div className={`gd-math ${t >= T.math ? 'is-on' : ''}`}>
              <span className="mono">17:40</span> + <span className="mono">35 мин</span> = <span className="mono">18:15</span>
              <span className="gd-gt">≠</span>
              <span className="mono">«в 17:30 в райцентре»</span>
              <small>Противоречие: такого автобуса нет. А в 17:35 тётя Алма видела его на остановке.</small>
              <span className={`gd-stamp gd-stamp--ok ${done ? 'is-on' : ''}`} aria-hidden={!done}>
                Раскрыто
              </span>
            </div>
          </article>
        </div>

        <div className="gd-foot">
          <ul className="gd-points">
            <li>
              <b>Текста дела нет в интернете.</b> Время, суммы и имена свои в каждом деле — без них ИИ только гадает.
            </li>
            <li>
              <b>Оценивается путь, а не буква.</b> Ученик отмечает строки-доказательства и выбирает объяснение;
              учитель видит, на каком шаге ошибка.
            </li>
            <li>
              <b>Честно:</b> если вставить в ИИ все документы, он может помочь найти противоречие. Поэтому ценность —
              в навыке: найти, сопоставить, доказать своими отметками в тексте.
            </li>
          </ul>
          <button
            type="button"
            className="btn btn-dark btn-sm gd-replay"
            onClick={() => {
              setT(-1);
              setRun((r) => r + 1);
            }}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 10a6 6 0 1 0 2-4.5M4 3v3.5h3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Повторить
          </button>
        </div>
      </div>
    </section>
  );
}
