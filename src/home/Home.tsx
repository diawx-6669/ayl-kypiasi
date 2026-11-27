import { SiteBar, NetBanner, NetToggle } from '../shared/SiteBar';
import { useEffect, useRef } from 'react';
import { useInView, useCountUp, useRevealAll, prefersReducedMotion } from '../site/lib/hooks';
import CaseFile from '../site/sections/CaseFile';
import Finale from '../site/sections/Finale';
import '../site/sections/hero.css';
import './home.css';

function JuryLink({ className = 'btn btn-ghost btn-lg hm-jury' }: { className?: string }) {
  return (
    <a className={className} href="/features?jury=1">
      Тур для жюри
    </a>
  );
}

function LiveCase() {
  return (
    <div className="lc" aria-label="Как раскрывается дело: две строки противоречат друг другу">
      <div className="lc-stage">
        <article className="lc-doc lc-doc--a">
          <span className="lc-kind">Расписание</span>
          <b className="lc-title">Автобус №12, аул → райцентр</b>
          <p><span>Послеобеденный</span><span>16:15</span></p>
          <p className="lc-hl lc-hl--a"><span>Вечерний</span><span>17:40</span></p>
          <p><span>В пути</span><span>35 мин</span></p>
        </article>
        <article className="lc-doc lc-doc--b">
          <span className="lc-kind">Объяснительная</span>
          <b className="lc-title">Данияр, 9 «А»</b>
          <p>Я зашёл в школу после четырёх, взял куртку и ушёл.</p>
          <p className="lc-hl lc-hl--b">В 17:30 я уже был в райцентре на тренировке.</p>
        </article>
        <svg className="lc-thread" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M55 29 C 72 40, 30 66, 47 84" pathLength={1} />
        </svg>
        <span className="lc-label">не сходится</span>
        <div className="lc-stamp" aria-hidden="true">РАСКРЫТО</div>
        <div className="lc-photo" aria-hidden="true">
          <svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#d9c7a3" /><circle cx="50" cy="104" r="40" fill="#2c4f7a" /><circle cx="50" cy="44" r="19" fill="#c98f5d" /><path d="M30 41 Q33 20 50 20 Q69 20 71 41 Q64 30 50 30 Q37 30 30 41Z" fill="#2a1d14" /><circle cx="43" cy="46" r="2" fill="#2a1d14" /><circle cx="57" cy="46" r="2" fill="#2a1d14" /></svg>
          <span>Данияр</span>
        </div>
        <div className="lc-ticket" aria-hidden="true">
          <b>№12</b>
          <span>АУЛ → РАЙЦЕНТР</span>
          <span className="lc-ticket-t">17:40</span>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    const on = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--lx', `${e.clientX - r.left}px`);
        el.style.setProperty('--ly', `${e.clientY - r.top}px`);
        el.style.setProperty('--tx', ((e.clientX / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty('--ty', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    el.addEventListener('pointermove', on);
    return () => el.removeEventListener('pointermove', on);
  }, []);
  return (
    <section id="hero" className="hm-hero2" ref={ref}>
      <div className="hm-lamp" aria-hidden="true" />
      <div className="hm-spot" aria-hidden="true" />
      <div className="hm-dust" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${(i * 0.61) % 9}s`, animationDuration: `${9 + (i % 7)}s`, opacity: 0.25 + (i % 4) * 0.15 }} />
        ))}
      </div>
      <div className="wrap hm-hero2-grid">
        <div className="hm-hero2-text">
          <h1 className="hm-title">
            Ауыл құпиясы
            <em>тайна аула</em>
          </h1>
          <p className="hm-sub">Школьный детектив для 7–9 классов. Читаешь расписание и показания и находишь, кто соврал.</p>
          <div className="hero-cta">
            <a className="btn btn-primary btn-lg hm-magnet" href="/game">Играть</a>
            <JuryLink />
          </div>
        </div>
        <LiveCase />
      </div>
    </section>
  );
}

const LIT_ORDER = (() => { const a = Array.from({ length: 100 }, (_, i) => i); let x = 7; for (let i = 99; i > 0; i--) { x = (x * 16807) % 2147483647; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 36); })();
const LIT = new Set(LIT_ORDER);

function Problem() {
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -20% 0px');
  const n = useCountUp(36, inView, 1600);
  return (
    <section className="hm-problem" id="pisa">
      <div className="wrap hm-problem-grid" ref={ref}>
        <div className="hm-big" aria-label="36 из 100">
          <span className="hm-big-n">{n}</span>
          <span className="hm-big-of">из 100</span>
        </div>
        <div className="hm-windows" aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => (
            <i key={i} className={inView && LIT.has(i) ? 'is-on' : ''} style={{ transitionDelay: `${(LIT_ORDER.indexOf(i) * 38) | 0}ms` }} />
          ))}
        </div>
        <div className="hm-problem-text">
          <h2 className="h2">подростков в Казахстане читают на базовом уровне.</h2>
          <p className="lede">В среднем по странам ОЭСР таких 74. Остальные читают слова, но не понимают, что из них следует.</p>
          <p className="hm-src">OECD, PISA 2022, Country Note: Kazakhstan</p>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { img: '/img/scene_school_hallway.webp', t: 'Читай', d: 'Объявление директора, расписание, чек. Ученик выделяет важное маркером.' },
  { img: '/img/scene_aul_bus_stop.webp', t: 'Сверяй', d: 'Автобус уходит в 17:40, а свидетель видел ученика на остановке в 17:35.' },
  { img: '/img/scene_canteen_ledger.webp', t: 'Докажи', d: 'Выбираешь виновного, две улики и объясняешь, где противоречие.' },
];

function HowPlays() {
  return (
    <section className="hm-how">
      <div className="wrap">
        <h2 className="h2 hm-how-h reveal"><Words text="Читаешь. Сверяешь. Доказываешь." /></h2>
        <div className="hm-how-grid">
          {STEPS.map((s, i) => (
            <figure key={s.t} className={`hm-step hm-step--${i} reveal`} style={{ transitionDelay: `${i * 120}ms` }}>
              <div className="hm-step-img">
                <img src={s.img} alt="" loading="lazy" width={1376} height={768} />
              </div>
              <figcaption>
                <b>{s.t}</b>
                <span>{s.d}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

const CASES = [
  'Пропавшие деньги на ремонт спортзала', 'Поддельное расписание перед поездкой', 'Исчезнувшая вода и тайна старого насоса',
  'Таинственное объявление на остановке', 'Пропавшие редкие книги и шифр каталога', 'Странная ошибка в смете с кодом «Б-04»',
  'Кто сорвал школьный фестиваль?', 'Тайна старого моста и квитанций', 'Кто распространяет ложные слухи?',
];

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span key={i}>
          <span className="wd" style={{ transitionDelay: `${i * 55}ms` }}>{w}</span>{' '}
        </span>
      ))}
    </>
  );
}

function Season() {
  const row = [...CASES, ...CASES];
  return (
    <section className="hm-season">
      <div className="wrap">
        <h2 className="h2 reveal"><Words text="Девять дел в одном ауле" /></h2>
        <p className="lede reveal">Русский и казахский. Работает на любом телефоне, даже без интернета.</p>
      </div>
      <div className="hm-marquee" aria-label="Дела сезона">
        <div className="hm-marquee-track">
          {row.map((t, i) => (
            <div key={i} className="hm-folder" aria-hidden={i >= CASES.length}>
              <span className="hm-folder-tab">ІС №{(i % CASES.length) + 1}</span>
              <b>{t}</b>
              <i className="hm-folder-seal">{i % CASES.length === 0 ? 'РАСКРЫТО' : i % CASES.length === 5 ? 'Б-04' : ''}</i>
            </div>
          ))}
        </div>
      </div>
      <div className="wrap hm-season-cta reveal">
        <a className="btn btn-primary btn-lg hm-magnet" href="/game">Открыть дело №1</a>
      </div>
    </section>
  );
}

const SKILLS = [
  { k: 'Глаз', d: 'найти факт в тексте', v: 82, c: '#f2b45a' },
  { k: 'Ум', d: 'сопоставить источники', v: 64, c: '#4fb0a6' },
  { k: 'Чутьё', d: 'доказать версию', v: 47, c: '#e0675a' },
];

function Ring({ v, c, on }: { v: number; c: string; on: boolean }) {
  const n = useCountUp(v, on, 1600);
  return (
    <div className="hm-ring">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="50" className="hm-ring-bg" />
        <circle cx="60" cy="60" r="50" className="hm-ring-fg" style={{ stroke: c, strokeDashoffset: on ? 314 * (1 - v / 100) : 314 }} />
      </svg>
      <span className="hm-ring-n">{n}%</span>
    </div>
  );
}

function Teacher() {
  const [ref, on] = useInView<HTMLDivElement>('0px 0px -25% 0px');
  return (
    <section className="hm-teacher" id="teacher">
      <div className="wrap">
        <div className="hm-teacher-head reveal">
          <img className="hm-maral" src="/img/maral_apai_portrait.webp" alt="Марал апай" loading="lazy" width={160} height={160} />
          <div>
            <h2 className="h2"><Words text="Учитель видит, где именно споткнулось чтение" /></h2>
            <p className="lede">Панель показывает, на каком шаге ошибся класс, и подсказывает, какое дело дать завтра.</p>
          </div>
        </div>
        <div className="hm-rings" ref={ref}>
          {SKILLS.map((s, i) => (
            <div key={s.k} className="hm-skill" style={{ transitionDelay: `${i * 150}ms` }}>
              <Ring v={s.v} c={s.c} on={on} />
              <b>{s.k}</b>
              <span>{s.d}</span>
            </div>
          ))}
        </div>
        <p className="hm-teacher-note">
          <span className="demo-badge">демо</span> Пример класса 8 «А». Ещё для учителя: план урока ҚМЖ/КСП из дела, режим малокомплектного класса, разные версии дела для соседей по парте.{' '}
          <a href="/features#teacher">Посмотреть</a>
        </p>
      </div>
    </section>
  );
}

function Offline() {
  return (
    <section className="hm-offline" id="offline">
      <div className="wrap hm-offline-grid">
        <div>
          <h2 className="h2">Выключите интернет. Игра продолжит работать.</h2>
          <p className="lede">После первого открытия всё хранится в телефоне. Переключатель работает на всём сайте и в игре.</p>
        </div>
        <div className="hm-offline-ctl">
          <NetToggle />
          <a className="btn btn-ghost" href="/game">Проверить в игре</a>
        </div>
      </div>
    </section>
  );
}

function AulAlive() {
  return (
    <section className="hm-alive">
      <div className="hm-alive-art reveal" aria-hidden="true">
        <img src="/img/scene_aul_spring_bridge.webp" alt="" loading="lazy" />
        <div className="hm-alive-night" />
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} className="hm-fly" style={{ left: `${(i * 41) % 96}%`, top: `${40 + ((i * 29) % 55)}%`, animationDelay: `${(i * 0.53) % 7}s`, animationDuration: `${6 + (i % 5)}s` }} />
        ))}
      </div>
      <div className="wrap hm-alive-text">
        <h2 className="h2 reveal"><Words text="Каждое раскрытое дело возвращает аулу свет" /></h2>
        <p className="lede reveal">Школа, мост, родник: за каждое дело в ауле что-то восстанавливают. А через весь сезон тянется загадка старой печати «Б-04».</p>
        <a className="hm-link reveal" href="/features">Все 20 возможностей →</a>
      </div>
    </section>
  );
}

function useMagnet() {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('.hm-magnet'));
    const offs = els.map((el) => {
      const mv = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      };
      const lv = () => (el.style.transform = '');
      el.addEventListener('pointermove', mv);
      el.addEventListener('pointerleave', lv);
      return () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', lv); };
    });
    return () => offs.forEach((f) => f());
  }, []);
}

export default function Home() {
  useRevealAll();
  useMagnet();
  return (
    <>
      <SiteBar current="home" extra={<a className="jm-btn" href="/features?jury=1">Режим жюри</a>} />
      <main id="main" className="home">
        <Hero />
        <Problem />
        <HowPlays />
        <CaseFile />
        <Season />
        <Teacher />
        <AulAlive />
        <Offline />
        <Finale />
      </main>
      <NetBanner />
    </>
  );
}
