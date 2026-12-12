import { useEffect, useState, type ReactNode } from 'react';
import { getNetMode, onNetChange, setNetMode, type NetMode } from './net';
import { useLocale, withLocale } from './locale';
import './sitebar.css';

/** Brand mark: magnifier whose lens is a shanyraq (yurt crown). */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="sb-mark">
      <defs>
        <radialGradient id="sbLens" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffe3a8" />
          <stop offset="1" stopColor="#d4923a" />
        </radialGradient>
      </defs>
      <path d="M27.5 27.5 36 36" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="17" cy="17" r="13" fill="url(#sbLens)" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="17" cy="17" r="4.2" fill="none" stroke="#5a3510" strokeWidth="1.6" />
      <g stroke="#5a3510" strokeWidth="1.4" strokeLinecap="round">
        <path d="M17 6.5v6.3M17 21.2v6.3M6.5 17h6.3M21.2 17h6.3" />
        <path d="M9.6 9.6l4.4 4.4M20 20l4.4 4.4M24.4 9.6 20 14M14 20l-4.4 4.4" opacity=".75" />
      </g>
    </svg>
  );
}

const labels = {
  kk: {
    net: { online: 'Онлайн', '2g': '2G', offline: 'Офлайн' },
    network: 'Желі', switchTo: 'Ауыстыру', simulation: 'Желіні сынау', turnOff: 'Желіні өшіру',
    noInternet: 'Интернет жоқ.', noInternetText: 'Ойын, істер және мұғалім тақтасы құрылғы жадынан ашылады. Жетістіктеріңіз осында сақталады.',
    slow: '2G режимі.', slowText: 'Беттер мен істер сақталған. Тек ЖИ куәгерінің жауабы желіден жүктеледі.',
    restore: 'Желіні қосу', back: 'Сайтқа', home: 'Басты бет', game: 'Ойын', how: 'Ойын тәртібі',
    teacher: 'Мұғалімге', roadmap: 'Жол картасы', sub: 'детектив ойыны', sections: 'Бөлімдер',
    play: 'Ойнау', close: 'Мәзірді жабу', open: 'Мәзірді ашу', menu: 'Мәзір',
  },
  ru: {
    net: { online: 'Онлайн', '2g': '2G', offline: 'Офлайн' },
    network: 'Сеть', switchTo: 'Переключить на', simulation: 'Симуляция интернета', turnOff: 'Выкл. интернет',
    noInternet: 'Интернета нет.', noInternetText: 'Игра, дела и панель учителя работают из памяти устройства. Прогресс сохраняется на нём.',
    slow: 'Режим 2G.', slowText: 'Страницы и дела уже в кеше, загружается только ответ ИИ-свидетеля.',
    restore: 'Вернуть сеть', back: 'На сайт', home: 'На главную', game: 'Игра', how: 'Как играть',
    teacher: 'Учителю', roadmap: 'Дорожная карта', sub: 'тайна аула', sections: 'Разделы',
    play: 'Играть', close: 'Закрыть меню', open: 'Открыть меню', menu: 'Меню',
  },
  en: {
    net: { online: 'Online', '2g': '2G', offline: 'Offline' },
    network: 'Network', switchTo: 'Switch to', simulation: 'Simulate a connection', turnOff: 'Go offline',
    noInternet: 'Offline.', noInternetText: 'The game, cases and teacher dashboard use files on this device. Your progress stays here.',
    slow: '2G mode.', slowText: 'Pages and cases are cached. Only the AI witness needs a connection.',
    restore: 'Reconnect', back: 'Website', home: 'Home', game: 'Game', how: 'How to play',
    teacher: 'For teachers', roadmap: 'Roadmap', sub: 'village mystery', sections: 'Sections',
    play: 'Play', close: 'Close menu', open: 'Open menu', menu: 'Menu',
  },
};

export function NetToggle({ compact = false }: { compact?: boolean }) {
  const lang = useLocale();
  const t = labels[lang];
  const [mode, setMode] = useState<NetMode>(getNetMode());
  useEffect(() => onNetChange(setMode), []);
  const order: NetMode[] = ['online', '2g', 'offline'];
  if (compact) {
    const next = order[(order.indexOf(mode) + 1) % order.length];
    return (
      <button
        type="button"
        className={`sb-net-compact is-${mode}`}
        onClick={() => setNetMode(next)}
        aria-label={`${t.network}: ${t.net[mode]}. ${t.switchTo} ${t.net[next]}`}
        title={t.simulation}
      >
        <NetIcon mode={mode} />
        <span>{t.net[mode]}</span>
      </button>
    );
  }
  return (
    <div className="sb-net" role="radiogroup" aria-label={t.simulation}>
      {order.map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          className={mode === m ? 'is-on' : ''}
          onClick={() => setNetMode(m)}
        >
          {m === 'offline' ? t.turnOff : t.net[m]}
        </button>
      ))}
      <span className={`sb-net-pill is-${mode}`} aria-hidden="true" />
    </div>
  );
}

