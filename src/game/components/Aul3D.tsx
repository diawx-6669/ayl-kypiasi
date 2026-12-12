import { useEffect, useRef, useState } from 'react';
import { Check, LockKeyhole, Minus, Plus, RotateCcw } from 'lucide-react';
import { type AulScene } from '../../site3/AulScene';
import { type Layout } from '../../shared/settlement';
import { CompassRose, ModelIcon } from './VillageMarks';

export type Pin = {
  id: string; poi: string; label: string; state: 'locked'|'done'|'open'|'empty'|'built';
  number: number; x: number; y: number;
};

type MapProps = {
  pins: Pin[]; layout: Layout; preview: number | null; active: string;
  kk: boolean; focus: string | null; flying: boolean; onPick:(id:string)=>void;
  onReset:()=>void;
};
const TINT = { open:'#c8202b', done:'#f0f6ff', locked:'#bccde1', empty:'#a9d4ff', built:'#f0f6ff' };

/** One interactive map for both Three.js and its reduced-cost SVG alternative.
 * The accessible side list stays available even when rotating pins overlap. */
export function Aul3D({pins,layout,preview,active,kk,focus,flying,onPick,onReset}:MapProps) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const labels=useRef<HTMLDivElement>(null);
  const compass=useRef<HTMLDivElement>(null);
  const scene=useRef<AulScene|null>(null);
  const [flat,setFlat]=useState(false);
  const [failed,setFailed]=useState(false);
  const [ready,setReady]=useState(false);
  const [guide,setGuide]=useState(true);
  const onPickRef=useRef(onPick);
  onPickRef.current=onPick;
  const building = pins[0]?.id.startsWith("plot_");
  const useFlat = flat || failed;
  const [motion]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(()=>{
    if (useFlat || !canvas.current) return;
    let alive=true;
    let engine:AulScene | undefined;
    const element=canvas.current;
    const fallback=()=>{if(alive){setFailed(true);setReady(false);}};
    element.addEventListener('webglcontextlost',fallback);
    import('../../site3/AulScene').then(async ({AulScene})=>{
      if (!alive) return;
      const s=new AulScene(element,{mode:'game'});
      engine=s;
      scene.current=s;
      s.onPick=id=>onPickRef.current(id);
      await s.load('/models/aul.glb');
      if (!alive) return;
      s.onFrame=sc=>{
        if (!labels.current) return;
        const children=labels.current.children as HTMLCollectionOf<HTMLButtonElement>;
        const width=element.clientWidth, height=element.clientHeight;
        const placed:{x:number;y:number}[]=[];
        // Preserve the selected location, then prioritize unlocked cases over locked ones.
        for (let priority=0; priority<3;priority++) {
          for (let i=0; i<children.length; i++) {
            const el=children[i];
            if (Number(el.dataset.rank)!==priority) continue;
            const p=sc.project(el.dataset.poi!,width,height);
            const hide = !p?.visible || p.x<17 || p.x>width-17 || p.y<37 || p.y>height+10 ||
              placed.some(pos=>Math.abs(pos.x-p.x)<38 && Math.abs(pos.y-p.y)<40);
            if (!p || hide) { if (!el.hidden) el.hidden=true;continue; }
            placed.push(p);
            if (el.hidden) el.hidden=false;
            el.style.transform = 'translate3d('+Math.round(p.x)+'px,'+Math.round(p.y)+'px,0) translate(-50%,-87%)';
            const hover = sc.hovered===el.dataset.id;
            if (el.classList.contains('is-hovered')!==hover) el.classList.toggle('is-hovered',hover);
          }
        }
        if (compass.current) compass.current.style.transform='rotate('+(-sc.controls!.getAzimuthalAngle())+'rad)';
      };
      s.start();
      setReady(true);
    }).catch(fallback);
    return ()=>{
      alive=false;
      element.removeEventListener('webglcontextlost',fallback);
      engine?.dispose();
      scene.current=null;
    };
  },[useFlat]);

  useEffect(()=>{
    if(!ready || !scene.current) return;
    scene.current.setMarkers(pins.map(p=>({id:p.id,poi:p.poi,color:TINT[p.state],locked:p.state==='locked'})));
  },[ready,pins]);
  useEffect(()=>{
    if (ready) scene.current?.setBuildings(layout,preview);
  },[ready,layout,preview]);
  useEffect(()=>{
    if(!ready) return;
    if(flying && focus) scene.current?.dive(focus);
    else scene.current?.focus(focus);
  },[ready,focus,flying]);
  useEffect(()=>{
    if (!ready && !useFlat) return;
    const timer=window.setTimeout(()=>setGuide(false),7200);
    return ()=>clearTimeout(timer);
  },[ready,useFlat]);
  const reset=()=>{onReset();scene.current?.focus(null);};
  const hint=building
    ? (kk?'Учаске таңдап, ғимаратты орналастыр.':'Выбери участок и поставь здание.')
    : (kk?'Белгіні басып, істі таңда.':'Нажми на метку, чтобы выбрать дело.');

  return <section className={'aq-stage'+(useFlat?' is-flat':'')+(flying?' is-flying':'')} aria-label={kk?'Көктал картасы':'Карта аула Көктал'}>
    {useFlat ? <div className="aq-flat" aria-hidden="true">
      <svg viewBox="0 0 1000 720" preserveAspectRatio="none" fill="none">
        <path d="M0 458Q231 523 458 445T1000 424" stroke="var(--ice)" strokeOpacity=".32" strokeWidth="22"/>
        <path d="M0 456Q231 521 458 443T1000 422" stroke="var(--ice)" strokeOpacity=".62" strokeWidth="2"/>
        <path d="M0 387 1000 387M397 385L347 211M659 387 659 482 545 720M127 389 114 174 604 87 856 230M127 389l50 170 300 71 328-22" stroke="currentColor" strokeDasharray="6 9" strokeWidth="4"/>
      </svg>
    </div>:<canvas ref={canvas} aria-label={kk?'Ауылды бұру үшін саусағыңды жылжыт':'Вращай аул пальцем или мышью'} onPointerDown={()=>setGuide(false)}/>}
    <div key={useFlat ? 'plan' : 'orbit'} ref={labels} className="aq-pins" data-ready={ready||useFlat}>
      {pins.map(p=><button key={p.id} data-id={p.id} data-poi={p.poi} data-rank={p.id===active ? 0 : p.state==='locked'?2:1}
        data-testid={building?'plot-pin-'+p.number:'map-node-'+p.number}
        type="button" aria-label={p.label} data-state={p.state} aria-pressed={p.id===active}
        onClick={()=>{setGuide(false);onPick(p.id);}}
        style={useFlat?{left:p.x+'%',top:p.y+'%'}:undefined}>
        <span className="aq-pin-body">
          <svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 46Q18 43 8 33C-8 16 5 2 20 2s28 14 12 31Z" fill="currentColor" stroke="var(--night)" strokeWidth="1.4"/></svg>
          <b>{p.state==='locked'?<LockKeyhole size={13}/>:p.state==='done'?<Check size={16}/>:p.state==='empty'?<Plus size={15}/>:p.number}</b>
        </span>
        {useFlat && building && layout[p.number-1] && <ModelIcon kind={layout[p.number-1]!.kind}/>}
      </button>)}
    </div>
    {!useFlat && !ready && <div className="aq-loading" role="status"><CompassRose loading/>{kk?'Көктал жүктелуде':'Открываем Көктал'}</div>}
    <div className="aq-map-tools">
      {!useFlat && <>
        <button type="button" title={kk?'Бүкіл ауыл':'Весь аул'} aria-label={kk?'Бүкіл ауыл':'Весь аул'} onClick={reset}><div ref={compass}><CompassRose/></div></button>
        <button type="button" aria-label={kk?'Жақындату':'Приблизить'} onClick={()=>scene.current?.zoom(.75)}><Plus size={18}/></button>
        <button type="button" aria-label={kk?'Алыстату':'Отдалить'} onClick={()=>scene.current?.zoom(1.32)}><Minus size={18}/></button>
      </>}
      {!failed && <button type="button" aria-label={useFlat?'3D':'2D'} onClick={()=>{setReady(false);setFlat(!flat);}}>{useFlat?'3D':'2D'}</button>}
      {failed && <button type="button" aria-label={kk?'3D режимін қайталау':'Повторить загрузку 3D'} onClick={()=>setFailed(false)}><RotateCcw size={16}/></button>}
    </div>
    {(ready||useFlat) && (guide||building) && <div className="aq-map-guide">
      {motion && !useFlat && !building && <span>{kk?'Ауылды саусағыңмен бұр.':'Поверни аул пальцем или мышью.'} </span>}{hint}
    </div>}
    <div className="aq-dive" aria-hidden="true" />
  </section>;
}
