import { useMemo, useState, type ReactElement } from 'react';
import { SiteBar, NetBanner } from '../shared/SiteBar';
import { useCountUp } from '../site/lib/hooks';
import { IDEAS, SECTIONS, STATUS_LABEL, type Section, type Status } from './ideas';
import './roadmap.css';

type SecFilter = Section | 'all';
type StFilter = Status | 'all' | 'new';

const SEC_ICON: Record<Section, ReactElement> = {
  student: <path d="M4 9l8-4 8 4-8 4zM7 11v4c0 1.5 2.5 3 5 3s5-1.5 5-3v-4" />,
  teacher: <path d="M4 5h16v10H4zM9 19l3-4 3 4M8 9h5M8 12h8" />,
  parents: <path d="M8 8a2.5 2.5 0 1 0 0-.1M16 9a2 2 0 1 0 0-.1M3 19c0-3 2.2-5 5-5s5 2 5 5M13 19c.3-2.4 1.6-4 3.5-4S20 16.6 20 19" />,
  school: <path d="M3 20h18M5 20V10l7-5 7 5v10M10 20v-5h4v5M12 8.5v.1" />,
  ai: <path d="M12 3v3M12 18v3M3 12h3M18 12h3M7 7h10v10H7zM10 10h4v4h-4z" />,
  offline: <path d="M4 18h2v-3H4zM9 18h2v-6H9zM14 18h2V9h-2zM3 3l18 18" />,
};

function SecIcon({ s }: { s: Section }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {SEC_ICON[s]}
    </svg>
  );
}

