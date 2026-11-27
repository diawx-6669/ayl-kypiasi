import { useEffect, useState } from 'react';
import { getNetMode, isEffectivelyOffline, onNetChange, setNetMode, type NetMode } from '../../shared/net';
import './offline.css';

type Check = { t: string; d: string; status: 'live' | 'next' };
const CHECKS: Check[] = [
  { t: 'Сайт и игра открываются из кеша', d: 'Service Worker сохраняет всё приложение после первого открытия.', status: 'live' },
  { t: 'Дела и документы — внутри приложения', d: '0 запросов в сеть, чтобы прочитать дело и ответить.', status: 'live' },
  { t: 'Прогресс сохраняется на телефоне', d: 'Улики, навыки, серия дней — в памяти устройства.', status: 'live' },
  { t: 'Панель учителя считает на устройстве', d: 'Навыки «Глаз / Ум / Чутьё» без сервера.', status: 'live' },
  { t: 'ИИ-свидетель отвечает из дела', d: 'Без сети — заготовленные ответы, с сетью — Claude.', status: 'live' },
  { t: 'Синхронизация класса, когда появится связь', d: 'Очередь отправки на сервер — следующий шаг пилота.', status: 'next' },
];

export default function OfflineProof() {
  const [mode, setMode] = useState<NetMode>(getNetMode());
  const [off, setOff] = useState(isEffectivelyOffline());
  const [sw, setSw] = useState<'yes' | 'no' | 'dev'>('no');
  const [storageOk, setStorageOk] = useState(false);

  useEffect(
    () =>
      onNetChange((m) => {
        setMode(m);
        setOff(isEffectivelyOffline());
      }),
    []
  );
  useEffect(() => {
    if (import.meta.env.DEV) setSw('dev');
    else if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(() => setSw('yes')).catch(() => {});
    try {
      localStorage.setItem('auyl_probe', '1');
      setStorageOk(localStorage.getItem('auyl_probe') === '1');
    } catch {
      setStorageOk(false);
    }
  }, []);

  return (
    <section id="offline" className={`sec sec--night off ${off ? 'is-off' : ''} ${mode === '2g' ? 'is-2g' : ''}`}>
      <div className="wrap off-grid">
        <div>
          <span className="eyebrow">Без интернета — по-настоящему</span>
          <h2 className="h2">
            Выключите интернет. <em>Ничего не сломается.</em>
          </h2>
          <p className="lede">
            В аульной школе связь бывает раз в день и через 2G. Поэтому игра после первого открытия живёт в телефоне ученика целиком.
            Проверьте сами — переключатель работает на всём сайте и в игре.
          </p>
          <div className="off-switch" role="radiogroup" aria-label="Симуляция сети">
            {(['online', '2g', 'offline'] as NetMode[]).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} className={mode === m ? 'is-on' : ''} onClick={() => setNetMode(m)}>
                {m === 'online' ? 'Онлайн' : m === '2g' ? 'Медленный 2G' : 'Выключить интернет'}
              </button>
            ))}
          </div>
          <a className="btn btn-primary off-try" href="/game">
            Открыть игру {off ? 'без интернета' : ''}
            <svg className="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
          <p className="off-real mono">
            Service Worker: {sw === 'yes' ? 'установлен ✓' : sw === 'dev' ? 'включается в продакшн-сборке' : 'установится при первом открытии'} · память устройства:{' '}
            {storageOk ? 'доступна ✓' : 'недоступна (приватный режим)'}
          </p>
        </div>

        <div className="off-right">
          <div className="off-phone" aria-hidden="true">
            <div className="off-notch" />
            <div className="off-status mono">
              <span>9:41</span>
              <span className="off-sig">
                <i /><i /><i /><i />
                <b>{off ? 'нет сети' : mode === '2g' ? '2G' : 'LTE'}</b>
              </span>
            </div>
            <div className="off-screen">
              <div className="off-app-bar">
                <span>Ауыл құпиясы</span>
                <span className="off-pill">{off ? 'офлайн' : 'онлайн'}</span>
              </div>
              <div className="off-doc">
                <span className="mono">Расписание №12</span>
                <p>Вечерний <mark>17:40 → 18:15</mark></p>
              </div>
              <div className="off-doc">
                <span className="mono">Объяснительная</span>
                <p>«В <mark>17:30</mark> я был в райцентре»</p>
              </div>
              <div className="off-saved">✓ Улика сохранена на телефоне</div>
              <div className="off-progress">
                <span>Дело №1 · шаг 4 из 7</span>
                <i><b /></i>
              </div>
            </div>
            <div className="off-cloud">
              <svg viewBox="0 0 64 40"><path d="M18 34h30a10 10 0 0 0 0-20 14 14 0 0 0-27-3A11 11 0 0 0 18 34z" fill="none" stroke="currentColor" strokeWidth="3" /><path className="off-cloud-x" d="M24 8 44 34" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /></svg>
            </div>
          </div>

          <ul className="off-checks">
            {CHECKS.map((c, i) => (
              <li key={i} className={c.status === 'next' ? 'is-next' : ''} style={{ transitionDelay: `${i * 90}ms` }}>
                <span className="off-tick" aria-hidden="true">{c.status === 'next' ? '→' : '✓'}</span>
                <div>
                  <b>{c.t}</b>
                  <span>{c.d}</span>
                </div>
                <span className={`chip ${c.status === 'next' ? 'chip--next' : 'chip--live'}`}>{c.status === 'next' ? 'следующий шаг' : 'работает'}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
