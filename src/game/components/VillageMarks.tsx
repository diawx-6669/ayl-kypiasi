import type { Design } from '../../shared/settlement';

export function Ornament() {
  return <svg className="aq-ornament" viewBox="0 0 120 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path pathLength={1} d="M1 12h21c6 0 6-8 0-8-8 0-8 16 3 16 15 0 12-16 23-16 11 0 11 16 3 16-7 0-7-9 0-9h6m62 1H98c-6 0-6-8 0-8 8 0 8 16-3 16-15 0-12-16-23-16-11 0-11 16-3 16 7 0 7-9 0-9h-6"/>
    <path d="m60 5 4 7-4 7-4-7Z" fill="currentColor" />
  </svg>;
}

export function Pulse({ muted }: { muted: boolean }) {
  return <svg className="aq-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
    {[6, 12, 18, 10, 5].map((height,i)=><path key={i} d={`M${4+i*4} ${12-height/2}v${height}`} style={{animationDelay: (i*.09)+'s'}} />)}
    {muted && <path d="M3 3l18 18" />}
  </svg>;
}

export function CompassRose({ loading = false }: { loading?: boolean }) {
  return <svg className={'aq-compass' + (loading ? ' aq-compass-load' : '')} viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="24" cy="24" r="20" strokeOpacity=".44"/>
    <circle cx="24" cy="24" r="17" strokeDasharray="1.5 5.18"/>
    <path d="M24 1v6m23 17h-6M24 47v-6M1 24h6" strokeWidth="1.5"/>
    <g className="aq-needle">
      <path d="M24 7l5 17-5-2-5 2z" fill="var(--red)" stroke="var(--red)"/>
      <path d="M24 41l5-17-5 2-5-2z" fill="currentColor" stroke="none"/>
      <circle cx="24" cy="24" r="1.4" fill="currentColor"/>
    </g>
  </svg>;
}

export function ModelIcon({ kind }: { kind: Design }) {
  return <svg viewBox="0 0 80 56" className="aq-blueprint" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 42l34-12 31 12-34 12z" fill="currentColor" opacity=".1"/>
    {kind === 'yurt' ? <>
      <path d="M15 24v16c0 11 50 11 50 0V24" fill="var(--paper-2)"/>
      <path d="M13 24c0-4 14-12 22-15h10c9 3 22 11 22 15 0 8-54 8-54 0Z" fill="var(--ice)"/>
      <ellipse cx="40" cy="9" rx="7" ry="2.6" fill="var(--red)" />
      <path d="M15 33c9 6 41 6 50 0M36 12c-7 4-12 11-12 16m20-16c8 5 11 12 11 16" />
      <path d="M34 48V33h12v15Z" fill="var(--red)" />
    </> : kind === 'garden' ? <>
      {[23,40,57].map((x,i)=><g key={x} transform={`translate(${x} ${i===1 ? 0 : 7})`}>
        <path d="M0 37V14" strokeWidth="3"/>
        <path d="M0 6C-13 10-14 27 0 29 12 27 14 12 0 6Z" fill="var(--ice)" />
        <path d="M0 29V16m-5 2 5 6 5-5" />
      </g>)}
      <path d="M11 37l27 9 29-10M14 33v9m12-5v10m12-6v9m13-13v9m12-13v9" />
    </> : <>
      <path d="m16 23 16-13 17 14v24l-33-7Z" fill="var(--paper-2)"/>
      <path d="M49 24l16-7v23l-16 8Z" fill="var(--ice)"/>
      <path d="m12 24 20-17 20-3 17 15-20 9-17-17-16 14z" fill={kind==='studio'?'var(--ink)':'var(--red)'}/>
      <path d="M25 42V27l9 2v15m7-9v-5m14 6v-6m6 3v-6"/>
      {kind==='studio' && <path d="m15 20-5 6 35 7 4-6zM12 27v14m32-9v16M54 7V1h6v10" fill="var(--red)"/>}
    </>}
  </svg>;
}
