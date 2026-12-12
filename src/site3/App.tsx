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

const CLUES = [
  {
    n: '01',
    place: 'Школа',
    tag: 'Дело №1',
    title: 'Пропавшие деньги на ремонт школы',
    text: 'Вечером из школы аула Көктал исчез конверт с 48 000 ₸ на ремонт крыши спортзала. Четыре подозреваемых, шесть документов и ни одного свидетеля, которому можно верить на слово.',
    doc: 'Объявление директора · журнал вахты',
    skill: null as null | string,
  },
  {
    n: '02',
    place: 'Остановка',
    tag: 'Улика',
    title: 'Расписание автобуса №12',
    text: 'После 16:15 следующий автобус уходит из аула только в 17:40, в пути 35 минут. Одна строчка в таблице, и чьё-то алиби рассыпается.',
    doc: 'Навык «Глаз»: найти точный факт',
    skill: 'Глаз',
  },
  {
    n: '03',
    place: 'Деревянный мост',
    tag: 'Дело №2',
    title: 'Поддельное расписание',
    text: 'Утром на стенде у моста появился лист с неверным временем выезда на олимпиаду. Его надо сверить с приказом директора №18 строчка за строчкой.',
    doc: 'Навык «Ум»: сравнить два документа',
    skill: 'Ум',
  },
  {
    n: '04',
    place: 'Дом Марал апай',
    tag: 'Наставник',
    title: 'Подсказка, а не ответ',
    text: 'Марал апай не скажет, кто виноват. Она даст подсказку в три уровня и примет версию, только если ты докажешь её двумя документами.',
    doc: 'Навык «Чутьё»: доказать двумя уликами',
    skill: 'Чутьё',
  },
];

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
  return (
    <header className="hd">
      <a className="hd-logo" href="#top" aria-label="Ауыл құпиясы, наверх">
        <Logo />
        <span>Ауыл құпиясы</span>
      </a>
      <nav className="hd-nav" aria-label="Разделы">
        <a href="#tour">Расследование</a>
        <a href="#why">Зачем</a>
        <a href="#how">Как играть</a>
        <a href="#teacher">Учителю</a>
      </nav>
      <a className="btn btn--paper btn--sm" href="/game">Играть</a>
    </header>
  );
}

function Preloader({ pct, done }: { pct: number; done: boolean }) {
  return (
    <div className={'pre' + (done ? ' pre--done' : '')} aria-hidden={done}>
      <div className="pre-card">
        <div className="pre-stamp">Дело №1</div>
        <svg className="pre-thread" viewBox="0 0 300 40" aria-hidden="true">
          <path d="M4 30 C60 -6, 110 50, 160 18 S 250 6, 296 22" pathLength={1} style={{ strokeDashoffset: 1 - pct }} />
        </svg>
        <div className="pre-pct">{String(Math.round(pct * 100)).padStart(2, '0')}%</div>
      </div>
    </div>
  );
}

