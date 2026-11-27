import { useEffect, useRef, useState } from 'react';
import { getNetMode, isEffectivelyOffline, onNetChange, simFetch, type NetMode } from '../../shared/net';
import { prefersReducedMotion } from '../lib/hooks';
import { Portrait } from './rc-portraits';
import './witness.css';

/**
 * Feature 6 — «Допрос ИИ-свидетеля» (Дело №1, тётя Алма).
 * Online: /api/witness → Claude keeps the witness in character.
 * Offline / 2G timeout / no key: prepared answers taken from the case text.
 */

type Mode = 'offline' | 'claude';
interface Msg {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  mode?: Mode;
  clue?: string;
}

interface Rule {
  re: RegExp;
  answer: string;
  clue?: string;
}

// Offline knowledge — only facts present in the documents of Case 1.
const RULES: Rule[] = [
  {
    re: /виноват|виновн|украл|преступник|кто\s+(взял|это\s+сделал)/i,
    answer:
      'Ой, балам, я не судья. Я рассказала, что видела и во сколько. А ты сверь мои слова с расписанием и с тем, что ребята пишут в объяснительных.',
  },
  {
    re: /ерлан|завхоз|16[:.]?15|четыр/i,
    answer:
      'Ерлан Сапарович? В 16:15 он точно сел в автобус №12 и уехал в райцентр. Я его хорошо знаю — он мне в прошлом году калитку чинил.',
    clue: '16:15 — завхоз Ерлан уехал на автобусе №12',
  },
  {
    re: /куртк|мел|старшекласс|школьник|мальчик|парен|данияр|17[:.]?35|прибежал/i,
    answer:
      'В 17:35 на остановку прибежал старшеклассник в синей спортивной куртке. На рукаве — красный мел, будто от плаката. Торопился, всё на часы смотрел.',
    clue: '17:35 — старшеклассник с красным мелом ещё в ауле',
  },
  {
    re: /автобус|расписан|17[:.]?40|рейс|райцентр|ехать|дорог/i,
    answer:
      'После того, что в 16:15, следующий автобус был только в 17:40 — я его и ждала, к дочери в райцентр. Едет он минут 35, не меньше.',
    clue: '17:40 — следующий автобус, в пути 35 минут',
  },
  {
    re: /лиц|имя|узнал|разглядел|кто\s+это/i,
    answer:
      'Имени не скажу — лица толком не разглядела. Синяя спортивная куртка, красный мел на рукаве. Из старших, класс девятый, наверное.',
  },
  {
    re: /азамат|физрук|учител|педсовет/i,
    answer:
      'Учителей я не видела — они же на педсовете были, в актовом зале. С остановки окон зала не видно.',
  },
  {
    re: /гульнар|столов|повар/i,
    answer: 'Гульнара мимо остановки не проходила, она в столовой до вечера. Ты её саму спроси, балам.',
  },
  {
    re: /деньг|конверт|102|кабинет|48/i,
    answer:
      'Про конверт я узнала уже потом, от людей. В кабинет №102 я не заходила — я же на остановке сидела.',
  },
  {
    re: /сколько\s+врем|во\s+сколько|когда|время/i,
    answer:
      'По часам скажу точно: в 16:15 уехал Ерлан, в 17:35 прибежал школьник с мелом, а мой автобус пришёл к 17:40.',
    clue: '16:15 · 17:35 · 17:40 — три точки времени',
  },
  {
    re: /здравств|сәлем|салем|привет|добрый/i,
    answer: 'Сәлем, балам! Спрашивай, что видела — расскажу. Только по порядку: я на остановке сидела, не в школе.',
  },
];

const FALLBACK =
  'Не пойму, айналайын. Спроси меня про время, про автобус или про того, кого я видела на остановке.';

const SUGGESTED = [
  'Кого вы видели в 16:15?',
  'Когда шёл следующий автобус?',
  'Кто прибежал на остановку?',
  'Вы разглядели его лицо?',
  'Кто, по-вашему, виноват?',
];

function offlineAnswer(q: string): { text: string; clue?: string } {
  const r = RULES.find((x) => x.re.test(q));
  return r ? { text: r.answer, clue: r.clue } : { text: FALLBACK };
}

// After the first "not available" answer we stop calling the server for this page view.
let serverUnavailable = false;

