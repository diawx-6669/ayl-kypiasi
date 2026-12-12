import { LanguageSelector, useLocale, withLocale } from '../shared/locale';
import { content } from './content';
import { SkillIcon, type Skill } from '../shared/SkillIcon';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AulScene, STOPS, hasWebGL } from './AulScene';
import { setNetMode, getNetMode } from '../shared/net';

gsap.registerPlugin(ScrollTrigger);

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Phones and weak devices get the Blender still instead of live WebGL: no blank screens, no heat. */
const lightMode = () => {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return innerWidth < 760 || (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) || (navigator.hardwareConcurrency || 8) <= 4;
};

const clueNumber = (i: number) => String(i + 1).padStart(2, '0');
const illustrations = ['/img3/timetable.webp', '/img3/receipt.webp', '/img3/ledger.webp'];

function Logo() {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M9 26c5-12 9 4 13-6s7-8 9-4" fill="none" stroke="var(--red)" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="31" cy="16" r="3" fill="var(--red)" />
    </svg>
  );
}

function Header() {
  const lang = useLocale();
  const t = content[lang];
  return (
    <header className="hd">
      <a className="hd-logo" href="#top" aria-label={`Ауыл құпиясы, ${t.top}`}>
        <Logo />
        <span>Ауыл құпиясы</span>
      </a>
      <nav className="hd-nav" aria-label={t.navigation}>
        <a href="#tour">{t.investigation}</a>
        <a href="#why">{t.why}</a>
        <a href="#how">{t.how}</a>
        <a href="#teacher">{t.teacher}</a>
      </nav>
      <LanguageSelector />
      <a className="btn btn--paper btn--sm" href={withLocale('/game', lang)}>{t.play}</a>
    </header>
  );
}

function Preloader({ pct, done }: { pct: number; done: boolean }) {
  const lang = useLocale();
  const t = content[lang];
  return (
    <div className={'pre' + (done ? ' pre--done' : '')} aria-hidden={done}>
      <div className="pre-card">
        <div className="pre-stamp">{t.caseOne}</div>
        <svg className="pre-thread" viewBox="0 0 300 40" aria-hidden="true">
          <path d="M4 30 C60 -6, 110 50, 160 18 S 250 6, 296 22" pathLength={1} style={{ strokeDashoffset: 1 - pct }} />
        </svg>
        <div className="pre-pct">{String(Math.round(pct * 100)).padStart(2, '0')}%</div>
      </div>
    </div>
  );
}

function Marquee() {
  const lang = useLocale();
  const t = content[lang];
  const items = t.marquee;
  const row = (
    <div className="mq-row">
      {items.map((t, i) => (
        <span key={i} className={i % 2 ? 'mq-i' : 'mq-b'}>
          {t}
          {i % 2 ? <i className="mq-dot" /> : null}
        </span>
      ))}
    </div>
  );
  return (
    <div className="mq" aria-hidden="true">
      <div className="mq-track">
        {row}
        {row}
      </div>
    </div>
  );
}

function Hero() {
  const lang = useLocale();
  const t = content[lang];
  return (
    <section className="hero" id="top">
      <div className="hero-meta">
        <span>{t.caseOne}</span>
        <span>{t.village}</span>
        <span>{t.grades}</span>
      </div>
      <h1 className="hero-title" aria-label="Ауыл құпиясы">
        <span className="ht-line"><span className="ht-in">Ауыл</span></span>
        <span className="ht-line"><span className="ht-in">құпиясы</span></span>
      </h1>
      <div className="hero-bottom">
        <p className="hero-sub">
          <em>{t.tagline}</em>
        </p>
        <div className="hero-side">
          <p>
            {t.intro}
          </p>
          <div className="hero-cta">
            <a className="btn btn--red" href={withLocale('/game/', lang)}><SkillIcon kind="folder" /> {t.openCase}</a>
            <a className="btn btn--ghost" href="#tour">{t.walk} ↓</a>
          </div>
        </div>
      </div>
      <div className="scroll-cue" aria-hidden="true"><span /></div>
    </section>
  );
}

const stopIcons: Skill[] = ['folder', 'eye', 'compare', 'hint'];
const skills: Skill[] = ['eye', 'compare', 'proof'];

function jumpToStop(index: number) {
  const tour = ScrollTrigger.getById('village-tour');
  if (!tour) return;
  const fraction = (index + 1.5) / (STOPS.length + 1);
  window.scrollTo({ top: tour.start + fraction * (tour.end - tour.start), behavior: 'instant' });
}

