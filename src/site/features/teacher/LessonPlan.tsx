import { useEffect, useMemo, useState } from 'react';
import { SEASON_CASES } from '../../../game/data/cases';
import type { CaseData } from '../../../game/types/game';
import { copyText, toast } from '../../lib/hooks';

/** Feature 14 — ҚМЖ / КСП lesson plan generated on-device from case data (no AI, no internet). */

const SUBJECTS = ['Русский язык и литература', 'Қазақ тілі мен әдебиеті', 'Классный час / факультатив по чтению'];

interface Step {
  phase: string;
  min: number;
  title: string;
  teacher: string;
  students: string;
  assess: string;
}

function buildPlan(c: CaseData, grade: number, duration: number, subject: string) {
  const docs = c.documents;
  const startDocs = docs.filter((d) => d.unlockStage === 'inspection').map((d) => `«${d.title}»`);
  const compDocs = c.comparisonChallenge.requiredDocIds
    .map((id) => docs.find((d) => d.id === id)?.title)
    .filter(Boolean)
    .map((t) => `«${t}»`);
  const culprit = c.suspects.find((s) => s.id === c.accusation.culpritId);
  // base minutes for 45; scale to duration
  const base = [5, 9, 7, 8, 9, 7];
  const k = duration / 45;
  const mins = base.map((m) => Math.max(3, Math.round(m * k)));
  const diff = duration - mins.reduce((a, b) => a + b, 0);
  mins[4] += diff;

  const steps: Step[] = [
    {
      phase: 'Начало урока',
      min: mins[0],
      title: 'Завязка дела',
      teacher: `Зачитывает завязку: «${c.introNarration}» Задаёт вопрос-зацепку: «Как узнать правду, если все говорят разное?»`,
      students: 'Высказывают первые версии устно. Учитель фиксирует их на доске — к концу урока проверим, какие подтвердились.',
      assess: 'Приём «Светофор»: насколько уверены в своей первой версии.',
    },
    {
      phase: 'Середина урока',
      min: mins[1],
      title: 'Чтение документов с маркером',
      teacher: `Открывает в игре стартовые документы: ${startDocs.join(', ')}. Просит выделять жёлтым — факты, красным — то, что вызывает сомнение.`,
      students: 'Индивидуально читают, выделяют строки. Работает офлайн на телефоне или по распечаткам.',
      assess: 'Взаимопроверка в парах: совпали ли выделенные факты.',
    },
    {
      phase: 'Середина урока',
      min: mins[2],
      title: 'Задание 1 · «Глаз» — найти точный факт',
      teacher: `Ставит вопрос: «${c.factChallenge.prompt}»`,
      students: 'Находят строку-доказательство в документе и называют её. Ответ без ссылки на строку не засчитывается.',
      assess: 'Дескриптор 1: находит в тексте информацию, заданную в явном виде.',
    },
    {
      phase: 'Середина урока',
      min: mins[3],
      title: 'Задание 2 · «Ум» — сопоставить источники',
      teacher: `Парная работа. Вопрос: «${c.comparisonChallenge.prompt}» Источники: ${compDocs.join(', ')}.`,
      students: 'Составляют таблицу «время — кто — где» по нескольким источникам, ищут несостыковку.',
      assess: 'Дескриптор 2: сопоставляет информацию из 2–3 источников.',
    },
    {
      phase: 'Середина урока',
      min: mins[4],
      title: 'Задание 3 · «Чутьё» — доказать версию',
      teacher: 'Просит назвать подозреваемого, выбрать минимум 2 документа и объяснить противоречие одним абзацем.',
      students: 'Пишут короткое обоснование: «Я считаю…, потому что в документе … сказано…, а в … — …».',
      assess: 'Дескриптор 3: обосновывает вывод двумя доказательствами из текста.',
    },
    {
      phase: 'Конец урока',
      min: mins[5],
      title: 'Рефлексия и версия класса',
      teacher: `Возвращается к версиям из начала урока. Обсуждает вопрос: «${c.resolution.classTheoryPrompt}»`,
      students: 'Рефлексия «Плюс — Минус — Интересно». Класс записывает общую версию — она вернётся в следующем деле.',
      assess: 'Самооценка по трём дескрипторам (Глаз / Ум / Чутьё).',
    },
  ];

  return {
    subject,
    topic: `Читаем как следователь: «${c.title}»`,
    grade,
    duration,
    focus: c.readingFocus,
    goals: {
      all: 'найти в документе факты, заданные в явном виде (время, суммы, имена), и указать строку-источник;',
      most: 'сопоставить информацию из нескольких документов и обнаружить противоречие;',
      some: 'аргументировать версию минимум двумя доказательствами и объяснить, почему другие версии не подходят.',
    },
    diff: {
      support: `Подсказки Марал апай по уровням (в игре — кнопка «Подсказка»): «${c.factChallenge.hints[0]}»`,
      core: 'Работа в парах с таблицей сопоставления «время — кто — где».',
      stretch: 'Без подсказок; дописать, какой документ мог бы опровергнуть их версию.',
    },
    steps,
    key: {
      culprit: culprit ? `${culprit.name} (${culprit.role})` : '—',
      clues: c.resolution.keyCluesSummary,
    },
  };
}

