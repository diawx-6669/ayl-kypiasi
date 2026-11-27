import { toast } from '../lib/hooks';
import './finale.css';

export default function Finale() {
  const secret = () => {
    toast('Ты заметил(а) печать «Б-04». Внимательные получают тайное дело…', 2200);
    setTimeout(() => (location.href = '/game?b04=1'), 1300);
  };
  return (
    <>
      <section id="finale" className="sec sec--night fin">
        <div className="fin-glow" aria-hidden="true" />
        <div className="wrap fin-inner">
          <span className="eyebrow">Дело №1 ждёт</span>
          <h2 className="h2 fin-h">
            Десять минут — и вы <em>раскроете первое дело</em> сами
          </h2>
          <p className="lede">Без регистрации, на любом телефоне, на русском и казахском. После первого открытия — без интернета.</p>
          <div className="fin-cta">
            <a className="btn btn-primary btn-lg" href="/game">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4.5v11l9-5.5z" fill="currentColor" /></svg>
              Играть
            </a>
            <a className="btn btn-ghost btn-lg" href="/roadmap">Дорожная карта →</a>
          </div>
        </div>
      </section>
      <footer className="fin-foot">
        <div className="wrap fin-foot-grid">
          <div>
            <b className="fin-brand">Ауыл құпиясы</b>
            <p>Команда shreders · Órleu Hack 2026. Детектив по читательской грамотности для 7–9 классов.</p>
          </div>
          <div className="fin-links">
            <a href="/game">Игра</a>
            <a href="/features#teacher">Учителю</a>
            <a href="/features#parents">Родителям</a>
            <a href="/roadmap">Дорожная карта</a>
          </div>
          <div className="fin-honest">
            <p>
              Честно о цифрах: всё, что помечено <span className="demo-badge">демо</span>, — условные данные для показа интерфейса.
              Статистика PISA — OECD, PISA 2022 Results, Country Note: Kazakhstan.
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
