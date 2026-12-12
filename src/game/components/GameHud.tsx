import { useEffect, useRef, useState } from 'react';
import { Archive, BookOpenCheck, Code2, Coins, GraduationCap, HelpCircle, Map, Menu, RotateCcw, X, ArrowUpRight, ChevronLeft } from 'lucide-react';
import type { AppScreen, PlayerSaveData } from '../types/game';
import { UI_TEXT } from '../data/i18n';
import { playClick } from '../utils/soundFx';
import { NetToggle } from '../../shared/SiteBar';
import { balance } from '../engine/village';
import { Pulse } from './VillageMarks';

interface GameHudProps {
  saveData: PlayerSaveData;
  activeScreen: AppScreen;
  activeCaseNumber: number;
  demo: boolean;
  onToggleDemo: () => void;
  onNavigate: (screen: AppScreen) => void;
  onToggleMute: () => void;
  onOpenHelp: () => void;
  onOpenReset: () => void;
  onBackToTitle: () => void;
}

export function GameHud({saveData,activeScreen,activeCaseNumber,demo,onToggleDemo,onNavigate,onToggleMute,onOpenHelp,onOpenReset,onBackToTitle}: GameHudProps) {
  const t = UI_TEXT[saveData.language];
  const kk = saveData.language==='kk';
  const [open,setOpen] = useState(false);
  const button=useRef<HTMLButtonElement>(null);
  const tools=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if (!open) return;
    const key=(e:KeyboardEvent)=>{if (e.key==='Escape') { setOpen(false);button.current?.focus(); }};
    const outside=(e:PointerEvent)=>{if (!tools.current?.contains(e.target as Node)) setOpen(false);};
    document.addEventListener('keydown',key);
    document.addEventListener('pointerdown',outside);
    return ()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);};
  },[open]);
  const routes = [
    { id:'map', text:t.nav.map, icon:Map },
    { id:'investigation', text:t.nav.investigation+' '+activeCaseNumber, icon:BookOpenCheck },
    { id:'archive', text:t.nav.archive, icon:Archive },
    { id:'teacher', text:t.nav.teacher, icon:GraduationCap },
  ] as const;
  const run=(action:()=>void)=>{ setOpen(false);playClick(saveData.soundMuted);action(); };
  return <header className="aq-hud">
    <button className="aq-brand" type="button" aria-label={kk?'Басты экран':'На стартовый экран'} onClick={()=>run(onBackToTitle)}>
      <ChevronLeft size={16}/><span>Ауыл <em>құпиясы</em></span>
    </button>
    <nav aria-label={kk?'Ойын мәзірі':'Главное меню'}>
      {routes.map(({id, text, icon:Icon})=><button key={id} type="button" data-route={id} aria-current={activeScreen===id?'page':undefined} onClick={()=>run(()=>onNavigate(id))}><Icon size={17}/><span>{text}</span></button>)}
    </nav>
    <div className="aq-hud-end">
      <button type="button" className="aq-wallet" aria-label={(kk?'Теңге: ':'Монеты: ')+(demo?'∞':balance(saveData))} data-testid="wallet" onClick={()=>run(()=>onNavigate('map'))}><Coins size={16}/>{demo?'∞':balance(saveData)}</button>
      <button className="aq-round" type="button" aria-pressed={!saveData.soundMuted} aria-label={saveData.soundMuted ? (kk?'Дыбысты қосу':'Включить звук') : (kk?'Дыбысты өшіру':'Выключить звук')} onClick={onToggleMute}><Pulse muted={saveData.soundMuted}/></button>
      <button type="button" data-testid="hud-help-button" aria-label={kk?'Ойын ережелері':'Как играть: правила и шаги'} className="aq-round aq-help" onClick={()=>run(onOpenHelp)}><HelpCircle size={18}/></button>
      <div ref={tools} className="aq-options">
        <button ref={button} className="aq-round" type="button" aria-label={kk?'Мәзір':'Меню игры'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X size={20}/>:<Menu size={20}/>}</button>
        {open && <div className="aq-panel">
          <strong>{saveData.playerName}</strong>
          <p>{saveData.xp} XP · {t.streakLabel} {saveData.streakCount} {t.streakDaysSuffix}</p>
          <div className="aq-skills">{(['eye','mind','intuition'] as const).map(s=><span key={s}>{t.skills[s]} <b>{saveData.skills[s]}</b></span>)}</div>
          <button type="button" onClick={()=>run(onOpenHelp)}><HelpCircle size={17}/>{kk?'Ойын ережелері':'Как играть'}</button>
          <button type="button" data-testid="hud-developer" aria-pressed={demo} onClick={()=>run(onToggleDemo)}><Code2 size={17}/>{demo?(kk?'Ойынға оралу':'Вернуться в игру'):(kk?'Әзірлеуші режимі':'Режим разработчика')}</button>
          <NetToggle compact/>
          {!demo && <button type="button" data-testid="hud-reset-button" onClick={()=>run(onOpenReset)}><RotateCcw size={16}/>{kk?'Ойынды қайта бастау':'Начать заново'}</button>}
          <a href="/"><ArrowUpRight size={16}/>{kk?'Сайтқа':'На сайт'}</a>
        </div>}
      </div>
    </div>
    {demo && <button type="button" className="aq-demo" onClick={onToggleDemo}><Code2 size={15}/>{kk?'Әзірлеуші режимі · Ойынға оралу':'Режим разработчика · Вернуться в игру'}<X size={14}/></button>}
  </header>;
}
