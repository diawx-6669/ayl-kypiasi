import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { prefersReducedMotion } from '../lib/hooks';
import { Portrait, type PortraitId } from './rc-portraits';
import './resident-cards.css';

/** Feature 7 — collectible resident cards with 3D flip and rare gold cards. */

interface Resident {
  id: PortraitId;
  name: string;
  role: string;
  roleKk: string;
  trait: string;
  tip: string;
  where: string;
  gold?: boolean;
}

const RESIDENTS: Resident[] = [
  {
    id: 'maral',
    name: 'Марал апай',
    role: 'Наставница следователей',
    roleKk: 'Тәлімгер',
    trait: 'Никогда не даёт готовый ответ — только вопрос, который ведёт к нужной строке.',
    tip: 'Подсказки — ступенями: где искать → на что смотреть → почти ответ. Учитель видит, сколько ступеней понадобилось.',
    where: 'Во всех делах',
    gold: true,
  },
  {
    id: 'alma',
    name: 'Тётя Алма',
    role: 'Свидетель, остановка у школы',
    roleKk: 'Куәгер',
    trait: 'Помнит время до минуты — всегда смотрит на часы.',
    tip: 'Её «16:15» и «17:35» сверяй с расписанием автобуса №12.',
    where: 'Дело №1',
  },
  {
    id: 'erlan',
    name: 'Ерлан Сапарович',
    role: 'Завхоз школы',
    roleKk: 'Шаруашылық меңгерушісі',
    trait: 'Знает каждый замок и каждый чек в школе.',
    tip: 'Ключ и мотив — ещё не доказательство. Посмотри на дату чека: 13 октября, 15:10.',
    where: 'Дело №1',
  },
  {
    id: 'azamat',
    name: 'Азамат Талгатович',
    role: 'Учитель физкультуры',
    roleKk: 'Дене шынықтыру мұғалімі',
    trait: 'Отвечает за спортзал и выезд команды на турнир.',
    tip: 'Подпись в листе педсовета в 17:08 — алиби, подтверждённое документом.',
    where: 'Дело №1',
  },
  {
    id: 'daniyar',
    name: 'Данияр Маратов',
    role: 'Капитан команды, 9 «А»',
    roleKk: '9 «А» сынып оқушысы',
    trait: 'Горячий, очень переживает за свою команду.',
    tip: 'Сравни «в 17:30 я был в райцентре» с вечерним рейсом 17:40 и 35 минутами в пути.',
    where: 'Дело №1',
  },
  {
    id: 'gulnara',
    name: 'Гульнара апай',
    role: 'Работник столовой',
    roleKk: 'Асхана қызметкері',
    trait: 'Всегда первой замечает, кто куда идёт.',
    tip: 'Около 17:00 видела синюю куртку у кабинета №102. Где ещё в деле есть синяя куртка?',
    where: 'Дело №1',
  },
  {
    id: 'saule',
    name: 'Сәуле',
    role: 'Дежурная на вахте',
    roleKk: 'Кезекші',
    trait: 'Записывает каждого, кто прошёл через ворота.',
    tip: 'Журнал вахты — таблица. Читай её строго по времени: 16:05, 16:12, 17:08, 17:25.',
    where: 'Дело №1',
  },
  {
    id: 'nurlan',
    name: 'Нұрлан',
    role: 'Водитель автобуса №12',
    roleKk: 'Автобус жүргізушісі',
    trait: 'Ни разу не уехал раньше расписания.',
    tip: 'Столбец «В пути» так же важен, как «Отправление»: выехал в 17:40 — в райцентре в 18:15.',
    where: 'Дела №1 и №2',
  },
  {
    id: 'aigerim',
    name: 'Айгерім',
    role: 'Библиотекарь',
    roleKk: 'Кітапханашы',
    trait: 'Знает шифр каждой книги в каталоге.',
    tip: 'В деле о пропавших книгах шифр каталога читай по символу — одна цифра меняет полку.',
    where: 'Дело №5',
  },
  {
    id: 'beket',
    name: 'Бекет ата',
    role: 'Аксакал, помнит старый мост',
    roleKk: 'Ақсақал',
    trait: 'Помнит, каким был аул сорок лет назад.',
    tip: 'Откуда на школьных бумагах старый штамп «Б-04»? Похоже, ата знает больше, чем говорит…',
    where: 'Тайна сезона',
    gold: true,
  },
];

