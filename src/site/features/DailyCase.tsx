import { useEffect, useMemo, useState } from 'react';
import './dc.css';

/** Feature 8 — Daily mini-case with a streak of days (offline, localStorage). */

interface Micro {
  title: string;
  source: string;
  lines: string[];
  /** fragment of a line that proves the answer — highlighted after answering */
  clue: string;
  q: string;
  options: string[];
  correct: number;
  why: string;
}

const MICRO: Micro[] = [
  {
    title: 'Записка в библиотеке',
    source: 'Дверь библиотеки',
    lines: ['Книги вернуть до пятницы.', 'В четверг библиотека закрыта — санитарный день.'],
    clue: 'В четверг библиотека закрыта',
    q: 'Какой последний день, когда Асан успеет вернуть книгу?',
    options: ['Пятница', 'Среда', 'Четверг'],
    correct: 1,
    why: '«До пятницы» — значит пятница уже не подходит. Четверг закрыт. Остаётся среда.',
  },
  {
    title: 'Объявление на остановке',
    source: 'Остановка у школы',
    lines: ['Автобус №7 в райцентр — по будням в 8:10.', 'В субботу — на час позже. В воскресенье не ходит.'],
    clue: 'В субботу — на час позже',
    q: 'Айгерим едет в райцентр в субботу. Во сколько уходит автобус?',
    options: ['8:10', '7:10', '9:10'],
    correct: 2,
    why: '«На час позже» будничного времени 8:10 — это 9:10.',
  },
  {
    title: 'Чек из магазина',
    source: 'Магазин «Береке»',
    lines: ['Хлеб — 2 × 180 ₸. Молоко — 450 ₸.', 'Итого: 810 ₸. Оплачено: 1 000 ₸. Сдача: 290 ₸.'],
    clue: 'Сдача: 290 ₸',
    q: 'Что в этом чеке не сходится?',
    options: ['Сумма «Итого»', 'Сдача', 'Всё верно'],
    correct: 1,
    why: '2 × 180 + 450 = 810 — итог верный. Но 1 000 − 810 = 190, а не 290.',
  },
  {
    title: 'Сообщения в чате 8 «Б»',
    source: 'Чат класса',
    lines: ['Марат: Завтра субботник в 10:00!', 'Классный руководитель: Поправка — субботник переносим на воскресенье, время то же.'],
    clue: 'время то же',
    q: 'Когда на самом деле субботник?',
    options: ['Завтра в 10:00', 'В воскресенье, время не сказано', 'В воскресенье в 10:00'],
    correct: 2,
    why: 'Учитель поменял только день. «Время то же» — значит 10:00 остаётся.',
  },
  {
    title: 'Показание у колодца',
    source: 'Опрос свидетеля · октябрь',
    lines: ['«Я видел Бекзата у колодца, когда солнце уже село. Было около шести».', 'Справка: в октябре в ауле солнце садится около 18:40.'],
    clue: 'солнце садится около 18:40',
    q: 'Что можно сказать о времени встречи?',
    options: ['Было ровно 18:00', 'Было не раньше 18:40', 'Бекзата там не было'],
    correct: 1,
    why: 'Свидетель уверен, что солнце уже село, а оно садится около 18:40. Его «около шести» — неточность.',
  },
  {
    title: 'Расписание кружков',
    source: 'Доска объявлений',
    lines: ['Шахматы: пн и ср в 15:00, актовый зал.', 'Внимание: в эту среду актовый зал занят — шахматы проходят в кабинете №12.'],
    clue: 'шахматы проходят в кабинете №12',
    q: 'Куда идти на шахматы в эту среду?',
    options: ['В актовый зал', 'В кабинет №12', 'Кружок отменён'],
    correct: 1,
    why: 'Кружок не отменён — его перенесли в кабинет №12.',
  },
  {
    title: 'Находка у столовой',
    source: 'Объявление вахтёра',
    lines: ['Найден ключ с красным брелоком возле столовой.', 'Обращаться к вахтёру до 17:00.'],
    clue: 'с красным брелоком',
    q: 'Дана потеряла ключ с синим брелоком. Что ей делать?',
    options: ['Идти к вахтёру до 17:00', 'Искать дальше — это не её ключ', 'Идти в столовую'],
    correct: 1,
    why: 'Найден ключ с красным брелоком, а у Даны — синий. Это другой ключ.',
  },
];

const KEY = 'auyl_daily_v1';
interface Store {
  history: Record<string, 'ok' | 'miss'>;
  answers: Record<string, number>;
}

const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayIndex = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