function Marquee() {
  const items = ['Глаз', 'найди факт', 'Ум', 'сравни документы', 'Чутьё', 'докажи двумя уликами', 'Без интернета', 'ru · kk'];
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
  return (
    <section className="hero" id="top">
      <div className="hero-meta">
        <span>Дело №1</span>
        <span>аул Көктал</span>
        <span>7–9 класс</span>
      </div>
      <h1 className="hero-title" aria-label="Ауыл құпиясы">
        <span className="ht-line"><span className="ht-in">Ауыл</span></span>
        <span className="ht-line"><span className="ht-in">құпиясы</span></span>
      </h1>
      <div className="hero-bottom">
        <p className="hero-sub">
          <em>Детектив, который учит читать.</em>
        </p>
        <div className="hero-side">
          <p>
            Ученик раскрывает дело только одним способом: внимательно читает документы аула и доказывает версию двумя уликами. Работает без интернета.
          </p>
          <div className="hero-cta">
            <a className="btn btn--red" href="/game/"><SkillIcon kind="folder" /> Открыть дело №1</a>
            <a className="btn btn--ghost" href="#tour">Пройти по аулу ↓</a>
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
  const fraction = (index + 1.5) / (CLUES.length + 1);
  window.scrollTo({ top: tour.start + fraction * (tour.end - tour.start), behavior: 'instant' });
}

function Tour({ active }: { active: number }) {
  return (
    <section className="tour" id="tour" aria-label="Расследование: четыре места аула">
      <div className="tour-sticky">
        <div className="tour-head">
          <span className="eyebrow eyebrow--light">Расследование</span>
          <span className="tour-count">
            <b>{active < 0 ? '00' : CLUES[active].n}</b> / 04
          </span>
        </div>
        <div className="tour-cards">
          {CLUES.map((c, i) => (
            <article key={c.n} className={'clue' + (i === active ? ' clue--on' : i < active ? ' clue--past' : '')} aria-hidden={i !== active}>
              <div className="clue-top">
                <span className="clue-n">{c.n}</span>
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
              Четыре места. Красная нить свяжет улики,
              <br />
              <em>как на доске следователя.</em>
            </p>
          </div>
        </div>
        <nav className="stop-picker" aria-label="Места аула">
          {CLUES.map((c, i) => (
            <button type="button" key={c.n} onClick={() => jumpToStop(i)}
              aria-current={active === i ? 'step' : undefined} aria-label={c.place}>
              <SkillIcon kind={stopIcons[i]} />
              <span>{['Школа', 'Остановка', 'Мост', 'Дом'][i]}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="labels" aria-hidden="true">
        {STOPS.map((s, i) => (
          <div key={s.poi} className="lbl" data-poi={s.poi}>
            <b>{CLUES[i].n}</b> {CLUES[i].place}
          </div>
        ))}
      </div>
    </section>
  );
}

const MANIFESTO =
  'В Казахстане только 36 из 100 пятнадцатилетних читают на базовом уровне. Это не лень. Их просто никто не учил читать как следователь: искать факт, сверять источники, доказывать.';

function Why() {
  return (
    <section className="why paper" id="why">
      <span className="eyebrow">Зачем это нужно</span>
      <p className="mf" data-words>
        {MANIFESTO.split(' ').map((w, i) => (
          <span key={i} className={'mf-w' + (/36|100/.test(w) ? ' mf-w--red' : '')}>
            {w}{' '}
          </span>
        ))}
      </p>
      <div className="nums">
        <div className="num">
          <div className="num-v"><span data-count="36">0</span>%</div>
          <div className="num-bar"><i style={{ ['--w' as string]: '36%' }} /></div>
          <div className="num-l">Казахстан</div>
        </div>
        <div className="num num--muted">
          <div className="num-v"><span data-count="69">0</span>%</div>
          <div className="num-bar"><i style={{ ['--w' as string]: '69%' }} /></div>
          <div className="num-l">в среднем по ОЭСР</div>
        </div>
      </div>
      <p className="src">PISA 2025, чтение: доля учеников на уровне 2 и выше.</p>
    </section>
  );
}

const STEPS = [
  { k: 'Глаз', h: 'Найди факт', p: 'Время, сумма, номер рейса. Ответ стоит прямо в документе, если читать, а не пробегать глазами.', img: '/img3/timetable.webp' },
  { k: 'Ум', h: 'Сравни документы', p: 'Квитанция говорит одно, журнал вахты другое. Нестыковка и есть зацепка.', img: '/img3/receipt.webp' },
  { k: 'Чутьё', h: 'Докажи версию', p: 'Выбери виновного и приложи минимум два документа. Угаданный ответ без доказательств не засчитывается.', img: '/img3/ledger.webp' },
];

function How() {
  return (
    <section className="how paper paper--2" id="how">
      <div className="how-head">
        <span className="eyebrow">Как играть</span>
        <h2 className="h2">
          Три навыка.
          <br />
          <em>Ноль угадываний.</em>
        </h2>
      </div>
      <div className="steps">
        {STEPS.map((s, i) => (
          <article className="step" key={s.k}>
            <div className="step-img">
              <img src={s.img} alt="" loading="lazy" width={450} height={450} />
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
  const bars = [
    { k: 'Глаз', v: 82, note: 'находят факты' },
    { k: 'Ум', v: 54, note: 'путают источники' },
    { k: 'Чутьё', v: 38, note: 'не доказывают' },
  ];
  return (
    <section className="teacher" id="teacher">
      <div className="t-copy">
        <span className="eyebrow eyebrow--light">Учителю</span>
        <h2 className="h2 h2--light">
          Не балл,
          <br />
          <em>а шаг, где споткнулось чтение.</em>
        </h2>
        <p>
          Обычный тест показывает итог. Панель учителя показывает, что именно не получилось: найти факт, сопоставить источники или сделать вывод. И отдельно: «не знал слово» или «не понял смысл».
        </p>
        <ul className="t-list">
          <li>План урока ҚМЖ/КСП из дела</li>
          <li>Режим малокомплектного класса</li>
          <li>Русский и казахский, словарик по нажатию</li>
        </ul>
      </div>
      <div className="t-panel" role="img" aria-label="Так выглядит панель учителя на примере класса: Глаз 82%, Ум 54%, Чутьё 38%">
        <div className="t-panel-top">
          <span>8 «Б» · дело №1</span>
          <span className="demo">пример</span>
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
          <b>Рекомендация:</b> на следующем уроке разобрать, как сверять два документа по времени.
        </div>
      </div>
    </section>
  );
}

function OfflineTry() {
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
        {off ? 'Включить интернет обратно' : 'Проверить: выключить интернет'}
      </button>
      <a className="btn btn--ink" href="/game">Открыть игру{off ? ' без сети' : ''}</a>
      <a className="btn btn--ghost-ink" href="/game?lang=kk">Ойнау қазақша</a>
      {off && <p className="off-note">Интернет выключен для этого сайта. Откройте игру: дела, документы и прогресс работают так же. Для полной проверки включите авиарежим.</p>}
    </div>
  );
}

function Offline() {
  const [sw, setSw] = useState<'wait' | 'yes' | 'no'>('wait');
  useEffect(() => {
    if (!('serviceWorker' in navigator)) { setSw('no'); return; }
    const t = setTimeout(() => setSw((s) => (s === 'wait' ? 'no' : s)), 6000);
    navigator.serviceWorker.ready.then(() => setSw('yes')).catch(() => setSw('no'));
    return () => clearTimeout(t);
  }, []);
  return (
    <section className="offline paper">
      <div className="off-big" aria-hidden="true">0&nbsp;КБ/с</div>
      <div className="off-copy">
        <span className="eyebrow">Без интернета</span>
        <h2 className="h2">
          Один раз открыли.
          <br />
          <em>Дальше аул живёт в телефоне.</em>
        </h2>
        <p>
          В сельской школе связь бывает не каждый день. Игра, документы и прогресс сохраняются на устройстве, без регистрации и без базы данных.
        </p>
        <OfflineTry />
        <div className={'off-status off-status--' + sw}>
          <i />
          {sw === 'yes' ? 'Этот сайт уже сохранён для офлайна' : sw === 'no' ? 'Офлайн включится после первой загрузки' : 'Сохраняем для офлайна…'}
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
  return (
    <section className="finale">
      <p className="eyebrow eyebrow--light">Конверт всё ещё не найден</p>
      <a className="finale-cta" href="/game">
        <span>Открыть</span>
        <span>
          <em>дело</em> №1
        </span>
      </a>
      <footer className="ft">
        <div>Команда shreders · Órleu Hack 2026</div>
        <div className="ft-links">
          <a href="/game">Игра</a>
          <a href="/roadmap">Дорожная карта</a>
          <a href="/game?b04=1" title="Для самых внимательных">Б-04</a>
        </div>
      </footer>
    </section>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<AulScene | null>(null);
  const [active, setActive] = useState(-1);
  const [pct, setPct] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [gl] = useState(() => hasWebGL() && !reduced() && !lightMode());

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
      const n = CLUES.length;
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
  }, []);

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
      <a className="skip" href="#main">К содержанию</a>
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
