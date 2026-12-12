import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Code2, Coins, Hammer, LockKeyhole, MapPin, RotateCw, Snowflake, Undo2 } from 'lucide-react';
import type { PlayerSaveData } from '../types/game';
import { DESIGNS, KINDS, POIS, PLOTS, type Building, type Design } from '../../shared/settlement';
import { SEASON_CASES, VILLAGE_LOCATIONS } from '../data/cases';
import { localizedLead, type Lead } from '../data/leads';
import { balance, isUnlocked, readVillage, solvedCases, value, CASE_REWARD, LEAD_REWARD, UPGRADE_PRICE } from '../engine/village';
import { playClick, playLevelEnter, playPuzzleSolved } from '../utils/soundFx';
import { Aul3D, type Pin } from './Aul3D';
import { ModelIcon, Ornament } from './VillageMarks';
import { FieldCase } from './FieldDialog';

interface Props {
  saveData: PlayerSaveData;
  demo: boolean;
  onSelectCase: (caseId: string) => void;
  onOpenSecret: () => void;
  onToggleDemo: () => void;
  onBuild: (idx:number,building:Building|null)=>void;
  onFinishLead: (lead:Lead,answer:number,proof:number[])=>void;
}
const FIRST = { kind:'yurt', turn:0, upgraded:false } as const;
const kkTitles=['Мектеп жөндеуіне жиналған ақша','Жалған кесте','Жоғалған су'];
const flatPlaces=[[41,36],[65,65],[18,83],[15,57],[27,38],[82,34],[13,27],[77,52],[47,17]];
const flatPlots=[[31,80],[49,85],[77,78],[16,51],[45,51],[65,30]];

