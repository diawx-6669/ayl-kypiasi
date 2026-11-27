import { SiteBar, NetBanner, NetToggle } from '../shared/SiteBar';
import { useInView, useCountUp } from '../site/lib/hooks';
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
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section id="hero" className="hm-hero2">
      <div className="hm-lamp" aria-hidden="true" />
      <div className="wrap hm-hero2-grid">
        <div className="hm-hero2-text">
          <h1 className="hm-title">
            Ауыл құпиясы
            <em>тайна аула</em>
          </h1>
          <p className="hm-sub">Школьный детектив для 7–9 классов. Читаешь расписание и показания и находишь, кто соврал.</p>
          <div className="hero-cta">
            <a className="btn btn-primary btn-lg" href="/game">Играть</a>
            <JuryLink />
          </div>
        </div>
        <LiveCase />
      </div>
    </section>
  );
}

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
        <h2 className="h2 hm-how-h">Читаешь. Сверяешь. Доказываешь.</h2>
        <div className="hm-how-grid">
          {STEPS.map((s, i) => (
            <figure key={s.t} className={`hm-step hm-step--${i}`}>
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

function RealGame() {
  return (
    <section className="hm-real">
      <div className="wrap hm-real-grid">
        <div className="hm-real-text">
          <h2 className="h2">Игра уже готова</h2>
          <p className="lede">Девять дел, карта аула, архив улик и подсказки Марал апай. Русский и казахский. Работает на любом телефоне.</p>
          <a className="btn btn-primary" href="/game">Открыть дело №1</a>
        </div>
        <div className="hm-devices">
          <div className="hm-browser">
            <div className="hm-browser-bar"><i /><i /><i /></div>
            <img src="/img/shots/desk-solved.webp" alt="Экран раскрытого дела в игре" loading="lazy" />
          </div>
          <div className="hm-phone">
            <img src="/img/shots/phone-facts.webp" alt="Задание на поиск факта в игре на телефоне" loading="lazy" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Teacher() {
  return (
    <section className="hm-teacher" id="teacher">
      <div className="wrap">
        <div className="hm-teacher-head">
          <img className="hm-maral" src="/img/maral_apai_portrait.webp" alt="Марал апай" loading="lazy" width={160} height={160} />
          <div>
            <h2 className="h2">Учитель видит, где именно споткнулось чтение</h2>
            <p className="lede">Панель показывает, на каком шаге ошибся ученик: найти факт, сопоставить источники или доказать версию. И подсказывает, какое дело дать классу завтра.</p>
          </div>
        </div>
        <div className="hm-browser hm-browser--wide">
          <div className="hm-browser-bar"><i /><i /><i /></div>
          <img src="/img/shots/desk-teacher.webp" alt="Панель учителя в игре" loading="lazy" />
        </div>
        <p className="hm-teacher-more">
          Ещё для учителя: план урока ҚМЖ/КСП из дела, режим малокомплектного класса, разные версии дела для соседей по парте.{' '}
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

function Map() {
  return (
    <section className="hm-map">
      <div className="hm-map-img">
        <img src="/img/shots/desk-map.webp" alt="Карта аула Көктал в игре" loading="lazy" />
      </div>
      <div className="wrap hm-map-text">
        <h2 className="h2">Каждое дело возвращает аулу жизнь</h2>
        <p className="lede">За каждое раскрытое дело в ауле восстанавливают школу, мост или родник. Через весь сезон тянется загадка старой печати «Б-04».</p>
        <a className="hm-link" href="/features">Все 20 возможностей</a>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <SiteBar current="home" extra={<a className="jm-btn" href="/features?jury=1">Режим жюри</a>} />
      <main id="main" className="home">
        <Hero />
        <Problem />
        <HowPlays />
        <CaseFile />
        <RealGame />
        <Teacher />
        <Map />
        <Offline />
        <Finale />
      </main>
      <NetBanner />
    </>
  );
}
