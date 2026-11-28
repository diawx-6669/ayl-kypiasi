import { useEffect, useRef } from 'react';
import { NightAul } from './NightAul';
import { prefersReducedMotion } from '../lib/hooks';
import { gsap } from '../lib/motion';
import './hero.css';

const LINES = ['Ауыл', 'құпиясы'];

/** Title set twice: moonlit base + a lamp-lit copy masked to a circle that follows the pointer. */
function Title() {
  const letters = (cls: string) =>
    LINES.map((w, li) => (
      <span key={li} className="ht-line">
        {w.split('').map((ch, i) => (
          <span key={i} className={`ht-ch ${cls}`}>{ch}</span>
        ))}
      </span>
    ));
  return (
    <h1 className="h1 hero-title" aria-label="Ауыл құпиясы — тайна аула">
      <span className="ht-base" aria-hidden="true">{letters('ht-b')}</span>
      <span className="ht-lit" aria-hidden="true">{letters('ht-l')}</span>
    </h1>
  );
}

/** Fireflies drift over the aul and shy away from the lamp. Canvas, paused when off-screen. */
function useFireflies(host: React.RefObject<HTMLElement | null>, cvs: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const el = host.current;
    const c = cvs.current;
    if (!el || !c || prefersReducedMotion()) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    let W = 0;
    let H = 0;
    const size = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      c.width = W * dpr;
      c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const N = W < 760 ? 34 : 70;
    const flies = Array.from({ length: N }, () => ({
      x: Math.random() * W,
      y: H * (0.45 + Math.random() * 0.55),
      vx: (Math.random() - 0.5) * 0.3,
      vy: -Math.random() * 0.25,
      p: Math.random() * Math.PI * 2,
      s: 0.8 + Math.random() * 1.8,
    }));
    let mx = -9999;
    let my = -9999;
    let visible = true;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(el);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    function frame(t: number) {
      raf = 0;
      if (!visible) return;
      ctx!.clearRect(0, 0, W, H);
      for (const f of flies) {
        const dx = f.x - mx;
        const dy = f.y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < 22000) {
          const k = (1 - d2 / 22000) * 0.35;
          f.vx += (dx / Math.sqrt(d2 + 1)) * k;
          f.vy += (dy / Math.sqrt(d2 + 1)) * k;
        }
        f.vx += Math.sin(t * 0.0007 + f.p) * 0.012;
        f.vy += Math.cos(t * 0.0009 + f.p * 1.3) * 0.01 - 0.002;
        f.vx *= 0.96;
        f.vy *= 0.96;
        f.x += f.vx;
        f.y += f.vy;
        if (f.y < H * 0.3) f.y = H + 10;
        if (f.y > H + 20) f.y = H * 0.35;
        if (f.x < -20) f.x = W + 10;
        if (f.x > W + 20) f.x = -10;
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.0015 + f.p));
        const g = ctx!.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.s * 7);
        g.addColorStop(0, `rgba(255, 230, 160, ${a})`);
        g.addColorStop(0.25, `rgba(255, 200, 110, ${a * 0.45})`);
        g.addColorStop(1, 'rgba(255, 190, 100, 0)');
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(f.x, f.y, f.s * 7, 0, Math.PI * 2);
        ctx!.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    addEventListener('pointermove', move, { passive: true });
    addEventListener('resize', size);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move);
      removeEventListener('resize', size);
    };
  }, [host, cvs]);
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  useFireflies(ref, cvs);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      el?.classList.add('is-static');
      return;
    }
    const fine = matchMedia('(pointer: fine)').matches;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    // parallax vars for the SVG scene
    let sraf = 0;
    const onScroll = () => {
      if (!visible || sraf) return;
      sraf = requestAnimationFrame(() => {
        sraf = 0;
        el.style.setProperty('--sy', String(scrollY));
      });
    };
    addEventListener('scroll', onScroll, { passive: true });

    // lamp over the title: follows the pointer, wanders on its own when idle / on touch
    const title = el.querySelector<HTMLElement>('.hero-title');
    let tx = 0.3;
    let ty = 0.5;
    let lx = tx;
    let ly = ty;
    let lastMove = -1e9;
    let lraf = 0;
    const lamp = (t: number) => {
      lraf = requestAnimationFrame(lamp);
      if (!visible || !title) return;
      if (t - lastMove > 2600) {
        tx = 0.5 + Math.sin(t * 0.00042) * 0.42;
        ty = 0.5 + Math.sin(t * 0.00071 + 1) * 0.35;
      }
      lx += (tx - lx) * 0.08;
      ly += (ty - ly) * 0.08;
      title.style.setProperty('--lx', `${(lx * 100).toFixed(2)}%`);
      title.style.setProperty('--ly', `${(ly * 100).toFixed(2)}%`);
    };
    lraf = requestAnimationFrame(lamp);
    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      if (fine) {
        el.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
      }
      if (!title) return;
      const r = title.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      lastMove = performance.now();
    };
    addEventListener('pointermove', onMove, { passive: true });

    // windows in the aul switch on and off as people move around their houses
    const tick = window.setInterval(() => {
      if (!visible) return;
      const all = Array.from(el.querySelectorAll<SVGRectElement>('.na rect[rx="1.5"]'));
      const w = all[Math.floor(Math.random() * all.length)];
      if (!w) return;
      const on = w.getAttribute('fill') === '#ffcf7a';
      w.setAttribute('fill', on ? '#1a2e36' : '#ffcf7a');
      w.style.transition = 'fill .6s';
      const g = w.previousElementSibling as SVGRectElement | null;
      if (g && g.getAttribute('fill') === 'url(#naWinGlow)') g.style.opacity = on ? '0' : '1';
    }, 900);

    // one orchestrated entrance, then the title scatters into the night as you scroll away
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('.hero-scene', { scale: 1.12, opacity: 0, filter: 'brightness(0.2)', duration: 2.4 }, 0)
        .from('.ht-line', { yPercent: 105, rotate: 3, duration: 1.5, stagger: 0.12 }, 0.35)
        .from('.ht-b, .ht-l', { opacity: 0, filter: 'blur(14px)', duration: 1.2, stagger: { each: 0.035, from: 'start' } }, 0.35)
        .from('.hero-kicker', { opacity: 0, y: 14, duration: 1 }, 0.9)
        .from('.hero-lede', { opacity: 0, y: 22, duration: 1.2 }, 1.05)
        .from('.hero-cta > *', { opacity: 0, y: 22, duration: 1.1, stagger: 0.08 }, 1.2)
        .from('.hero-tag', { opacity: 0, y: -160, rotate: 25, duration: 1.8, ease: 'elastic.out(1, 0.45)' }, 1.3)
        .add(() => el.querySelector('.hero-lede .mk')?.classList.add('is-in'), 1.9);

      gsap.to('.hero-title', {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: el, start: '20% top', end: '70% top', scrub: 0.8 },
      });
      gsap.to('.ht-ch', {
        yPercent: (i) => -60 - (i % 5) * 22,
        rotate: (i) => ((i % 3) - 1) * 14,
        ease: 'none',
        stagger: { each: 0.02, from: 'random' },
        scrollTrigger: { trigger: el, start: 'top top', end: '70% top', scrub: 0.8 },
      });
      gsap.to('.hero-copy', {
        y: -80,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: el, start: '15% top', end: '65% top', scrub: 0.8 },
      });
    }, el);

    return () => {
      ctx.revert();
      io.disconnect();
      window.clearInterval(tick);
      cancelAnimationFrame(sraf);
      cancelAnimationFrame(lraf);
      removeEventListener('scroll', onScroll);
      removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <section id="hero" className="hero" ref={ref}>
      <NightAul className="hero-scene" />
      <canvas ref={cvs} className="hero-flies" aria-hidden="true" />
      <div className="hero-sky" aria-hidden="true">
        {[0, 1, 2].map((i) => <i key={i} className="hero-shoot" style={{ animationDelay: `${3 + i * 5.5}s`, top: `${8 + i * 9}%`, left: `${24 + i * 22}%` }} />)}
      </div>
      <div className="hero-shade" aria-hidden="true" />

      <div className="wrap hero-inner">
        <p className="hero-kicker">Детектив для 7–9 классов сельских школ Казахстана</p>
        <Title />
        <div className="hero-copy">
          <p className="hero-lede">
            В ауле Көктал пропали деньги на ремонт школы. Ответ спрятан в расписании автобуса, в чеке и в журнале вахты.
            Найти его можно одним способом: <span className="mk">прочитать внимательно</span>.
          </p>
          <div className="hero-cta">
            <a className="btn btn-primary btn-lg" href="/game">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4.5v11l9-5.5z" fill="currentColor" /></svg>
              Начать дело №1
            </a>
            <button type="button" className="btn btn-ghost btn-lg hero-jury" onClick={() => window.dispatchEvent(new Event('auyl:jury'))}>
              <span className="hero-rec" aria-hidden="true" />
              Тур для жюри, 90 секунд
            </button>
          </div>
        </div>
      </div>

      <aside className="hero-tag" aria-label="Коротко о проекте">
        <div className="hero-tag-card">
          <span className="hero-tag-hole" aria-hidden="true" />
          <b className="hero-tag-no">Іс №1</b>
          <ul>
            <li><b>9</b> дел в сезоне</li>
            <li><b>0 ₸</b> для школы</li>
            <li>Работает без интернета</li>
            <li>Русский и казахский</li>
          </ul>
        </div>
      </aside>

      <a href="#pisa" className="hero-scroll" aria-label="Листать дальше">
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