export function VillageMap({saveData,demo,onToggleDemo,onBuild,onFinishLead,onSelectCase,onOpenSecret}: Props) {
  const kk=saveData.language==='kk';
  const t=(ru:string,kz:string)=>kk?kz:ru;
  const village=useMemo(()=>readVillage(saveData),[saveData]);
  const coins=balance(saveData);
  const count=solvedCases(saveData);
  const [builder,setBuilder]=useState(false);
  const [idx,setIdx]=useState(0);
  const [draft,setDraft]=useState<Building>(village.structures[0]||FIRST);
  const [message,setMessage]=useState('');
  const [choice,setChoice]=useState(saveData.currentCaseId);
  const [focus,setFocus]=useState<string|null>(null);
  const [field,setField]=useState<Lead|null>(null);
  const [flying,setFlying]=useState(false);
  const timer=useRef<number>(0);
  const list=useRef<HTMLDivElement>(null);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  useEffect(()=>{
    setField(null); setMessage(''); setFlying(false); clearTimeout(timer.current);
    setDraft(village.structures[idx]||FIRST);
  },[demo]);
  const locations=useMemo(()=>VILLAGE_LOCATIONS.map((site,i)=>{
    const story=SEASON_CASES.find(c=>c.id===site.caseId);
    const lead=localizedLead(site.id,kk);
    const title=lead?.title || (kk?kkTitles[i]:story?.title) || site.name;
    const locked=!!lead && !isUnlocked(saveData,lead,demo);
    const done=lead ? village.leads.includes(site.id) : saveData.completedCases.includes(site.caseId);
    const label=kk?site.nameKk:site.name;
    const pin:Pin={ id:site.caseId, poi:POIS[site.id], label, number:i+1,
      state:done?'done':locked?'locked':'open',x:flatPlaces[i][0],y:flatPlaces[i][1] };
    return {site,story,lead,title,locked,done,label,pin};
  }),[saveData,kk,demo,village]);
  const pins=useMemo<Pin[]>(()=>builder?PLOTS.map((lot,i)=>({
    id:'plot_'+i, poi:'plot_'+i, label:kk?lot.kk:lot.name, number:i+1,
    state:village.structures[i]?'built':'empty',x:flatPlots[i][0],y:flatPlots[i][1],
  })):locations.map(l=>l.pin),[builder,village,locations,kk]);
  const selected=locations.find(x=>x.site.caseId===choice)||locations[0];
  const current=village.structures[idx];
  const unchanged=current && current.kind===draft.kind && current.turn===draft.turn && current.upgraded===draft.upgraded;
  const price=value(draft)-value(current);
  const cost=demo ? 0 : price;
  const layout=useMemo(()=>builder&&!unchanged ? {...village.structures,[idx]:draft} : village.structures,[builder,idx,draft,village,unchanged]);
  const choosePlot=(i:number)=>{
    setIdx(i);setDraft(village.structures[i]||FIRST);setMessage('');
    setFocus('plot_'+i);
  };
  const changeKind=(kind:Design)=>{
    if (kind !== draft.kind) setDraft(current?.kind===kind?current:{kind,upgraded:false,turn:draft.turn});
    setMessage('');
  };
  const pick=(id:string)=>{
    if(flying)return;
    playClick(saveData.soundMuted);
    if(builder){choosePlot(Number(id.split('_')[1]));return;}
    setChoice(id);
    const target=locations.find(x=>x.site.caseId===id)!;
    setFocus(target.pin.poi);
    const row=list.current?.querySelector<HTMLElement>('[data-location="'+id+'"]');
    if(row && list.current){
      const strip=list.current;
      if(strip.scrollWidth>strip.clientWidth) strip.scrollLeft=row.offsetLeft-strip.offsetLeft-8;
      else strip.scrollTop=row.offsetTop-strip.offsetTop-strip.clientHeight/2+row.clientHeight/2;
    }
  };
  const enter=()=>{
    if (selected.locked || flying) return;
    playLevelEnter(saveData.soundMuted);
    if (selected.lead) { setField(selected.lead);return; }
    setFocus(selected.pin.poi);setFlying(true);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current=window.setTimeout(()=>onSelectCase(selected.site.caseId),reduced?0:620);
  };
  const setTab=(next:boolean)=>{
    if(flying) return;
    playClick(saveData.soundMuted);
    setBuilder(next);setMessage('');
    if(next) choosePlot(idx);
    else setFocus('');
  };
  const commit=(newBuilding:Building|null)=>{
    if(newBuilding && (cost>coins&&!demo || (!demo && count<DESIGNS[newBuilding.kind].cases))) return;
    onBuild(idx,newBuilding);
    playPuzzleSolved(saveData.soundMuted);
    if (!newBuilding) setDraft(FIRST);
    setMessage(demo ? t('Только в песочнице', 'Тек сынақ режимінде')
      : newBuilding ? t('Сохранено в ауле', 'Ауылда сақталды') : t('Участок свободен', 'Учаске бос'));
  };
  const requirement=(n:number)=>t('Нужно основных дел: '+n,'Қажетті негізгі іс саны: '+n);
  const known=locations.filter(x=>x.done).length;
  const cold=!selected.done && saveData.coldCases?.[selected.site.caseId];
  return <div className="aq-map" data-mode={builder?'build':'cases'}>
    <div className="aq-map-head">
      <h1>Көктал <Ornament/></h1>
      <div className="aq-mode" aria-label={t('Режим карты','Карта режимі')}>
        <button type="button" data-testid="cases-tab" aria-pressed={!builder} onClick={()=>setTab(false)}><MapPin size={16}/>{t('Дела','Істер')}</button>
        <button type="button" data-testid="build-tab" aria-pressed={builder} onClick={()=>setTab(true)}><Hammer size={16}/>{t('Строить','Құрылыс')}</button>
      </div>
      <button type="button" data-testid="developer" aria-pressed={demo} className="aq-developer" onClick={onToggleDemo}>
        <Code2 size={16}/>{demo?t('Выйти','Шығу'):t('Разработчик','Әзірлеуші')}
      </button>
    </div>

    <div className="aq-workspace">
      <Aul3D pins={pins} layout={layout} preview={builder&&!unchanged ? idx : null}
        active={builder?'plot_'+idx:choice} focus={focus} kk={kk} flying={flying} onPick={pick} onReset={()=>setFocus(null)}/>
      {builder?<aside key="builder" className="aq-side aq-builder">
        <div className="aq-side-title"><b>{t('Участок','Учаске')} {idx+1} · {kk?PLOTS[idx].kk:PLOTS[idx].name}</b><span><Coins size={15}/>{demo?'∞':coins}</span></div>
        <div className="aq-lots">{PLOTS.map((p,i)=><button type="button" data-plot={i} key={p.name} aria-label={(kk?p.kk:p.name)+' '+(i+1)} aria-pressed={idx===i} onClick={()=>choosePlot(i)}>{i+1}{village.structures[i] && <i/>}</button>)}</div>
        <div className="aq-types">{KINDS.map(kind=>{
          const d=DESIGNS[kind];
          const locked=!demo && count<d.cases;
          return <button type="button" key={kind} aria-pressed={draft.kind===kind} data-design={kind} disabled={locked} onClick={()=>changeKind(kind)}>
            <ModelIcon kind={kind}/><b>{kk?d.kk:d.name}</b>
            <small>{locked?<><LockKeyhole size={11}/>{d.cases} {t(d.cases===1?'дело':'дела','іс')}</>:demo?t('Бесплатно','Тегін'):<><Coins size={12}/>{d.cost}</>}</small>
          </button>;
        })}</div>
        <div className="aq-mods">
          <button type="button" data-testid="rotate" onClick={()=>{setDraft({...draft,turn:(draft.turn+1)%4});setMessage('');}}><RotateCw size={15}/>{t('Повернуть','Бұру')} · {90*draft.turn}°</button>
          <button type="button" aria-pressed={draft.upgraded} data-testid="upgrade" onClick={()=>{setDraft({...draft,upgraded:!draft.upgraded});setMessage('');}}>
            {draft.upgraded && <Check size={13}/>}{t('Свет и двор','Аула мен шам')}{!demo && ' +'+UPGRADE_PRICE}
          </button>
        </div>
        <div className="aq-trade">
          <button type="button" className="aq-btn aq-main" data-testid="confirm-build" onClick={()=>commit(draft)} disabled={!!unchanged||(!demo&&cost>coins)}>
            {unchanged?<><Check size={16}/>{t('Построено','Салынды')}</>:!demo&&cost>coins?t('Не хватает ','Жетіспейді: ')+(cost-coins):<>
              {current?t('Применить','Өзгерту'):t('Построить','Салу')}{cost!==0 && <span>{cost<0?'+':''}{Math.abs(cost)} <Coins size={14}/></span>}
            </>}
          </button>
          {current && <button type="button" className="aq-remove" data-testid="demolish" onClick={()=>commit(null)}><Undo2 size={14}/>{t('Убрать','Алу')}{!demo && ' +'+value(current)}</button>}
        </div>
        <p className="aq-note" role="status">{message || (demo
          ? t('Изменения видны только до выхода из режима.','Өзгерістер осы режимнен шыққанға дейін сақталады.')
          :t('За основное дело +150, за малое +60. При замене возвращается вся стоимость.','Негізгі іс үшін +150, шағын іс үшін +60. Ауыстырғанда толық құны қайтарылады.'))}</p>
      </aside>:<aside key="cases" className="aq-side aq-cases">
        <div className="aq-side-title"><b>{t('Места аула','Ауыл нысандары')}</b><span>{known} / {locations.length}</span></div>
        <div className="aq-directory" ref={list}>
          {locations.map(x=><button type="button" key={x.site.id} aria-pressed={x===selected} data-location={x.site.caseId}
            data-testid={saveData.coldCases?.[x.site.caseId]?'cold-case-card':undefined}
            onClick={()=>pick(x.site.caseId)}>
            <i>{String(x.site.caseNumber).padStart(2,'0')}</i><b>{x.label}</b>
            {x.locked?<LockKeyhole size={13}/>:x.done?<Check size={14}/>:saveData.coldCases?.[x.site.caseId]?<Snowflake size={14}/>:<ArrowRight size={14}/>}
          </button>)}
        </div>
        <article className="aq-summary" key={choice}>
          <div><span>{selected.story?t('Основное дело','Негізгі іс'):t('Малое дело','Шағын іс')} · {selected.site.caseNumber}</span>
            <span>{selected.done?t('Раскрыто','Ашылды'):cold?t('Холодное','Кейінге қалды'):'+'+(selected.story?CASE_REWARD:LEAD_REWARD)}</span></div>
          <h2>{selected.title}</h2>
          <button type="button" data-testid="open-location" className="aq-btn aq-main" onClick={enter} disabled={selected.locked||flying}>
            {selected.locked?<><LockKeyhole size={15}/>{requirement(selected.lead!.after)}</>:<>{t('Открыть дело','Істі ашу')}<ArrowRight size={16}/></>}
          </button>
        </article>
        {saveData.secretB04?.unlocked && <button className="aq-secret" data-testid="map-secret-b04" type="button" onClick={onOpenSecret}>{t('Тайна «Б-04»','«Б-04» құпиясы')}{saveData.secretB04.solved?<Check size={16}/>:<ArrowRight size={16}/>}</button>}
      </aside>}
    </div>
    {field && <FieldCase kk={kk} lead={field} done={village.leads.includes(field.site)} muted={saveData.soundMuted} finish={onFinishLead} close={()=>setField(null)}/>}
  </div>;
}
