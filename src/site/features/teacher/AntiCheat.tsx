import { useState } from 'react';

/** Feature 12 — neighbouring desks get different versions of the same case (same logic, different evidence). */

interface V {
  sum: string;
  room: number;
  dep: string;
  dur: number;
  suspect: string;
  claim: string;
  witness: string;
  wtime: string;
  chalk: string;
}

const A: V = { sum: '48 000', room: 102, dep: '17:40', dur: 35, suspect: 'Данияр', claim: '17:30', witness: 'тётя Алма', wtime: '17:35', chalk: 'красным' };

const POOL = {
  sum: ['36 000', '52 000', '45 500', '61 000', '39 500'],
  room: [104, 108, 111, 115, 203],
  suspect: ['Нурлан', 'Арман', 'Бекзат', 'Тимур', 'Ерасыл'],
  witness: ['дядя Серик', 'тётя Сауле', 'Гульмира апай', 'дедушка Касым', 'тётя Динара'],
  chalk: ['синим', 'жёлтым', 'зелёным', 'белым'],
};
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

function makeVariantOnce(): V {
  const dep = 17 * 60 + 20 + Math.floor(Math.random() * 7) * 5; // 17:20 … 17:50
  const claim = dep - (10 + Math.floor(Math.random() * 3) * 5); // claims to be there before the bus even left
  const wtime = claim + Math.max(5, Math.floor((dep - claim) / 2 / 5) * 5);
  return {
    sum: pick(POOL.sum),
    room: pick(POOL.room),
    dep: fmt(dep),
    dur: pick([30, 40, 45]),
    suspect: pick(POOL.suspect),
    claim: fmt(claim),
    witness: pick(POOL.witness),
    wtime: fmt(Math.min(wtime, dep - 5)),
    chalk: pick(POOL.chalk),
  };
}

function makeVariant(): V {
  for (let i = 0; i < 50; i++) {
    const v = makeVariantOnce();
    if ((Object.keys(A) as (keyof V)[]).every((k) => String(v[k]) !== String(A[k]))) return v;
  }
  return makeVariantOnce();
}

type Seg = string | [string, keyof V];
function lines(v: V): Seg[][] {
  return [
    ['Из кабинета №', [String(v.room), 'room'], ' пропал конверт с ', [v.sum, 'sum'], ' ₸.'],
    ['Вечерний автобус уходит из аула в ', [v.dep, 'dep'], ', в пути ', [String(v.dur), 'dur'], ' мин.'],
    [[v.suspect, 'suspect'], ': «В ', [v.claim, 'claim'], ' я уже был в райцентре».'],
    [[v.witness, 'witness'], ': «В ', [v.wtime, 'wtime'], ' видел(а) его на остановке с ', [v.chalk, 'chalk'], ' мелом на рукаве».'],
  ];
}

function Desk({ title, v, other, flagged }: { title: string; v: V; other: V; flagged?: boolean }) {
  return (
    <div className={`tt-ac-desk ${flagged ? 'is-flagged' : ''}`}>
      <div className="tt-ac-desk-head">
        <span className="mono">{title}</span>
        <span className="tt-ac-seat" aria-hidden="true" />
      </div>
      <div className="tt-ac-doc">
        {lines(v).map((ln, i) => (
          <p key={i}>
            {ln.map((s, j) =>
              typeof s === 'string' ? (
                <span key={j}>{s}</span>
              ) : (
                <mark key={j} className={String(v[s[1]]) !== String(other[s[1]]) ? 'is-diff' : ''}>
                  {s[0]}
                </mark>
              )
            )}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function AntiCheat() {
  const [b, setB] = useState<V>(() => ({ sum: '52 000', room: 108, dep: '17:50', dur: 40, suspect: 'Нурлан', claim: '17:35', witness: 'дядя Серик', wtime: '17:45', chalk: 'синим' }));
  const [shot, setShot] = useState(0);
  const copied = `Автобус в ${A.dep} — значит, в ${A.claim} он не мог быть в райцентре. Свидетель: ${A.witness}, ${A.wtime}.`;

  return (
    <div className="tt-ac">
      <div className="tt-ac-desks">
        <Desk title="Парта 3 · вариант А" v={A} other={b} />
        <div className="tt-ac-mid" aria-hidden="true">
          <svg viewBox="0 0 60 60" key={shot} className="tt-ac-arrow">
            <path d="M6 30h40m-10-10 10 10-10 10" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <Desk title="Парта 3 · вариант Б" v={b} other={A} flagged />
      </div>

      <div className="tt-ac-check card" key={`c${shot}`}>
        <p className="tt-ac-label mono">Если ученик Б спишет ответ соседа:</p>
        <p className="tt-ac-copied">«{copied}»</p>
        <div className="tt-ac-verdict">
          <span className="tt-ac-stamp">НЕ СХОДИТСЯ</span>
          <p>
            На его парте автобус уходит в <b>{b.dep}</b>, алиби — <b>{b.claim}</b>, свидетель — <b>{b.witness}</b>. Ни одна
            улика соседа не совпадает с его документами, а игра принимает ответ только со ссылкой на строку своего текста.
          </p>
        </div>
      </div>

      <div className="tt-ac-foot">
        <p>
          <b>Логика одна — улики разные.</b> Сравнить рассуждения с соседом можно и полезно; переписать ответ — бессмысленно.
          Учитель видит, что весь класс решал одно и то же дело.
        </p>
        <div className="tt-ac-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setB(makeVariant());
              setShot((s) => s + 1);
            }}
          >
            Новый вариант для парты Б
          </button>
          <span className="chip chip--next">в игре — следующий шаг</span>
        </div>
      </div>
    </div>
  );
}