function Tour({ active }: { active: number }) {
  const lang = useLocale();
  const t = content[lang];
  return (
    <section className="tour" id="tour" aria-label={t.tour}>
      <div className="tour-sticky">
        <div className="tour-head">
          <span className="eyebrow eyebrow--light">{t.investigation}</span>
          <span className="tour-count">
            <b>{active < 0 ? '00' : clueNumber(active)}</b> / 04
          </span>
        </div>
        <div className="tour-cards">
          {t.clues.map((c, i) => (
            <article key={clueNumber(i)} className={'clue' + (i === active ? ' clue--on' : i < active ? ' clue--past' : '')} aria-hidden={i !== active}>
              <div className="clue-top">
                <span className="clue-n">{clueNumber(i)}</span>
                <span className="clue-place">{c.place}</span>
                <span className="clue-tag">{c.tag}</span>
              </div>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              <div className="clue-doc">
                {active === i && <SkillIcon kind={stopIcons[i]} />}
                {c.doc}
              </div>
              <span className="clue-pin" aria-hidden="true" />
            </article>
          ))}
          <div className={'tour-intro' + (active < 0 ? ' tour-intro--on' : '')}>
            <p>
              {t.thread}
              <br />
              <em>{t.threadEnd}</em>
            </p>
          </div>
        </div>
        <nav className="stop-picker" aria-label={t.places}>
          {t.clues.map((c, i) => (
            <button type="button" key={clueNumber(i)} onClick={() => jumpToStop(i)}
              aria-current={active === i ? 'step' : undefined} aria-label={c.place}>
              <SkillIcon kind={stopIcons[i]} />
              <span>{c.short}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="labels" aria-hidden="true">
        {STOPS.map((s, i) => (
          <div key={s.poi} className="lbl" data-poi={s.poi}>
            <b>{clueNumber(i)}</b> {t.clues[i].place}
          </div>
        ))}
      </div>
    </section>
  );
}

function Why() {
  const lang = useLocale();
  const t = content[lang];
  return (
    <section className="why paper" id="why">
      <span className="eyebrow">{t.purpose}</span>
      <p className="mf" data-words>
        {t.manifesto.split(' ').map((w, i) => (
          <span key={i} className={'mf-w' + (/36|100/.test(w) ? ' mf-w--red' : '')}>
            {w}{' '}
          </span>
        ))}
      </p>
      <div className="nums">
        <div className="num">
          <div className="num-v"><span data-count="36">0</span>%</div>
          <div className="num-bar"><i style={{ ['--w' as string]: '36%' }} /></div>
          <div className="num-l">{t.country}</div>
        </div>
        <div className="num num--muted">
          <div className="num-v"><span data-count="69">0</span>%</div>
          <div className="num-bar"><i style={{ ['--w' as string]: '69%' }} /></div>
          <div className="num-l">{t.average}</div>
        </div>
      </div>
      <p className="src">{t.source}</p>
    </section>
  );
}

function How() {
  const lang = useLocale();
  const t = content[lang];
  return (
    <section className="how paper paper--2" id="how">
      <div className="how-head">
        <span className="eyebrow">{t.how}</span>
        <h2 className="h2">
          {t.three}
          <br />
          <em>{t.noGuess}</em>
        </h2>
      </div>
      <div className="steps">
        {t.steps.map((s, i) => (
          <article className="step" key={i}>
            <div className="step-img">
              <img src={illustrations[i]} alt="" loading="lazy" width={450} height={450} />
            </div>
            <div className="step-n">0{i + 1}</div>
            <div className="step-k"><SkillIcon kind={skills[i]} /> «{s.k}»</div>
            <h3>{s.h}</h3>
            <p>{s.p}</p>
          </article>
        ))}
      </div>
      <img className="how-mag" src="/img3/magnifier.webp" alt="" loading="lazy" width={450} height={450} aria-hidden="true" />
    </section>
  );
}

function Teacher() {
  const lang = useLocale();
  const t = content[lang];
  const bars = [82, 54, 38].map((v, i) => ({ k: t.steps[i].k, v, note: t.notes[i] }));
  return (
    <section className="teacher" id="teacher">
      <div className="t-copy">
        <span className="eyebrow eyebrow--light">{t.teacher}</span>
        <h2 className="h2 h2--light">
          {t.teacherTitle}
          <br />
          <em>{t.teacherFocus}</em>
        </h2>
        <p>
          {t.teacherText}
        </p>
        <ul className="t-list">
          {t.features.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div className="t-panel" role="img" aria-label={[t.panel, ...bars.map(b => b.k + ' ' + b.v + '%')].join(', ')}>
        <div className="t-panel-top">
          <span>{t.class}</span>
          <span className="demo">{t.sample}</span>
        </div>
        {bars.map((b) => (
          <div className="t-row" key={b.k}>
            <div className="t-k">{b.k}</div>
            <div className="t-bar"><i style={{ ['--w' as string]: b.v + '%' }} /></div>
            <div className="t-v">{b.v}%</div>
            <div className="t-note">{b.note}</div>
          </div>
        ))}
        <div className="t-tip">
          <b>{t.tip}</b> {t.advice}
        </div>
      </div>
    </section>
  );
}

function OfflineTry() {
  const lang = useLocale();
  const t = content[lang];
  const [off, setOff] = useState(() => getNetMode() === 'offline');
  return (
    <div className="off-try">
      <button
        type="button"
        className={'btn ' + (off ? 'btn--ink' : 'btn--red')}
        onClick={() => {
          const next = off ? 'online' : 'offline';
          setNetMode(next);
          setOff(next === 'offline');
        }}
      >
        {off ? t.reconnect : t.disconnect}
      </button>
      <a className="btn btn--ink" href={withLocale('/game', lang)}>{off ? t.openOffline : t.open}</a>
      {off && <p className="off-note">{t.offlineNote}</p>}
    </div>
  );
}

function Offline() {
  const lang = useLocale();
  const t = content[lang];
  const [sw, setSw] = useState<'wait' | 'yes' | 'no'>('wait');
  useEffect(() => {
    if (!('serviceWorker' in navigator)) { setSw('no'); return; }
    const timeout = setTimeout(() => setSw((s) => (s === 'wait' ? 'no' : s)), 6000);
    navigator.serviceWorker.ready.then(() => setSw('yes')).catch(() => setSw('no'));
    return () => clearTimeout(timeout);
  }, []);
  return (
    <section className="offline paper">
      <div className="off-big" aria-hidden="true">0&nbsp;{t.unit}</div>
      <div className="off-copy">
        <span className="eyebrow">{t.offline}</span>
        <h2 className="h2">
          {t.once}
          <br />
          <em>{t.then}</em>
        </h2>
        <p>
          {t.offlineText}
        </p>
        <OfflineTry />
        <div className={'off-status off-status--' + sw}>
          <i />
          {t.status[sw]}
        </div>
      </div>
    </section>
  );
}

/** Thick red thread that keeps sewing the page together after the 3D aul fades — drawn by scroll. */
function SewnThread() {
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = ref.current;
    const host = svg?.parentElement;
    if (!svg || !host) return;
    let st: ScrollTrigger | undefined;
    const touch = matchMedia('(pointer: coarse), (max-width: 760px)').matches;
    const build = () => {
      const W = host.clientWidth;
      const H = host.scrollHeight;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.style.height = H + 'px';
      const pad = Math.max(14, Math.min(64, W * 0.044));
      const xl = pad * 0.5;
      const xr = W - pad * 0.5;
      const secs = Array.from(host.querySelectorAll<HTMLElement>(':scope > section'));
      let d = `M ${xr} -40`;
      let side = 1;
      secs.forEach((sec, i) => {
        const top = sec.offsetTop;
        const bot = top + sec.offsetHeight;
        const x = side > 0 ? xr : xl;
        d += ` L ${x} ${bot - 160}`;
        if (i < secs.length - 1) {
          const nx = side > 0 ? xl : xr;
          // swoop across the seam between two sections
          d += ` C ${x} ${bot + 60}, ${W * (side > 0 ? 0.75 : 0.25)} ${bot - 120}, ${W / 2} ${bot}`;
          d += ` S ${nx} ${bot - 30}, ${nx} ${bot + 180}`;
          side = -side;
        }
      });
      svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
      const main = svg.querySelector<SVGPathElement>('.st-main')!;
      const len = main.getTotalLength();
      svg.querySelectorAll<SVGPathElement>('path').forEach((p) => {
        p.style.strokeDasharray = p.classList.contains('st-stitch') ? '10 12' : `${len}`;
      });
      st?.kill();
      const mask = svg.querySelector<SVGPathElement>('.st-mask')!;
      mask.style.strokeDasharray = `${len}`;
      if (touch) {
        // phones: a page-tall SVG with a shadow filter repainted on every scroll frame was the main jank.
        // Draw it once, fully sewn, and let the top progress thread carry the motion.
        main.removeAttribute('filter');
        main.style.strokeDashoffset = '0';
        mask.style.strokeDashoffset = '0';
        return;
      }
      st = ScrollTrigger.create({
        trigger: host,
        start: 'top 85%',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (s) => {
          const off = len * (1 - s.progress);
          main.style.strokeDashoffset = String(off);
          mask.style.strokeDashoffset = String(off);
        },
      });
      main.style.strokeDashoffset = String(len);
      mask.style.strokeDashoffset = String(len);
    };
    build();
    const ro = new ResizeObserver(() => build());
    ro.observe(host);
    return () => { ro.disconnect(); st?.kill(); };
  }, []);
  return (
    <svg ref={ref} className="sewn" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <filter id="st-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#2a0508" floodOpacity="0.45" />
        </filter>
        <mask id="st-m" maskUnits="userSpaceOnUse">
          <path className="st-mask" fill="none" stroke="#fff" strokeWidth="40" strokeLinecap="round" />
        </mask>
      </defs>
      <path className="st-main" filter="url(#st-shadow)" />
      <path className="st-hi" mask="url(#st-m)" />
      <path className="st-stitch" mask="url(#st-m)" />
    </svg>
  );
}

function Finale() {
  const lang = useLocale();
  const t = content[lang];
  return (
    <section className="finale">
      <p className="eyebrow eyebrow--light">{t.mystery}</p>
      <a className="finale-cta" href={withLocale('/game', lang)}>
        <span>{t.finaleFirst}</span>
        <span><em>{t.finaleLast}</em></span>
      </a>
      <footer className="ft">
        <div>{t.team} · Órleu Hack 2026</div>
        <div className="ft-links">
          <a href={withLocale('/game', lang)}>{t.game}</a>
          <a href={withLocale('/roadmap', lang)}>{t.roadmap}</a>
          <a href={withLocale('/game?b04=1', lang)} title={t.secret}>Б-04</a>
        </div>
      </footer>
    </section>
  );
}

export default function App() {
  const lang = useLocale();
  const t = content[lang];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<AulScene | null>(null);
  const [active, setActive] = useState(-1);
  const [pct, setPct] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [gl] = useState(() => hasWebGL() && !reduced() && !lightMode());

  useEffect(() => {
    document.title = t.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', t.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', t.description);
    ScrollTrigger.refresh();
  }, [t]);

  // smooth scroll
  useEffect(() => {
    // phones scroll natively: smooth-scroll emulation on touch is what made the page feel heavy
    if (reduced() || matchMedia('(pointer: coarse)').matches) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href')!;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.6 });
      })
    );
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // 3D aul
  useEffect(() => {
    if (!gl || !canvasRef.current) {
      setPct(1);
      setLoaded(true);
      return;
    }
    let s: AulScene;
    try {
      s = new AulScene(canvasRef.current);
    } catch {
      document.documentElement.classList.add('no-gl');
      setLoaded(true);
      return;
    }
    sceneRef.current = s;
    const labels = Array.from(document.querySelectorAll<HTMLElement>('.lbl'));
    let lastW = innerWidth;
    let lastH = innerHeight;
    s.onFrame = (sc) => {
      lastW = innerWidth;
      lastH = innerHeight;
      const show = sc.tour > 0.02 && sc.tour < 0.98;
      labels.forEach((el, i) => {
        const p = sc.project(el.dataset.poi!, lastW, lastH);
        if (!p) return;
        const pinOn = sc.pins[i] && sc.pins[i].scale.x > 0.5;
        el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        el.classList.toggle('lbl--on', show && pinOn && p.visible);
      });
    };
    const fake = setInterval(() => setPct((p) => Math.min(0.9, p + 0.06)), 120);
    s.load('/models/aul.glb')
      .then(() => {
        clearInterval(fake);
        setPct(1);
        setTimeout(() => setLoaded(true), 350);
      })
      .catch((e) => {
        console.warn('[aul] 3D failed, using still', e);
        clearInterval(fake);
        document.documentElement.classList.add('no-gl');
        setPct(1);
        setLoaded(true);
      });
    s.start();
    const safety = setTimeout(() => setLoaded(true), 6000);
    return () => {
      clearInterval(fake);
      clearTimeout(safety);
      s.dispose();
    };
  }, [gl]);

  // scroll choreography
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const n = STOPS.length;
      ScrollTrigger.create({
        id: 'village-tour',
        trigger: '.tour',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (st) => {
          const p = st.progress;
          const s = sceneRef.current;
          if (s) {
            s.tour = p;
            s.threadProgress = 0.12 + 0.88 * Math.min(1, p * 1.08);
          }
          const x = p * (n + 1);
          const k = Math.floor(x) - 1;
          setActive(k >= n ? n - 1 : k);
        },
        onLeave: () => document.querySelector('.labels')?.classList.add('labels--off'),
        onEnterBack: () => document.querySelector('.labels')?.classList.remove('labels--off'),
        onLeaveBack: () => {
          const s = sceneRef.current;
          if (s) { s.tour = -1; s.threadProgress = 0.1; }
          setActive(-1);
        },
      });
      // fade the 3D world away once the investigation is over; pause rendering when hidden
      gsap.to('.stage', {
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '.why',
          start: 'top bottom',
          end: 'top 35%',
          scrub: true,
          onUpdate: (st) => { if (sceneRef.current) sceneRef.current.running = st.progress < 0.999; },
        },
      });
      // red-thread scroll progress at the very top
      gsap.to('.spool i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
      // header switches to ink over paper sections
      gsap.utils.toArray<HTMLElement>('.paper').forEach((el) =>
        ScrollTrigger.create({ trigger: el, start: 'top 36px', end: 'bottom 36px', toggleClass: { targets: '.hd', className: 'hd--ink' } })
      );
      // hero exit: title drifts up
      gsap.to('.hero-title', { yPercent: -18, opacity: 0.0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true } });
      gsap.to('.hero-bottom, .hero-meta', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '20% top', end: '70% top', scrub: true } });
      // word-by-word manifesto
      const words = gsap.utils.toArray<HTMLElement>('.mf-w');
      gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '.mf', start: 'top 78%', end: 'bottom 45%', scrub: true } });
      // counters + bars
      document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        const to = Number(el.dataset.count);
        const o = { v: 0 };
        gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true }, onUpdate: () => (el.textContent = String(Math.round(o.v))) });
      });
      ScrollTrigger.batch('.num, .t-panel', { start: 'top 85%', once: true, onEnter: (els) => els.forEach((e) => e.classList.add('in')) });
      // rise-in for headings and cards
      gsap.utils.toArray<HTMLElement>('.h2, .step, .off-copy p, .t-copy p, .t-list').forEach((el) => {
        gsap.from(el, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
      gsap.utils.toArray<HTMLElement>('.step-img img').forEach((el, i) => {
        gsap.fromTo(el, { yPercent: 12, rotate: i % 2 ? 6 : -6 }, { yPercent: -12, rotate: i % 2 ? -4 : 4, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.fromTo('.how-mag', { x: 120, rotate: -30 }, { x: -80, rotate: 12, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo('.off-big', { xPercent: 10 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: '.offline', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from('.finale-cta span', { yPercent: 110, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.finale', start: 'top 70%', once: true } });
    });
    return () => ctx.revert();
  }, [lang]);

  // hero entrance after preloader
  useEffect(() => {
    if (!loaded) return;
    document.documentElement.classList.add('is-loaded');
    gsap.from('.ht-in', { yPercent: 105, duration: 1.4, stagger: 0.12, ease: 'expo.out', delay: 0.15 });
    gsap.from('.hero-meta span, .hero-sub, .hero-side', { y: 24, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', delay: 0.45 });
    if (sceneRef.current) sceneRef.current.threadProgress = 0.1;
  }, [loaded]);

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <Preloader pct={pct} done={loaded} />
      <div className="stage" aria-hidden="true">
        {gl ? <canvas ref={canvasRef} className="stage-gl" /> : null}
        <img className="stage-still" src="/img3/aul-night.webp" alt="" />
        <div className="stage-vignette" />
      </div>
      <Header />
      <div className="spool" aria-hidden="true"><i /></div>
      <main id="main">
        <Hero />
        <Marquee />
        <Tour active={active} />
        <div className="sewn-host">
          <SewnThread />
          <Why />
          <How />
          <Teacher />
          <Offline />
          <Finale />
        </div>
      </main>
    </>
  );
}