async function askClaude(question: string, history: Msg[]): Promise<string | null> {
  if (isEffectivelyOffline() || serverUnavailable) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await Promise.race([
      simFetch('/api/witness', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          question,
          history: history.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
        signal: ctrl.signal,
      }),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000)),
    ]);
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) {
      serverUnavailable = true;
      return null;
    }
    const data = (await res.json()) as { answer?: string | null; reason?: string };
    if (!data.answer) {
      if (data.reason === 'no_key') serverUnavailable = true;
      return null;
    }
    return data.answer.trim();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default function WitnessInterrogation() {
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      id: 0,
      role: 'assistant',
      text: 'Сәлем, балам. Я тётя Алма, вчера весь вечер сидела на остановке у школы. Спрашивай — что видела, расскажу.',
      mode: 'offline',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [net, setNet] = useState<NetMode>(getNetMode());
  const [clues, setClues] = useState<string[]>([]);
  const [asked, setAsked] = useState<string[]>([]);
  const [aiDown, setAiDown] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  useEffect(() => onNetChange(setNet), []);
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [msgs, busy]);

  const offline = net === 'offline' || isEffectivelyOffline();

  async function ask(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    setInput('');
    setAsked((a) => (a.includes(question) ? a : [...a, question]));
    const userMsg: Msg = { id: idRef.current++, role: 'user', text: question };
    const history = [...msgs, userMsg];
    setMsgs(history);
    setBusy(true);

    const started = performance.now();
    const online = await askClaude(question, msgs);
    const local = offlineAnswer(question);
    // keep a short, natural "thinking" pause for offline answers
    const minWait = prefersReducedMotion() ? 0 : 650;
    const waited = performance.now() - started;
    if (waited < minWait) await new Promise((r) => setTimeout(r, minWait - waited));

    const reply: Msg = online
      ? { id: idRef.current++, role: 'assistant', text: online, mode: 'claude', clue: local.clue }
      : { id: idRef.current++, role: 'assistant', text: local.text, mode: 'offline', clue: local.clue };
    setMsgs((m) => [...m, reply]);
    setAiDown(!online && !isEffectivelyOffline());
    if (reply.clue) setClues((c) => (c.includes(reply.clue!) ? c : [...c, reply.clue!]));
    setBusy(false);
  }

  return (
    <section id="witness" className="sec sec--night wi">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Допрос свидетеля</span>
          <h2 className="h2">
            Спроси тётю Алму. <em>Сам</em> реши, кому верить
          </h2>
          <p className="lede">
            Свидетель говорит только то, что видела. Виновного она не назовёт — время и детали придётся сверить с
            документами. С интернетом отвечает Claude в роли свидетеля, без интернета — заготовленные ответы из текста
            дела.
          </p>
        </div>

        <div className="wi-grid">
          <aside className="wi-profile">
            <div className="wi-portrait">
              <Portrait id="alma" size={132} title="Портрет тёти Алмы" />
              <span className="wi-live" aria-hidden="true" />
            </div>
            <div className="wi-who">
              <div className="wi-name">Тётя Алма</div>
              <div className="wi-role">Свидетель · остановка у школы</div>
              <div className="wi-kk kk">Алма апай, куәгер</div>
            </div>
            <div className={`wi-modebox ${offline ? 'is-off' : ''}`} role="status">
              <span className="wi-modedot" />
              {offline ? (
                <span>
                  <b>Офлайн:</b> ответы из текста дела — работает без интернета
                </span>
              ) : aiDown ? (
                <span>
                  <b>Сервер ИИ сейчас недоступен</b> — свидетель отвечает из текста дела, игра от этого не зависит
                </span>
              ) : net === '2g' ? (
                <span>
                  <b>2G:</b> пробуем Claude, через 8 с — ответ из дела
                </span>
              ) : (
                <span>
                  <b>Онлайн:</b> отвечает Claude в роли свидетеля; если сервер недоступен — ответ из дела
                </span>
              )}
            </div>
            <div className="wi-notebook">
              <div className="wi-nb-head">
                Блокнот следователя <span className="mono">{clues.length}/3</span>
              </div>
              {clues.length === 0 ? (
                <p className="wi-nb-empty">Спрашивай про время — важные факты попадут сюда.</p>
              ) : (
                <ul>
                  {clues.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}
              {clues.length >= 2 && (
                <p className="wi-nb-tip">
                  Подсказка Марал апай: сравни эти минуты с объяснительной Данияра — «в 17:30 я был в райцентре».
                </p>
              )}
            </div>
          </aside>

          <div className="wi-chat">
            <div className="wi-log" ref={logRef} aria-live="polite" aria-label="Диалог со свидетелем">
              {msgs.map((m) => (
                <div key={m.id} className={`wi-msg wi-msg--${m.role}`}>
                  {m.role === 'assistant' && (
                    <span className="wi-ava" aria-hidden="true">
                      <Portrait id="alma" size={34} />
                    </span>
                  )}
                  <div className="wi-bubble">
                    <p>{m.text}</p>
                    {m.role === 'assistant' && m.id !== 0 && (
                      <span className={`wi-badge wi-badge--${m.mode}`}>
                        {m.mode === 'claude' ? 'Claude онлайн' : 'офлайн-ответ из дела'}
                      </span>
                    )}
                    {m.clue && <span className="wi-clue">+ в блокнот</span>}
                  </div>
                </div>
              ))}
              {busy && (
                <div className="wi-msg wi-msg--assistant">
                  <span className="wi-ava" aria-hidden="true">
                    <Portrait id="alma" size={34} />
                  </span>
                  <div className="wi-bubble wi-typing" aria-label="Свидетель думает">
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
              )}
            </div>

            <div className="wi-chips" aria-label="Вопросы-подсказки">
              {SUGGESTED.map((q) => (
                <button
                  key={q}
                  type="button"
                  className={`wi-chip ${asked.includes(q) ? 'is-used' : ''}`}
                  onClick={() => ask(q)}
                  disabled={busy}
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              className="wi-form"
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
            >
              <label htmlFor="wi-input" className="wi-sr">
                Ваш вопрос свидетелю
              </label>
              <input
                id="wi-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Спроси о времени, автобусе, куртке…"
                maxLength={200}
                autoComplete="off"
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !input.trim()}>
                Спросить
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