const KEY = 'auyl_rc_seen';
function loadSeen(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function ResidentCards() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [seen, setSeen] = useState<string[]>([]);
  const [burst, setBurst] = useState<string | null>(null);
  const fine = useRef(false);

  useEffect(() => {
    setSeen(loadSeen());
    fine.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion();
  }, []);

  function toggle(r: Resident) {
    setFlipped((f) => ({ ...f, [r.id]: !f[r.id] }));
    if (!seen.includes(r.id)) {
      const next = [...seen, r.id];
      setSeen(next);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* private mode — fine */
      }
      if (r.gold) {
        setBurst(r.id);
        setTimeout(() => setBurst(null), 1200);
      }
    }
  }

  function onMove(e: PointerEvent<HTMLButtonElement>) {
    if (!fine.current) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    el.style.setProperty('--rx', `${((0.5 - y) * 14).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((x - 0.5) * 18).toFixed(2)}deg`);
  }
  function onLeave(e: PointerEvent<HTMLButtonElement>) {
    const el = e.currentTarget;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  const goldFound = RESIDENTS.filter((r) => r.gold && seen.includes(r.id)).length;

  return (
    <section id="residents" className="sec sec--paper2 rc">
      <div className="wrap">
        <div className="rc-top">
          <div className="sec-head">
            <span className="eyebrow">Жители аула</span>
            <h2 className="h2">
              Собери аул <em>по карточкам</em>
            </h2>
            <p className="lede">
              Каждый житель — подсказка к чтению. Переверни карточку: на обороте — характер и то, что в его словах стоит
              перечитать. Две карточки — редкие, золотые.
            </p>
          </div>
          <div className="rc-counter" aria-live="polite">
            <div className="rc-counter-n mono">
              {seen.length}
              <span>/{RESIDENTS.length}</span>
            </div>
            <div className="rc-counter-l">
              открыто
              <br />
              <span className="rc-gold-l">★ золотых: {goldFound}/2</span>
            </div>
            <div className="rc-bar" aria-hidden="true">
              <i style={{ width: `${(seen.length / RESIDENTS.length) * 100}%` }} />
            </div>
          </div>
        </div>

        <ul className="rc-grid" role="list">
          {RESIDENTS.map((r, i) => {
            const isF = !!flipped[r.id];
            return (
              <li key={r.id} className="rc-cell" style={{ '--i': i } as CSSProperties}>
                <button
                  type="button"
                  className={`rc-card ${r.gold ? 'rc-card--gold' : ''} ${isF ? 'is-flipped' : ''} ${seen.includes(r.id) ? 'is-seen' : ''}`}
                  aria-pressed={isF}
                  aria-label={`${r.name}, ${r.role}${r.gold ? ', золотая карточка' : ''}. ${isF ? 'Показан оборот' : 'Перевернуть'}`}
                  onClick={() => toggle(r)}
                  onPointerMove={onMove}
                  onPointerLeave={onLeave}
                >
                  <span className="rc-inner">
                    <span className="rc-face rc-front">
                      <span className="rc-no mono">№{String(i + 1).padStart(2, '0')}</span>
                      {r.gold && <span className="rc-rare">★ редкая</span>}
                      <span className="rc-art">
                        <Portrait id={r.id} size={180} />
                      </span>
                      <span className="rc-name">{r.name}</span>
                      <span className="rc-role">{r.role}</span>
                      <span className="rc-kk kk">{r.roleKk}</span>
                      {r.gold && <span className="rc-holo" aria-hidden="true" />}
                    </span>
                    <span className="rc-face rc-back" aria-hidden={!isF}>
                      <span className="rc-back-name">{r.name}</span>
                      <span className="rc-back-k">Характер</span>
                      <span className="rc-back-t">{r.trait}</span>
                      <span className="rc-back-k rc-back-k--read">Что читать внимательно</span>
                      <span className="rc-back-tip">{r.tip}</span>
                      <span className="rc-where mono">{r.where}</span>
                      {r.gold && <span className="rc-holo" aria-hidden="true" />}
                    </span>
                  </span>
                  {burst === r.id && (
                    <span className="rc-burst" aria-hidden="true">
                      {Array.from({ length: 14 }).map((_, k) => (
                        <i key={k} style={{ '--a': `${(k / 14) * 360}deg`, '--d': `${60 + (k % 3) * 22}px` } as CSSProperties} />
                      ))}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="rc-hint">Нажмите на карточку или Enter, чтобы перевернуть. Коллекция сохраняется на этом устройстве.</p>
      </div>
    </section>
  );
}
