import { useEffect, useState, type ReactNode } from 'react';
import { getNetMode, onNetChange, setNetMode, type NetMode } from './net';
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

const NET_LABEL: Record<NetMode, string> = { online: 'Онлайн', '2g': '2G', offline: 'Офлайн' };

export function NetToggle({ compact = false }: { compact?: boolean }) {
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
        aria-label={`Сеть: ${NET_LABEL[mode]}. Нажмите, чтобы переключить на ${NET_LABEL[next]}`}
        title="Симуляция интернета: онлайн → 2G → офлайн"
      >
        <NetIcon mode={mode} />
        <span>{NET_LABEL[mode]}</span>
      </button>
    );
  }
  return (
    <div className="sb-net" role="radiogroup" aria-label="Симуляция интернета">
      {order.map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          className={mode === m ? 'is-on' : ''}
          onClick={() => setNetMode(m)}
        >
          {m === 'offline' ? 'Выкл. интернет' : NET_LABEL[m]}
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
          <b>Интернета нет</b> — игра, дела и панель учителя работают из памяти телефона. Прогресс сохраняется на
          устройстве.
        </span>
      ) : (
        <span>
          <b>Режим 2G</b> — страницы и дела уже в кеше, грузится только ИИ-свидетель.
        </span>
      )}
      {mode !== 'online' && (
        <button type="button" onClick={() => setNetMode('online')}>
          Вернуть сеть
        </button>
      )}
    </div>
  );
}

interface SiteBarProps {
  current?: 'home' | 'game' | 'roadmap' | 'features';
  /** extra element on the right (e.g. jury-mode button) */
  extra?: ReactNode;
  /** game shows a slim bar with "← на сайт" */
  variant?: 'full' | 'game';
  tone?: 'night' | 'paper';
}

export function SiteBar({ current = 'home', extra, variant = 'full', tone = 'night' }: SiteBarProps) {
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
        <a className="sb-back" href="/">
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
            <path d="M12 4 6 10l6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>на сайт</span>
        </a>
        <a className="sb-brand" href="/" aria-label="Ауыл құпиясы — на главную">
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
    { href: '/game', label: 'Игра', key: 'game' },
    { href: '/features', label: 'Возможности', key: 'features' },
    { href: '/features#teacher', label: 'Учителю', key: 'teacher' },
    { href: '/roadmap', label: 'Дорожная карта', key: 'roadmap' },
  ];

  return (
    <>
      <header
        className={`sb sb--${tone} ${scrolled ? 'is-scrolled' : ''}`}
        style={{ viewTransitionName: 'sitebar' }}
      >
        <a className="sb-brand" href="/" aria-label="Ауыл құпиясы — на главную">
          <LogoMark />
          <span className="sb-word">
            Ауыл құпиясы<small>тайна аула</small>
          </span>
        </a>
        <nav className="sb-nav" aria-label="Разделы">
          {links.map((l) => (
            <a key={l.key} href={l.href} aria-current={current === l.key ? 'page' : undefined}>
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
          <a className="btn btn-primary btn-sm sb-play" href="/game">
            Играть
          </a>
          <button
            type="button"
            className="sb-burger"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>
      <div className={`sb-sheet ${open ? 'is-open' : ''}`} aria-hidden={!open} onClick={() => setOpen(false)}>
        <nav onClick={(e) => e.stopPropagation()} aria-label="Меню">
          {links.map((l, i) => (
            <a key={l.key} href={l.href} style={{ transitionDelay: `${open ? 60 + i * 50 : 0}ms` }} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
              {l.label}
            </a>
          ))}
          <div className="sb-sheet-net">
            <span>Симуляция интернета</span>
            <NetToggle />
          </div>
        </nav>
      </div>
    </>
  );
}
