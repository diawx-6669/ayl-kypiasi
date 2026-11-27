import { useRef, useState, type KeyboardEvent } from 'react';
import LessonPlan from './teacher/LessonPlan';
import MultiGrade from './teacher/MultiGrade';
import AntiCheat from './teacher/AntiCheat';
import League from './teacher/League';
import './tt.css';

/** «Учителю» — tabs: ҚМЖ/КСП generator (14), multi-grade room (13), anti-cheating (12), league (16). */

const TABS = [
  { id: 'plan', label: 'План урока ҚМЖ', short: 'ҚМЖ / КСП', C: LessonPlan, lede: 'Дело превращается в готовый краткосрочный план: цели «все / большинство / некоторые», ход урока по минутам, дескрипторы и дифференциация.' },
  { id: 'multi', label: 'Малокомплектный класс', short: '7 + 8 + 9', C: MultiGrade, lede: 'Три класса в одном кабинете решают одно дело на трёх уровнях. Учитель переходит от группы к группе, остальные работают сами.' },
  { id: 'cheat', label: 'Анти-списывание', short: 'Разные версии', C: AntiCheat, lede: 'Соседи по парте получают одно дело с разными временами, суммами и именами. Логика та же — улики разные.' },
  { id: 'league', label: 'Лига аулов', short: 'Рейтинг', C: League, lede: 'Классы соревнуются в точности доказательств — без фамилий и без гонки за скоростью.' },
] as const;

export default function TeacherTools() {
  const [tab, setTab] = useState(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = (tab + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
    setTab(n);
    btns.current[n]?.focus();
  };
  const T = TABS[tab];
  const C = T.C;

  return (
    <section id="teacher" className="sec sec--paper tt">
      <div className="wrap">
        <div className="tt-head">
          <div className="sec-head">
            <span className="eyebrow">Учителю · мұғалімге</span>
            <h2 className="h2">
              Инструменты, которые <em>экономят вечер</em> учителя
            </h2>
            <p className="lede">
              Сельский учитель часто ведёт несколько классов и предметов сразу. Поэтому всё здесь работает из одного дела и
              без интернета.
            </p>
          </div>
        </div>

        <div className="tt-tabs" role="tablist" aria-label="Инструменты учителя" onKeyDown={onKey}>
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                btns.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tt-tab-${t.id}`}
              aria-controls={`tt-panel-${t.id}`}
              aria-selected={tab === i}
              tabIndex={tab === i ? 0 : -1}
              className={`tt-tab ${tab === i ? 'is-on' : ''}`}
              onClick={() => setTab(i)}
            >
              <span className="tt-tab-n mono">0{i + 1}</span>
              <span className="tt-tab-l">{t.label}</span>
              <span className="tt-tab-s">{t.short}</span>
            </button>
          ))}
        </div>

        <div className="tt-panel" role="tabpanel" id={`tt-panel-${T.id}`} aria-labelledby={`tt-tab-${T.id}`} key={T.id}>
          <p className="tt-panel-lede">{T.lede}</p>
          <C />
        </div>
      </div>
    </section>
  );
}
