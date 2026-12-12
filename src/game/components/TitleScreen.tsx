import { say } from '../data/copy';
import { LanguageSelector, withLocale } from '../../shared/locale';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Map, RotateCcw } from 'lucide-react';
import type { Language } from '../types/game';
import type { Layout } from '../../shared/settlement';
import { UI_TEXT } from '../data/i18n';
import { playClick } from '../utils/soundFx';
import { Ornament, Pulse } from './VillageMarks';

interface TitleScreenProps {
  playerName: string;
  language: Language;
  hasExistingProgress: boolean;
  soundMuted: boolean;
  structures: Layout;
  onStart: (name: string, map?: boolean) => void;
  onOpenReset: () => void;
  onToggleMute: () => void;
}

export function TitleScreen({playerName, language, hasExistingProgress, soundMuted, onStart,
  onOpenReset, onToggleMute, structures}: TitleScreenProps) {
  const [name, setName] = useState(playerName);
  const t = UI_TEXT[language];
  const kk = language === 'kk';
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const initial = useRef(structures);
  useEffect(() => {
    let alive = true;
    let stop = () => {};
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    import('../../site3/AulScene').then(async ({ AulScene }) => {
      if (!alive || !canvas.current) return;
      const scene = new AulScene(canvas.current, { mode:'site', thread:false });
      scene.heroShift = -.205;
      stop = () => scene.dispose();
      await scene.load('/models/aul.glb');
      if (!alive) return;
      scene.setBuildings(initial.current);
      scene.start();
      setReady(true);
    }).catch(() => stop());
    return () => { alive=false; stop(); };
  }, []);

  function start(map = false) {
    playClick(soundMuted);
    onStart(name.trim() || say("Алихан"), map);
  }
  return <main className="aq-landing native-scroll" lang={language}>
    <div className={'aq-landscape' + (ready ? ' ready' : '')} aria-hidden="true">
      <img src="/motion/koktal.svg" alt="" />
      <canvas ref={canvas} />
    </div>
    <header className="aq-titlebar">
      <a href={withLocale("/")} className="aq-return"><ArrowRight size={15}/>{say("На сайт")}</a>
      <LanguageSelector/>
      <button className="aq-round" type="button" onClick={onToggleMute} aria-label={soundMuted?(say("Включить звук")):(say("Выключить звук"))} aria-pressed={!soundMuted}><Pulse muted={soundMuted}/></button>
    </header>
    <section className="aq-intro">
      <div className="aq-kicker"><Ornament/>{say("Көктал · Сезон 01")}</div>
      <h1 aria-label="Ауыл құпиясы"><span>Ауыл</span><em>құпиясы</em>
        <svg viewBox="0 0 370 36" aria-hidden="true">
          <path pathLength={1} d="M4 30C89 32 199 -12 309 14Q350 25 366 5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="365" cy="6" r="5" fill="currentColor"/>
        </svg>
      </h1>
      <p>{say("Сверяй показания, находи улики и докажи свою версию. На награды за дела обустрой свой аул.")}</p>
      <form onSubmit={e=>{e.preventDefault();start();}}>
        <div className="aq-name">
          <label htmlFor="detective-name">{t.yourNameLabel}</label>
          <input id="detective-name" name="detective" maxLength={24} value={name} autoComplete="off" onChange={e=>setName(e.target.value)} placeholder={say("Алихан")} />
        </div>
        <div className="aq-starts">
          <button className="aq-btn aq-main" data-start="true" type="submit">{hasExistingProgress?t.continueGame:t.startGame}<ArrowRight size={18}/></button>
          <button className="aq-btn aq-ghost" data-testid="start-map" type="button" onClick={()=>start(true)}><Map size={18}/>{t.nav.map}</button>
        </div>
      </form>
      {hasExistingProgress && <button className="aq-reset" type="button" onClick={onOpenReset}><RotateCcw size={14}/>{say("Начать заново")}</button>}
    </section>
    <footer className="aq-caption"><span>{say("Детектив о чтении")}</span><span>01 — 09</span></footer>
  </main>;
}