type Plan = ReturnType<typeof buildPlan>;

function planToText(p: Plan): string {
  const L: string[] = [];
  L.push(`ҚЫСҚА МЕРЗІМДІ ЖОСПАР / КРАТКОСРОЧНЫЙ ПЛАН (ҚМЖ / КСП)`);
  L.push(`Предмет: ${p.subject}`);
  L.push(`Класс: ${p.grade} · Длительность: ${p.duration} мин`);
  L.push(`Тема: ${p.topic}`);
  L.push(`Цель обучения по учебной программе: [вставьте код и формулировку из учебной программы]`);
  L.push(`Фокус читательской грамотности: ${p.focus}`);
  L.push('');
  L.push('Цели урока:');
  L.push(`• Все учащиеся смогут ${p.goals.all}`);
  L.push(`• Большинство учащихся смогут ${p.goals.most}`);
  L.push(`• Некоторые учащиеся смогут ${p.goals.some}`);
  L.push('');
  L.push('Ход урока:');
  let t = 0;
  for (const s of p.steps) {
    L.push(`${t}–${t + s.min} мин · ${s.phase} · ${s.title}`);
    L.push(`  Учитель: ${s.teacher}`);
    L.push(`  Ученики: ${s.students}`);
    L.push(`  Оценивание: ${s.assess}`);
    t += s.min;
  }
  L.push('');
  L.push('Дифференциация:');
  L.push(`• Поддержка: ${p.diff.support}`);
  L.push(`• Базовый уровень: ${p.diff.core}`);
  L.push(`• Повышенный уровень: ${p.diff.stretch}`);
  L.push('');
  L.push('Ресурсы: игра «Ауыл құпиясы» (работает офлайн), при необходимости — распечатки документов дела.');
  L.push('Межпредметные связи: математика (время, суммы), обществознание (честность, ответственность).');
  L.push('');
  L.push(`Ключ для учителя (не показывать ученикам): ${p.key.culprit}. Ключевые улики: ${p.key.clues.join('; ')}.`);
  return L.join('\n');
}

