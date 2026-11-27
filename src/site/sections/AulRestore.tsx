import { useEffect, useRef, useState } from 'react';
import { useInView, prefersReducedMotion } from '../lib/hooks';
import './aul.css';

/* 9 places of the season map (same as in the game: src/game/data/cases.ts VILLAGE_LOCATIONS) */
const PLACES = [
  { id: 'school', ru: 'Школа', kk: 'Мектеп', n: 1, draw: 'school' },
  { id: 'bridge', ru: 'Мост', kk: 'Ағаш көпір', n: 2, draw: 'bridge' },
  { id: 'spring', ru: 'Родник', kk: 'Бұлақ', n: 3, draw: 'spring' },
  { id: 'bus', ru: 'Остановка', kk: 'Аялдама', n: 4, draw: 'bus' },
  { id: 'library', ru: 'Библиотека', kk: 'Кітапхана', n: 5, draw: 'library' },
  { id: 'akimat', ru: 'Акимат', kk: 'Әкімдік', n: 6, draw: 'akimat' },
  { id: 'club', ru: 'Клуб', kk: 'Ауыл клубы', n: 7, draw: 'club' },
  { id: 'shop', ru: 'Магазин', kk: 'Дүкен', n: 8, draw: 'shop' },
  { id: 'sport', ru: 'Спорт\u00adплощадка', kk: 'Спорт алаңы', n: 9, draw: 'sport' },
] as const;

function Building({ kind }: { kind: string }) {
  // 120×100 hand-drawn mini buildings. Colours come from CSS vars so "ruined" = grey, "restored" = warm.
  switch (kind) {
    case 'school':
      return (
        <g>
          <rect x="18" y="44" width="84" height="46" className="b-wall" />
          <path d="M12 46 L60 18 L108 46Z" className="b-roof" />
          <rect x="54" y="8" width="12" height="16" className="b-roof" />
          {[26, 44, 70, 88].map((x) => <rect key={x} x={x - 4} y={54} width={10} height={12} className="b-win" />)}
          <rect x="54" y="68" width="12" height="22" className="b-door" />
        </g>
      );
    case 'bridge':
      return (
        <g>
          <path d="M6 70 Q60 30 114 70" className="b-line" strokeWidth="6" fill="none" />
          <path d="M6 76 H114" className="b-line" strokeWidth="5" />
          {[20, 40, 60, 80, 100].map((x) => <line key={x} x1={x} y1={76} x2={x} y2={x === 60 ? 50 : 56 + Math.abs(60 - x) / 4} className="b-line" strokeWidth="3" />)}
          <path d="M0 88 Q30 82 60 88 T120 88" className="b-water" fill="none" strokeWidth="4" />
        </g>
      );
    case 'spring':
      return (
        <g>
          <ellipse cx="60" cy="80" rx="44" ry="12" className="b-water-fill" />
          <rect x="42" y="38" width="36" height="34" rx="4" className="b-wall" />
          <path d="M36 40 L60 22 L84 40Z" className="b-roof" />
          <path d="M60 54 q-6 10 0 18 q6 -8 0 -18z" className="b-drop" />
        </g>
      );
    case 'bus':
      return (
        <g>
          <path d="M18 40 H102 V46 H18Z" className="b-roof" />
          <rect x="22" y="46" width="4" height="44" className="b-line-fill" />
          <rect x="94" y="46" width="4" height="44" className="b-line-fill" />
          <rect x="34" y="56" width="52" height="22" rx="3" className="b-wall" />
          <rect x="40" y="60" width="18" height="12" className="b-win" />
          <rect x="62" y="60" width="18" height="12" className="b-win" />
          <circle cx="60" cy="28" r="8" className="b-sign" />
          <text x="60" y="31" textAnchor="middle" className="b-sign-t">12</text>
        </g>
      );
    case 'library':
      return (
        <g>
          <rect x="20" y="40" width="80" height="50" className="b-wall" />
          <path d="M14 42 H106 L96 28 H24Z" className="b-roof" />
          {[30, 46, 62, 78].map((x) => <rect key={x} x={x} y={46} width={6} height={44} className="b-col" />)}
          <rect x="52" y="64" width="16" height="26" className="b-door" />
        </g>
      );
    case 'akimat':
      return (
        <g>
          <rect x="16" y="38" width="88" height="52" className="b-wall" />
          <rect x="12" y="32" width="96" height="8" className="b-roof" />
          <line x1="60" y1="32" x2="60" y2="6" className="b-line" strokeWidth="2.5" />
          <path d="M61 7 h20 v12 h-20z" className="b-flag" />
          {[24, 40, 72, 88].map((x) => <rect key={x} x={x} y={48} width={10} height={14} className="b-win" />)}
          <rect x="52" y="62" width="16" height="28" className="b-door" />
        </g>
      );
    case 'club':
      return (
        <g>
          <path d="M18 90 V50 Q60 14 102 50 V90Z" className="b-wall" />
          <path d="M60 22 v-14" className="b-line" strokeWidth="2.5" />
          <circle cx="60" cy="54" r="10" className="b-win" />
          <rect x="50" y="70" width="20" height="20" className="b-door" />
          <path d="M30 64 h12 M78 64 h12" className="b-line" strokeWidth="3" />
        </g>
      );
    case 'shop':
      return (
        <g>
          <rect x="22" y="44" width="76" height="46" className="b-wall" />
          <path d="M16 44 H104 L98 34 H22Z" className="b-roof" />
          <path d="M22 44 h76 v8 q-6 6 -12 0 q-6 6 -13 0 q-6 6 -13 0 q-6 6 -12 0 q-6 6 -13 0 q-6 6 -13 0z" className="b-awning" />
          <rect x="32" y="60" width="26" height="18" className="b-win" />
          <rect x="66" y="58" width="18" height="32" className="b-door" />
        </g>
      );
    default:
      return (
        <g>
          <rect x="10" y="62" width="100" height="28" rx="4" className="b-field" />
          <rect x="20" y="40" width="4" height="34" className="b-line-fill" />
          <rect x="96" y="40" width="4" height="34" className="b-line-fill" />
          <rect x="20" y="40" width="80" height="4" className="b-line-fill" />
          <circle cx="60" cy="76" r="7" className="b-ball" />
          <path d="M60 62 v28" className="b-line" strokeWidth="1.5" opacity=".5" />
        </g>
      );
  }
}

