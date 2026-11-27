import { useEffect, useRef } from 'react';
import { NightAul } from './NightAul';
import { prefersReducedMotion } from '../lib/hooks';
import './hero.css';

const TITLE = 'Ауыл құпиясы';

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const onScroll = () => {
      if (!visible || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        el.style.setProperty('--sy', String(window.scrollY));
      });
    };
    const fine = window.matchMedia('(pointer: fine)').matches;
    const onMove = (e: PointerEvent) => {
      if (!fine || !visible) return;
      el.style.setProperty('--mx', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
      el.style.setProperty('--my', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    const glow = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gx', `${e.clientX - r.left}px`);
      el.style.setProperty('--gy', `${e.clientY - r.top}px`);
    };
    if (fine) el.addEventListener('pointermove', glow, { passive: true });
    const wins = () => Array.from(el.querySelectorAll<SVGRectElement>('.na rect[rx="1.5"]'));
    const tick = window.setInterval(() => {
      if (!visible) return;
      const all = wins();
      const w = all[Math.floor(Math.random() * all.length)];
      if (!w) return;
      const on = w.getAttribute('fill') === '#ffcf7a';
      w.setAttribute('fill', on ? '#1a2e36' : '#ffcf7a');
      w.style.transition = 'fill .6s';
      const g = w.previousElementSibling as SVGRectElement | null;
      if (g && g.getAttribute('fill') === 'url(#naWinGlow)') g.style.opacity = on ? '0' : '1';
    }, 900);
    return () => {
      window.clearInterval(tick);
      el.removeEventListener('pointermove', glow);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="hero" className="hero" ref={ref}>
      <NightAul className="hero-scene" />
      <div className="hero-sky" aria-hidden="true">
        {[0, 1, 2].map((i) => <i key={i} className="hero-shoot" style={{ animationDelay: `${2 + i * 5.5}s`, top: `${8 + i * 9}%`, left: `${30 + i * 22}%` }} />)}
      </div>
      <div className="hero-flies2" aria-hidden="true">
        {Array.from({ length: 22 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 43) % 100}%`, bottom: `${4 + ((i * 17) % 26)}%`, animationDelay: `${(i * 0.57) % 8}s`, animationDuration: `${6 + (i % 6)}s` }} />
        ))}
      </div>
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-shade" />
      <div className="wrap hero-inner">
        <p className="eyebrow hero-eyebrow">Детектив по читательской грамотности · 7–9 классы</p>
        <h1 className="h1 hero-title" aria-label={TITLE}>
          {TITLE.split('').map((ch, i) => (
            <span key={i} className="hero-ch" style={{ animationDelay: `${0.25 + i * 0.045}s` }} aria-hidden="true">
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
          <em className="hero-sub">тайна аула</em>
        </h1>
        <p className="lede hero-lede">
          Дело раскрывается только одним способом — внимательно прочитать расписание, чек и показания. Учитель видит,{' '}
          <b>где именно</b> споткнулось чтение. Работает без интернета, даже на старом телефоне.
        </p>
        <div className="hero-cta">
          <a className="btn btn-primary btn-lg" href="/game">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4.5v11l9-5.5z" fill="currentColor" /></svg>
            Играть
          </a>
          <button type="button" className="btn btn-ghost btn-lg hero-jury" onClick={() => window.dispatchEvent(new Event('auyl:jury'))}>
            <span className="hero-rec" aria-hidden="true" />
            Режим жюри · 90 сек
          </button>
        </div>
        <ul className="hero-facts mono" aria-label="Коротко">
          <li><b>9</b> дел сезона</li>
          <li><b>0 ₸</b> для школы</li>
          <li><b>офлайн</b> после 1-го открытия</li>
          <li><b>ru · kk</b></li>
        </ul>
      </div>
      <a href="#pisa" className="hero-scroll" aria-label="Листать дальше">
        <span>листайте вниз</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
