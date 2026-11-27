import { useMemo, useState } from 'react';
import { copyText, toast } from '../lib/hooks';
import './dq.css';

/** Feature 15 — «Вопрос за ужином»: one spoiler-free question for parents, ru + kk. */

const QUESTIONS: { ru: string; kk: string; skill: string }[] = [
  {
    ru: 'Какой документ в сегодняшнем деле оказался самым важным — и почему именно он?',
    kk: 'Бүгінгі істе қай құжат ең маңызды болды және неге дәл сол?',
    skill: 'поиск главного',
  },
  {
    ru: 'Кто-то в деле сказал неправду? По какой строчке ты это заметил?',
    kk: 'Істе біреу шындықты айтпады ма? Оны қай жолдан байқадың?',
    skill: 'поиск противоречий',
  },
  {
    ru: 'Было ли в деле слово, которое ты не знал? Как догадался, что оно значит?',
    kk: 'Істе сен білмейтін сөз болды ма? Оның мағынасын қалай түсіндің?',
    skill: 'словарь и контекст',
  },
  {
    ru: 'Расскажи дело в трёх предложениях — так, чтобы я понял, не читая.',
    kk: 'Істі үш сөйлеммен айтып берші — мен оқымай-ақ түсінетіндей етіп.',
    skill: 'пересказ',
  },
  {
    ru: 'Что сложнее: найти улику или доказать, что она действительно важна?',
    kk: 'Не қиынырақ: дәлелді табу ма, әлде оның шынымен маңызды екенін көрсету ме?',
    skill: 'аргументация',
  },
  {
    ru: 'Если бы ты был свидетелем, что бы ты записал, чтобы тебе точно поверили?',
    kk: 'Егер сен куә болсаң, саған сенуі үшін не жазар едің?',
    skill: 'точность текста',
  },
  {
    ru: 'Где в жизни нам тоже приходится сверять два источника — как в деле?',
    kk: 'Өмірде де екі дереккөзді салыстыру қай жерде керек болады — істегідей?',
    skill: 'перенос в жизнь',
  },
];

const dayIdx = () => {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
};

export default function DinnerQuestion() {
  const start = useMemo(() => dayIdx() % QUESTIONS.length, []);
  const [i, setI] = useState(start);
  const [flip, setFlip] = useState(0);
  const q = QUESTIONS[i];

  const copy = async () => {
    const ok = await copyText(`Вопрос за ужином (Ауыл құпиясы):\n${q.ru}\n\nКешкі ас үстіндегі сұрақ:\n${q.kk}`);
    toast(ok ? 'Вопрос скопирован — отправьте в семейный чат' : 'Не удалось скопировать — выделите текст вручную');
  };
  const next = () => {
    setI((v) => (v + 1) % QUESTIONS.length);
    setFlip((f) => f + 1);
  };

  return (
    <section id="parents" className="sec sec--paper2 dq">
      <div className="wrap dq-grid">
        <div>
          <span className="eyebrow">Родителям · ата-аналарға</span>
          <h2 className="h2">
            Вопрос <em>за ужином</em>
          </h2>
          <p className="lede">
            Родителю не нужно знать сюжет дела. Один вопрос вечером — и ребёнок пересказывает, спорит, объясняет, где
            нашёл улику. Это та же читательская грамотность, только за дастарханом.
          </p>
          <ul className="dq-tips">
            <li>
              <b>Без спойлеров.</b> Вопросы подходят к любому делу.
            </li>
            <li>
              <b>На двух языках.</b> Родитель выбирает удобный.
            </li>
            <li>
              <b>Не проверка.</b> Нет правильного ответа — важно, чтобы ребёнок сослался на текст.
            </li>
          </ul>
        </div>

        <div className="dq-stage">
          <svg className="dq-table" viewBox="0 0 520 200" aria-hidden="true">
            <defs>
              <linearGradient id="dqCloth" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#b8432f" />
                <stop offset="1" stopColor="#8e2f20" />
              </linearGradient>
              <radialGradient id="dqTea" cx="50%" cy="40%" r="60%">
                <stop offset="0" stopColor="#c58a3c" />
                <stop offset="1" stopColor="#7a4a18" />
              </radialGradient>
            </defs>
            <path d="M10 120 Q260 92 510 120 L520 200 H0 Z" fill="url(#dqCloth)" />
            <path d="M30 128 Q260 102 490 128" fill="none" stroke="#f2b45a" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" opacity=".8" />
            <g transform="translate(70 70)">
              <ellipse cx="40" cy="62" rx="62" ry="12" fill="#e9dcc2" />
              <ellipse cx="40" cy="58" rx="52" ry="9" fill="#fbf6ec" />
              {[0, 1, 2, 3, 4].map((k) => (
                <circle key={k} cx={12 + k * 14} cy={50 - (k % 2) * 4} r="9" fill="#d4923a" stroke="#a8661c" />
              ))}
            </g>
            <g transform="translate(300 40)">
              <g className="dq-steam" fill="none" stroke="#fbf6ec" strokeWidth="3" strokeLinecap="round" opacity=".7">
                <path d="M40 30c-8-10 8-16 0-28" />
                <path d="M58 32c-8-10 8-16 0-28" />
              </g>
              <path d="M10 50h80c0 24-16 42-40 42S10 74 10 50z" fill="#fbf6ec" stroke="#1f6f69" strokeWidth="3" />
              <path d="M18 62h64" stroke="#1f6f69" strokeWidth="3" />
              <path d="M28 74c6 4 10 4 16 0s10-4 16 0 10 4 14 0" fill="none" stroke="#d4923a" strokeWidth="2.5" />
              <ellipse cx="50" cy="50" rx="40" ry="7" fill="url(#dqTea)" />
            </g>
            <g transform="translate(430 86)">
              <path d="M0 30 L40 20 L44 36 L4 46Z" fill="#fbf6ec" stroke="#d9c7a3" />
              <path d="M8 34l26-7M9 39l20-5" stroke="#6f7f80" strokeWidth="1.5" />
            </g>
          </svg>

          <article className="dq-card" key={flip} aria-live="polite">
            <div className="dq-card-top">
              <span className="chip">навык: {q.skill}</span>
              <span className="dq-n mono">
                {String(i + 1).padStart(2, '0')}/{String(QUESTIONS.length).padStart(2, '0')}
              </span>
            </div>
            <p className="dq-ru">{q.ru}</p>
            <p className="dq-kk" lang="kk">
              {q.kk}
            </p>
            <div className="dq-actions">
              <button type="button" className="btn btn-primary" onClick={copy}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <rect x="6" y="6" width="11" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M3.5 13V5.5A2 2 0 0 1 5.5 3.5H13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                Копировать
              </button>
              <button type="button" className="btn btn-ghost" onClick={next}>
                Следующий вопрос
                <svg className="arrow" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