function burst(el: HTMLElement) {
  if (prefersReducedMotion()) return;
  const n = 18;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'aul-spark';
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
    const d = 40 + Math.random() * 60;
    s.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    s.style.setProperty('--dy', `${Math.sin(a) * d - 30}px`);
    s.style.setProperty('--hue', `${30 + Math.random() * 20}`);
    s.style.animationDelay = `${Math.random() * 0.08}s`;
    el.appendChild(s);
    setTimeout(() => s.remove(), 1100);
  }
}

export default function AulRestore() {
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -30% 0px');
  const [restored, setRestored] = useState<string[]>([]);
  const cells = useRef<Record<string, HTMLButtonElement | null>>({});
  const auto = useRef(false);

  const restore = (id: string) => {
    setRestored((r) => (r.includes(id) ? r : [...r, id]));
    const el = cells.current[id];
    if (el) burst(el);
  };

  // auto-play: restore 3 places one by one when the section appears; the rest are for the visitor to click
  useEffect(() => {
    if (!inView || auto.current) return;
    auto.current = true;
    const ids = ['school', 'bridge', 'spring'];
    ids.forEach((id, i) => setTimeout(() => restore(id), 500 + i * 650));
  }, [inView]);

  const all = restored.length === PLACES.length;

  return (
    <section id="aul" className="sec sec--night2 aul">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Мотивация без оценок</span>
          <h2 className="h2">
            Каждое раскрытое дело <em>возвращает аулу жизнь</em>
          </h2>
          <p className="lede">
            Не баллы и не двойки: ученик видит, как от его внимательного чтения восстанавливаются школа, мост и родник.
            Нажмите на тёмные здания — раскройте дела сами.
          </p>
        </div>
        <div className="aul-grid" ref={ref}>
          {PLACES.map((pl) => {
            const on = restored.includes(pl.id);
            return (
              <button
                key={pl.id}
                type="button"
                ref={(el) => {
                  cells.current[pl.id] = el;
                }}
                className={`aul-cell ${on ? 'is-on' : ''}`}
                onClick={() => restore(pl.id)}
                aria-pressed={on}
                aria-label={`${pl.ru}: ${on ? 'восстановлено' : 'нажмите, чтобы раскрыть дело №' + pl.n}`}
              >
                <span className="aul-num mono">ІС №{pl.n}</span>
                <svg viewBox="0 0 120 100" className="aul-svg" aria-hidden="true">
                  <ellipse cx="60" cy="94" rx="54" ry="6" className="b-shadow" />
                  <Building kind={pl.draw} />
                  {!on && (
                    <g className="aul-cracks">
                      <path d="M30 50 l8 10 -6 8 9 12" />
                      <path d="M86 46 l-6 12 7 6 -5 14" />
                    </g>
                  )}
                </svg>
                <span className="aul-name">
                  {pl.ru}
                  <small className="kk">{pl.kk}</small>
                </span>
                <span className="aul-state">{on ? 'восстановлено' : 'раскрыть дело'}</span>
              </button>
            );
          })}
        </div>
        <div className="aul-meter" aria-live="polite">
          <div className="aul-bar">
            <i style={{ transform: `scaleX(${restored.length / PLACES.length})` }} />
          </div>
          <span className="mono">
            {restored.length}/9 мест аула восстановлено{all ? ' — сезон раскрыт! Впереди босс-дело №10.' : ''}
          </span>
          {restored.length > 0 && (
            <button type="button" className="btn btn-dark btn-sm" onClick={() => setRestored([])}>
              Сбросить
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
