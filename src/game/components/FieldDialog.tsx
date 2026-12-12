import { say } from '../data/copy';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { type Lead } from '../data/leads';
import { correctProof, LEAD_REWARD } from '../engine/village';
import { playError, playPuzzleSolved } from '../utils/soundFx';

export function FieldDialog({title, tag, close, kk, children}:{
  title:string; tag:string; close:()=>void; kk:boolean; children:ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const el=ref.current!;
    el.showModal();
    return ()=> el.close();
  },[]);
  return <dialog ref={ref} className="aq-dialog" aria-labelledby="aq-title" onCancel={close}
    onClick={e=>{if(e.target===ref.current) close();}}>
    <div className="aq-dialog-body">
      <header><div><span>{tag}</span><h2 id="aq-title">{title}</h2></div>
        <button className="aq-round" aria-label={say("Закрыть")} onClick={close}><X size={20}/></button>
      </header>
      {children}
    </div>
  </dialog>;
}

export function FieldCase({lead,done,kk,muted,close,finish}: {
  lead:Lead; done:boolean; kk:boolean; muted:boolean; close:()=>void;
  finish:(lead:Lead,answer:number,evidence:number[])=>void;
}) {
  const [proof,setProof]=useState<number[]>([]);
  const [answer,setAnswer]=useState<number|null>(null);
  const [status,setStatus]=useState<'new'|'again'|'ok'>('new');
  const result=useRef<HTMLDivElement>(null);
  function check(){
    if(answer===null || proof.length!==2) return;
    if (correctProof(lead,answer,proof)) {
      playPuzzleSolved(muted);
      setStatus('ok');
      finish(lead,answer,proof);
    } else {
      playError(muted);
      setStatus('again');
    }
    requestAnimationFrame(()=>result.current?.scrollIntoView({block:'nearest'}));
  }
  return <FieldDialog title={lead.title} tag={(say("Малое дело"))+' · '+(done?(say("Раскрыто")):'+'+LEAD_REWARD)} kk={kk} close={close}>
    <p>{say("Выбери два источника, которые вместе доказывают ответ.")} <b>{proof.length}/2</b></p>
    <div className="aq-notes">{lead.notes.map(([label,text],i)=><button type="button" key={i}
      aria-pressed={proof.includes(i)} data-evidence={i} onClick={()=>{
        setStatus('new');
        setProof(proof.includes(i) ? proof.filter(x=>x!==i) : [...proof.slice(-1),i]);
      }}><b>{label}{proof.includes(i) && <Check size={16}/>}</b>{text}</button>)}</div>
    <h3>{lead.question}</h3>
    <div className="aq-answers">{lead.answers.map((text,i)=><button type="button" key={i} data-answer={i} aria-pressed={answer===i} onClick={()=>{setAnswer(i);setStatus('new');}}>{text}</button>)}</div>
    <div ref={result} role="status">{status!=='new' && <p className="aq-explain">{status==='ok'?lead.reason:lead.hint}</p>}</div>
    {status==='ok'?<button type="button" className="aq-btn aq-main" onClick={close}>{say("Вернуться в аул")}</button>:
      <button type="button" className="aq-btn aq-main" data-testid="verify-lead" disabled={answer===null||proof.length!==2} onClick={check}>{say("Проверить версию")}</button>}
  </FieldDialog>;
}