function HeroRoad() {
  return (
    <svg className="rm-road" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="rmRoad" x1="0" x2="1">
          <stop offset="0" stopColor="#f2b45a" />
          <stop offset=".45" stopColor="#f2b45a" />
          <stop offset=".46" stopColor="#d4923a" stopOpacity=".7" />
          <stop offset="1" stopColor="#78bec8" stopOpacity=".35" />
        </linearGradient>
      </defs>
      <path className="rm-hills" d="M0 250 C 140 200 260 230 380 205 S 640 170 780 200 1040 170 1200 195 V300 H0Z" />
      <path className="rm-road-path" pathLength={1} d="M-20 270 C 160 270 200 200 340 200 S 520 250 640 220 820 140 960 150 1120 110 1240 90" stroke="url(#rmRoad)" />
      {[
        [340, 200, 'live'],
        [640, 220, 'next'],
        [960, 150, 'future'],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className={`rm-lamp rm-lamp--${s}`} style={{ ['--i' as string]: i }}>
            <circle cy="-38" r="26" className="rm-lamp-glow" />
            <path d="M0 0v-34" className="rm-lamp-post" />
            <circle cy="-38" r="6" className="rm-lamp-bulb" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export default function Roadmap() {
  const [sec, setSec] = useState<SecFilter>('all');
  const [st, setSt] = useState<StFilter>('all');
  const [q, setQ] = useState('');

  const counts = useMemo(() => {
    const live = IDEAS.filter((i) => i.status === 'live').length;
    const next = IDEAS.filter((i) => i.status === 'next').length;
    const future = IDEAS.filter((i) => i.status === 'future').length;
    const fresh = IDEAS.filter((i) => i.isNew).length;
    return { total: IDEAS.length, live, next, future, fresh };
  }, []);

  const matchQ = (t: string) => !q.trim() || t.toLowerCase().includes(q.trim().toLowerCase());
  const bySec = (s: SecFilter) => IDEAS.filter((i) => (s === 'all' || i.section === s));
  const bySt = (list: typeof IDEAS, s: StFilter) =>
    list.filter((i) => (s === 'all' ? true : s === 'new' ? i.isNew : i.status === s));

  const visible = bySt(bySec(sec), st).filter((i) => matchQ(i.title + ' ' + i.text));
  const filterKey = `${sec}|${st}|${q}`;

  const cTotal = useCountUp(counts.total, true, 1300);
  const cLive = useCountUp(counts.live, true, 1300);
  const cFresh = useCountUp(counts.fresh, true, 1300);

  const reset = () => { setSec('all'); setSt('all'); setQ(''); };

  return (
    <>
      <a className="skip-link" href="#board">К идеям</a>
      <SiteBar current="roadmap" />
      <main className="rm">
        <header className="rm-hero sec--night">
          <div className="rm-stars" aria-hidden="true" />
          <HeroRoad />
          <div className="wrap rm-hero-inner">
            <span className="eyebrow">Дорожная карта · Жол картасы</span>
            <h1 className="h1 rm-title">
              Куда идёт <em>аул</em>
            </h1>
            <p className="lede">
              {counts.total} идей развития для учеников, учителей, родителей, школ и акиматов. Честные метки: что уже
              работает в этой сборке, что следующий шаг, а что пока мечта.
            </p>
            <dl className="rm-stats">
              <div><dt>идей</dt><dd className="mono">{cTotal}</dd></div>
              <div><dt>уже работает</dt><dd className="mono rm-c-live">{cLive}</dd></div>
              <div><dt>новых идей</dt><dd className="mono rm-c-new">{cFresh}</dd></div>
            </dl>
          </div>
        </header>

        <section id="board" className="rm-board sec--paper">
          <div className="rm-filters">
            <div className="wrap rm-filters-inner">
              <div className="rm-row" role="group" aria-label="Раздел">
                <button type="button" className={`rm-chip ${sec === 'all' ? 'is-on' : ''}`} aria-pressed={sec === 'all'} onClick={() => setSec('all')}>
                  Все <span className="rm-n">{bySt(bySec('all'), st).length}</span>
                </button>
                {SECTIONS.map((s) => (
                  <button key={s.id} type="button" className={`rm-chip ${sec === s.id ? 'is-on' : ''}`} aria-pressed={sec === s.id} onClick={() => setSec(s.id)}>
                    <SecIcon s={s.id} /> {s.label} <span className="rm-n">{bySt(bySec(s.id), st).length}</span>
                  </button>
                ))}
              </div>
              <div className="rm-row rm-row--2">
                <div className="rm-status" role="group" aria-label="Статус">
                  {(['all', 'live', 'next', 'future', 'new'] as StFilter[]).map((s) => (
                    <button key={s} type="button" className={`rm-st rm-st--${s} ${st === s ? 'is-on' : ''}`} aria-pressed={st === s} onClick={() => setSt(s)}>
                      <i aria-hidden="true" />
                      {s === 'all' ? 'любой статус' : s === 'new' ? 'только новые' : STATUS_LABEL[s]}
                      <span className="rm-n">{bySt(bySec(sec), s).length}</span>
                    </button>
                  ))}
                </div>
                <label className="rm-search">
                  <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M13 13l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                  <span className="sr-only">Поиск по идеям</span>
                  <input type="search" placeholder="Поиск: SMS, PISA, офлайн…" value={q} onChange={(e) => setQ(e.target.value)} />
                </label>
              </div>
            </div>
          </div>

          <div className="wrap">
            <p className="rm-count" aria-live="polite">
              Показано <b>{visible.length}</b> из {counts.total}
            </p>
            {visible.length === 0 ? (
              <div className="rm-empty">
                <p>Ничего не нашлось. Даже Марал апай разводит руками.</p>
                <button type="button" className="btn btn-sm" onClick={reset}>Сбросить фильтры</button>
              </div>
            ) : (
              <ul className="rm-grid" key={filterKey}>
                {visible.map((i, n) => {
                  const s = SECTIONS.find((x) => x.id === i.section)!;
                  return (
                    <li key={i.id} className={`rm-card rm-card--${i.status}`} style={{ ['--n' as string]: Math.min(n, 14) }}>
                      <div className="rm-card-top">
                        <span className="rm-sec"><SecIcon s={i.section} /> {s.label}</span>
                        {i.isNew && <span className="rm-new">новое</span>}
                      </div>
                      <h3 className="rm-card-title">{i.title}</h3>
                      <p className="rm-card-text">{i.text}</p>
                      <div className="rm-card-foot">
                        <span className={`chip chip--${i.status}`}>{STATUS_LABEL[i.status]}</span>
                        {i.link && i.status === 'live' && (
                          <a className="rm-see" href={i.link}>
                            посмотреть
                            <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M5 10h10M11 6l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <aside className="rm-honest">
              <b>Как читать метки.</b> «Уже работает» — можно открыть и потрогать в этой сборке (часть — в виде демо с
              условными данными, это отмечено в карточке). «Следующий шаг» — понятно, как делать, и не требует новых
              серверов. «Будущее» — нужна команда, партнёры или исследования.
            </aside>
          </div>
        </section>

        <section className="rm-cta sec--night">
          <div className="wrap rm-cta-inner">
            <h2 className="h2">Лучшая идея — <em>раскрыть первое дело</em></h2>
            <div className="rm-cta-btns">
              <a className="btn btn-primary btn-lg" href="/game">Играть</a>
              <a className="btn btn-ghost btn-lg rm-ghost" href="/">На главную</a>
            </div>
          </div>
        </section>
      </main>
      <NetBanner />
    </>
  );
}