export default function LessonPlan() {
  const [caseId, setCaseId] = useState(SEASON_CASES[0].id);
  const c = SEASON_CASES.find((x) => x.id === caseId) || SEASON_CASES[0];
  const [grade, setGrade] = useState<number>(c.gradeLevel);
  const [duration, setDuration] = useState(45);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [gen, setGen] = useState(0);
  const [busy, setBusy] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const plan = useMemo(() => buildPlan(c, grade, duration, subject), [c, grade, duration, subject]);

  useEffect(() => {
    setBusy(true);
    const t = setTimeout(() => {
      setBusy(false);
      setGen((g) => g + 1);
    }, 420);
    return () => clearTimeout(t);
  }, [plan]);

  const copy = async () => {
    const ok = await copyText(planToText(plan));
    toast(ok ? 'План скопирован — вставьте в Word или Google Docs' : 'Не удалось скопировать');
  };
  const print = () => {
    const root = document.documentElement;
    root.classList.add('tt-print');
    setShowKey(true);
    setTimeout(() => {
      window.print();
      root.classList.remove('tt-print');
    }, 60);
  };

  let t = 0;
  return (
    <div className="tt-lp">
      <div className="tt-lp-controls">
        <label className="tt-field">
          <span>Дело</span>
          <select
            value={caseId}
            onChange={(e) => {
              const nc = SEASON_CASES.find((x) => x.id === e.target.value) || SEASON_CASES[0];
              setCaseId(nc.id);
              setGrade(nc.gradeLevel);
            }}
          >
            {SEASON_CASES.map((x) => (
              <option key={x.id} value={x.id}>
                №{x.number} · {x.title}
              </option>
            ))}
          </select>
        </label>
        <label className="tt-field">
          <span>Предмет</span>
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <div className="tt-field">
          <span>Класс</span>
          <div className="tt-seg" role="radiogroup" aria-label="Класс">
            {[7, 8, 9].map((g) => (
              <button key={g} type="button" role="radio" aria-checked={grade === g} onClick={() => setGrade(g)}>
                {g}
              </button>
            ))}
          </div>
        </div>
        <div className="tt-field">
          <span>Урок</span>
          <div className="tt-seg" role="radiogroup" aria-label="Длительность">
            {[40, 45].map((d) => (
              <button key={d} type="button" role="radio" aria-checked={duration === d} onClick={() => setDuration(d)}>
                {d} мин
              </button>
            ))}
          </div>
        </div>
        <p className="tt-lp-note">
          План собирается на устройстве из текста дела — без ИИ и без интернета. Код цели из учебной программы учитель
          вписывает сам.
        </p>
        <div className="tt-lp-actions">
          <button type="button" className="btn btn-primary" onClick={copy}>
            Копировать план
          </button>
          <button type="button" className="btn btn-ghost" onClick={print}>
            Печать
          </button>
        </div>
      </div>

      <article className={`tt-plan ${busy ? 'is-busy' : ''}`} key={gen} aria-live="polite" aria-busy={busy}>
        <header className="tt-plan-head">
          <p className="tt-plan-kicker mono" lang="kk">
            Қысқа мерзімді жоспар · Краткосрочный план
          </p>
          <h4 className="tt-plan-title">{plan.topic}</h4>
          <dl className="tt-plan-meta">
            <div>
              <dt>Предмет</dt>
              <dd>{plan.subject}</dd>
            </div>
            <div>
              <dt>Класс</dt>
              <dd>{plan.grade}</dd>
            </div>
            <div>
              <dt>Время</dt>
              <dd>{plan.duration} мин</dd>
            </div>
          </dl>
          <p className="tt-plan-goalcode">
            <b>Цель обучения по программе:</b> <span className="tt-placeholder">вставьте код и формулировку из учебной программы</span>
          </p>
        </header>

        <div className="tt-plan-sec tt-anim" style={{ ['--i' as string]: 0 }}>
          <h5>Цели урока</h5>
          <ul className="tt-goals">
            <li>
              <b>Все</b> смогут {plan.goals.all}
            </li>
            <li>
              <b>Большинство</b> смогут {plan.goals.most}
            </li>
            <li>
              <b>Некоторые</b> смогут {plan.goals.some}
            </li>
          </ul>
        </div>

        <div className="tt-plan-sec">
          <h5 className="tt-anim" style={{ ['--i' as string]: 1 }}>
            Ход урока
          </h5>
          <ol className="tt-steps">
            {plan.steps.map((s, i) => {
              const from = t;
              t += s.min;
              return (
                <li key={s.title} className="tt-step tt-anim" style={{ ['--i' as string]: i + 2 }}>
                  <div className="tt-step-time mono">
                    {from}–{t}
                    <small>мин</small>
                  </div>
                  <div className="tt-step-body">
                    <p className="tt-step-phase mono">{s.phase}</p>
                    <p className="tt-step-title">{s.title}</p>
                    <p>
                      <b>Учитель:</b> {s.teacher}
                    </p>
                    <p>
                      <b>Ученики:</b> {s.students}
                    </p>
                    <p className="tt-step-assess">{s.assess}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="tt-plan-sec tt-anim" style={{ ['--i' as string]: 9 }}>
          <h5>Дифференциация</h5>
          <ul className="tt-goals">
            <li>
              <b>Поддержка:</b> {plan.diff.support}
            </li>
            <li>
              <b>База:</b> {plan.diff.core}
            </li>
            <li>
              <b>Вызов:</b> {plan.diff.stretch}
            </li>
          </ul>
        </div>

        <div className="tt-plan-sec tt-key tt-anim" style={{ ['--i' as string]: 10 }}>
          <button type="button" className="tt-key-btn" aria-expanded={showKey} onClick={() => setShowKey((v) => !v)}>
            {showKey ? 'Скрыть ключ для учителя' : 'Показать ключ для учителя (спойлер)'}
          </button>
          {showKey && (
            <p>
              <b>Виновный:</b> {plan.key.culprit}. <b>Ключевые улики:</b> {plan.key.clues.join('; ')}.
            </p>
          )}
        </div>
      </article>
    </div>
  );
}