function load(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') return { history: raw.history || {}, answers: raw.answers || {} };
  } catch {
    /* ignore */
  }
  return { history: {}, answers: {} };
}
function save(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

function streakOf(history: Store['history'], today: Date): number {
  let n = 0;
  const d = new Date(today);
  // today not solved yet doesn't break the streak
  if (history[dayKey(d)] !== 'ok') d.setDate(d.getDate() - 1);
  while (history[dayKey(d)] === 'ok') {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

function Highlighted({ text, clue, on }: { text: string; clue: string; on: boolean }) {
  const i = text.indexOf(clue);
  if (!on || i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="dc-mark">{clue}</mark>
      {text.slice(i + clue.length)}
    </>
  );
}

export default function DailyCase() {
  const today = useMemo(() => new Date(), []);
  const tk = dayKey(today);
  const idx = dayIndex(today);
  const micro = MICRO[((idx % MICRO.length) + MICRO.length) % MICRO.length];
  const caseNo = idx % 1000;
  const [store, setStore] = useState<Store>({ history: {}, answers: {} });
  useEffect(() => setStore(load()), []);

  const answered = store.answers[tk];
  const done = typeof answered === 'number';
  const ok = done && answered === micro.correct;
  const streak = streakOf(store.history, today);

  const pick = (i: number) => {
    if (done) return;
    const next: Store = {
      history: { ...store.history, [tk]: i === micro.correct ? 'ok' : 'miss' },
      answers: { ...store.answers, [tk]: i },
    };
    save(next);
    setStore(next);
  };

  const days = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - k));
    const key = dayKey(d);
    return { key, wd: WD[d.getDay()], state: store.history[key], isToday: key === tk };
  });

  const resetDemo = () => {
    const next: Store = { history: { ...store.history }, answers: { ...store.answers } };
    delete next.history[tk];
    delete next.answers[tk];
    save(next);
    setStore(next);
  };

  return (
    <section id="daily" className="sec sec--paper dc">
      <div className="wrap dc-grid">
        <div className="dc-intro">
          <span className="eyebrow">Дело дня · күннің ісі</span>
          <h2 className="h2">
            Одна минута чтения <em>каждый день</em>
          </h2>
          <p className="lede">
            Маленькое дело на 3 строчки: прочитай внимательно и ответь. Угадать не выйдет — ответ спрятан в одном
            слове. Один шанс в день, серия растёт, пока не пропускаешь.
          </p>

          <div className="dc-streak card" aria-live="polite">
            <div className="dc-flame-wrap">
              <svg className={`dc-flame ${streak > 0 ? 'is-lit' : ''}`} viewBox="0 0 48 60" aria-hidden="true">
                <defs>
                  <linearGradient id="dcFlame" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" stopColor="#a8661c" />
                    <stop offset=".55" stopColor="#f2b45a" />
                    <stop offset="1" stopColor="#ffe3a8" />
                  </linearGradient>
                </defs>
                <path
                  className="dc-flame-outer"
                  d="M24 2c3 10 14 16 14 32 0 12-6 22-14 22S10 46 10 34c0-7 3-11 6-15 1 5 3 8 6 9-2-9 0-18 2-26z"
                  fill="url(#dcFlame)"
                />
                <path className="dc-flame-inner" d="M24 30c2 5 7 8 7 15 0 6-3 9-7 9s-7-3-7-9c0-4 2-6 4-8 0 3 1 4 3 5-1-4-1-8 0-12z" fill="#fff4d6" />
              </svg>
              <span className="dc-streak-n mono">{streak}</span>
            </div>
            <div>
              <div className="dc-streak-label">
                {streak === 0 ? 'Серия начнётся сегодня' : `${streak} ${plural(streak, 'день', 'дня', 'дней')} подряд`}
              </div>
              <ol className="dc-days" aria-label="Последние 7 дней">
                {days.map((d) => (
                  <li key={d.key} className={`dc-day ${d.state ? `is-${d.state}` : ''} ${d.isToday ? 'is-today' : ''}`}>
                    <span className="dc-dot" aria-hidden="true" />
                    <span className="dc-wd">{d.wd}</span>
                    <span className="sr-only-dc">{d.state === 'ok' ? 'решено' : d.state === 'miss' ? 'ошибка' : 'нет'}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <p className="dc-note">Хранится только на этом устройстве, работает без интернета.</p>
        </div>

        <article className={`dc-card ${done ? (ok ? 'is-ok' : 'is-miss') : ''}`} aria-labelledby="dc-title">
          <div className="dc-pin" aria-hidden="true" />
          <header className="dc-card-head">
            <span className="mono">Дело дня № {caseNo}</span>
            <span className="mono">{today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}</span>
          </header>
          <h3 className="h3" id="dc-title">
            {micro.title}
          </h3>
          <p className="dc-source mono">Источник: {micro.source}</p>
          <div className="dc-doc">
            {micro.lines.map((l) => (
              <p key={l}>
                <Highlighted text={l} clue={micro.clue} on={done} />
              </p>
            ))}
          </div>
          <p className="dc-q">{micro.q}</p>
          <div className="dc-opts" role="group" aria-label="Варианты ответа">
            {micro.options.map((o, i) => {
              const state = !done ? '' : i === micro.correct ? 'is-right' : i === answered ? 'is-wrong' : 'is-dim';
              return (
                <button key={o} type="button" className={`dc-opt ${state}`} onClick={() => pick(i)} disabled={done} aria-pressed={answered === i}>
                  <span className="dc-opt-l mono">{'АБВ'[i]}</span>
                  <span>{o}</span>
                </button>
              );
            })}
          </div>

          {done && (
            <div className="dc-result" role="status">
              <div className={`dc-stamp ${ok ? 'ok' : 'miss'}`} aria-hidden="true">
                {ok ? 'ВЕРНО' : 'НЕ ТАК'}
              </div>
              <p>
                <b>{ok ? 'Раскрыто! ' : 'Улика была в тексте. '}</b>
                {micro.why}
              </p>
              <p className="dc-next">Следующее дело — завтра. {ok ? 'Серия +1.' : 'Серия начнётся заново.'}</p>
              <button type="button" className="dc-reset" onClick={resetDemo}>
                Сбросить ответ (для демо)
              </button>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