function NetIcon({ mode }: { mode: NetMode }) {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <g fill="currentColor">
        <rect x="2" y="13" width="3" height="5" rx="1" />
        <rect x="7" y="9" width="3" height="9" rx="1" opacity={mode === 'offline' ? 0.25 : 1} />
        <rect x="12" y="5" width="3" height="13" rx="1" opacity={mode === 'online' ? 1 : 0.25} />
      </g>
      {mode === 'offline' && <path d="M2 2l16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
}

/** Banner shown at the bottom while internet is (simulated) off or slow. */
export function NetBanner() {
  const lang = useLocale();
  const t = labels[lang];
  const [mode, setMode] = useState<NetMode>(getNetMode());
  const [real, setReal] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  useEffect(() => {
    const off = onNetChange(setMode);
    const u = () => setReal(navigator.onLine);
    window.addEventListener('online', u);
    window.addEventListener('offline', u);
    return () => {
      off();
      window.removeEventListener('online', u);
      window.removeEventListener('offline', u);
    };
  }, []);
  const offline = mode === 'offline' || !real;
  if (!offline && mode !== '2g') return null;
  return (
    <div className={`sb-banner ${offline ? 'is-off' : 'is-2g'}`} role="status">
      <span className="sb-banner-dot" />
      {offline ? (
        <span>
          <b>{t.noInternet}</b> {t.noInternetText}
        </span>
      ) : (
        <span>
          <b>{t.slow}</b> {t.slowText}
        </span>
      )}
      {mode !== 'online' && (
        <button type="button" onClick={() => setNetMode('online')}>
          {t.restore}
        </button>
      )}
    </div>
  );
}

interface SiteBarProps {
  current?: 'home' | 'game' | 'roadmap';
  /** extra element on the right (e.g. jury-mode button) */
  extra?: ReactNode;
  /** game shows a slim bar with "← на сайт" */
  variant?: 'full' | 'game';
  tone?: 'night' | 'paper';
}

export function SiteBar({ current = 'home', extra, variant = 'full', tone = 'night' }: SiteBarProps) {
  const lang = useLocale();
  const t = labels[lang];
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (variant === 'game') return;
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [variant]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  if (variant === 'game') {
    return (
      <header className="sb sb--game" style={{ viewTransitionName: 'sitebar' }}>
        <a className="sb-back" href={withLocale('/', lang)}>
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
            <path d="M12 4 6 10l6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{t.back}</span>
        </a>
        <a className="sb-brand" href={withLocale('/', lang)} aria-label={`Ауыл құпиясы · ${t.home}`}>
          <LogoMark size={24} />
          <span className="sb-word">Ауыл құпиясы</span>
        </a>
        <div className="sb-right">
          {extra}
          <NetToggle compact />
        </div>
      </header>
    );
  }

  const links = [
    { href: '/game', label: t.game, key: 'game' },
    { href: '/#how', label: t.how, key: 'how' },
    { href: '/#teacher', label: t.teacher, key: 'teacher' },
    { href: '/roadmap', label: t.roadmap, key: 'roadmap' },
  ];

  return (
    <>
      <header
        className={`sb sb--${tone} ${scrolled ? 'is-scrolled' : ''}`}
        style={{ viewTransitionName: 'sitebar' }}
      >
        <a className="sb-brand" href={withLocale('/', lang)} aria-label={`Ауыл құпиясы · ${t.home}`}>
          <LogoMark />
          <span className="sb-word">
            Ауыл құпиясы<small>{t.sub}</small>
          </span>
        </a>
        <nav className="sb-nav" aria-label={t.sections}>
          {links.map((l) => (
            <a key={l.key} href={withLocale(l.href, lang)} aria-current={current === l.key ? 'page' : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="sb-right">
          <div className="sb-net-wrap">
            <NetToggle />
          </div>
          <div className="sb-net-wrap-m">
            <NetToggle compact />
          </div>
          {extra}
          <a className="btn btn-primary btn-sm sb-play" href={withLocale('/game', lang)}>
            {t.play}
          </a>
          <button
            type="button"
            className="sb-burger"
            aria-label={open ? t.close : t.open}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>
      <div className={`sb-sheet ${open ? 'is-open' : ''}`} aria-hidden={!open} onClick={() => setOpen(false)}>
        <nav onClick={(e) => e.stopPropagation()} aria-label={t.menu}>
          {links.map((l, i) => (
            <a key={l.key} href={withLocale(l.href, lang)} style={{ transitionDelay: `${open ? 60 + i * 50 : 0}ms` }} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
              {l.label}
            </a>
          ))}
          <div className="sb-sheet-net">
            <span>{t.simulation}</span>
            <NetToggle />
          </div>
        </nav>
      </div>
    </>
  );
}
