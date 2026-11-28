import { useInView, toast } from '../lib/hooks';
import './finale.css';

export default function Finale() {
  const [ref, inView] = useInView<HTMLElement>('0px 0px -30% 0px');
  const secret = () => {
    toast('Ты заметил(а) печать «Б-04». Внимательные получают тайное дело…', 2200);
    setTimeout(() => (location.href = '/game?b04=1'), 1300);
  };
  return (
    <>
      <section id="finale" ref={ref} className={`sec sec--night fin ${inView ? 'is-in' : ''}`}>
        <div className="fin-glow" aria-hidden="true" />
        <div className="wrap fin-inner">
          <div className="fin-text">
            <span className="eyebrow">Дело №1 ждёт</span>
            <h2 className="h2 fin-h">Первое дело раскрывается за десять минут</h2>
            <p className="lede">
              Без регистрации, на любом телефоне, на русском и казахском. После первого открытия игра работает
              без интернета.
            </p>
            <div className="fin-cta">
              <a className="btn btn-primary btn-lg" href="/game">
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4.5v11l9-5.5z" fill="currentColor" /></svg>
                Начать дело №1
              </a>
              <a className="btn btn-ghost btn-lg" href="/roadmap">Дорожная карта</a>
            </div>
          </div>
          <div className="fin-folder" aria-hidden="true">
            <div className="fin-paper fin-paper--2" />
            <div className="fin-paper fin-paper--1">
              <span className="fin-line" style={{ width: '82%' }} />
              <span className="fin-line" style={{ width: '64%' }} />
              <span className="fin-line fin-line--mk" style={{ width: '74%' }} />
              <span className="fin-line" style={{ width: '58%' }} />
              <span className="fin-line" style={{ width: '70%' }} />
            </div>
            <div className="fin-cover">
              <b>ІС · ДЕЛО №1</b>
              <small>ауыл Көктал</small>
            </div>
            <div className="fin-stamp">
              <span>Раскрыто</span>
              <small>Ашылды</small>
            </div>
          </div>
        </div>
      </section>
      <footer className="fin-foot">
        <div className="wrap fin-foot-grid">
          <div>
            <b className="fin-brand">Ауыл құпиясы</b>
            <p>Команда shreders, Órleu Hack 2026. Детектив по читательской грамотности для 7–9 классов.</p>
          </div>
          <div className="fin-links">
            <a href="/game">Игра</a>
            <a href="/#teacher">Учителю</a>
            <a href="/#parents">Родителям</a>
            <a href="/roadmap">Дорожная карта</a>
          </div>
          <div className="fin-honest">
            <p>
              Пометка <span className="demo-badge">демо</span> означает пример интерфейса.
              Статистика PISA: OECD, PISA 2022 Results, Country Note: Kazakhstan.
            </p>
          </div>
        </div>
        <button type="button" className="fin-b04" onClick={secret} aria-label="Старая печать Б-04">
          Б-04
        </button>
      </footer>
    </>
  );
}
