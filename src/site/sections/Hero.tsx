import { useEffect, useRef } from 'react';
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
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="hero" className="hero" ref={ref}>
      <div className="hero-art" aria-hidden="true">
        <img src="/img/title_aul_keyart.webp" alt="" width={1376} height={768} fetchPriority="high" decoding="async" />
      </div>
      <div className="hero-flies" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${45 + ((i * 37) % 55)}%`,
              top: `${52 + ((i * 23) % 40)}%`,
              animationDelay: `${(i * 0.73) % 6}s`,
              animationDuration: `${6 + (i % 5)}s`,
            }}
          />
        ))}
      </div>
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
