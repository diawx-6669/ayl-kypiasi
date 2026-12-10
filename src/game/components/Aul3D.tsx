import React, { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import type { PlayerSaveData } from '../types/game';
import { SEASON_CASES } from '../data/cases';

/** case → place in the Blender aul */
const CASE_POI: Record<string, { poi: string; label: string }> = {
  case_01_school_funds: { poi: 'poi_school', label: 'Школа' },
  case_02_fake_schedule: { poi: 'poi_bridge', label: 'Мост' },
  case_03_missing_water: { poi: 'poi_spring', label: 'Родник' },
};

type State = 'done' | 'open' | 'locked';

function caseState(save: PlayerSaveData, id: string, idx: number): State {
  void idx;
  return save.completedCases.includes(id) ? 'done' : 'open'; // same rule as the 2D map: every playable case is open
}

const COLOR: Record<State, string> = { done: '#2f8c5a', open: '#d1262f', locked: '#7d8790' };

function webgl() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    console.warn('[aul3d disabled]', e);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Inner({ saveData, onOpen }: { saveData: PlayerSaveData; onOpen: (caseId: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const items = SEASON_CASES.map((c, i) => ({ c, i, st: caseState(saveData, c.id, i), map: CASE_POI[c.id] })).filter((x) => x.map);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;

  useEffect(() => {
    let alive = true;
    let dispose = () => {};
    import('../../site3/AulScene')
      .then(async ({ AulScene }) => {
        if (!alive || !canvas.current) return;
        const s = new AulScene(canvas.current, { mode: 'game' });
        dispose = () => s.dispose();
        s.start();
        await s.load('/models/aul.glb');
        if (!alive) return;
        s.setMarkers(items.map((x) => ({ poi: x.map.poi, color: COLOR[x.st], id: x.c.id })));
        s.onPick = (id) => {
          const it = items.find((x) => x.c.id === id);
          if (it && it.st !== 'locked') onOpenRef.current(id);
        };
        const els = labels.current ? Array.from(labels.current.children) as HTMLElement[] : [];
        s.onFrame = (sc) => {
          const r = canvas.current?.getBoundingClientRect();
          if (!r) return;
          els.forEach((el) => {
            const p = sc.project(el.dataset.poi!, r.width, r.height);
            if (!p) return;
            el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y + 6).toFixed(1)}px, 0) translate(-50%, -100%)`;
            el.style.opacity = p.visible ? '1' : '0';
          });
        };
        setReady(true);
      })
      .catch((e) => {
        console.warn('[aul3d] failed', e);
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
      dispose();
    };
    // markers are set once per mount; the map remounts after each case
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (failed) return null;
  return (
    <div className="relative rounded-2xl overflow-hidden mb-4 shadow-md border-2 border-[#1d3a43] bg-[#0b1720]" style={{ height: 'clamp(260px, 46vw, 400px)' }}>
      <canvas ref={canvas} className="absolute inset-0 w-full h-full block" style={{ touchAction: 'pan-y', cursor: 'grab' }} aria-label="3D-модель аула Көктал. Нажми на булавку, чтобы открыть дело." />
      <div ref={labels} className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {items.map((x) => (
          <div
            key={x.c.id}
            data-poi={x.map.poi}
            className="absolute left-0 top-0 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-semibold shadow-lg transition-opacity"
            style={{ background: '#f6eedd', color: '#15212b', opacity: 0, marginTop: -4 }}
          >
            <span style={{ color: COLOR[x.st] }}>№{x.c.number}</span> {x.map.label}
            {x.st === 'done' ? ' ✓' : x.st === 'locked' ? ' 🔒' : ''}
          </div>
        ))}
      </div>
      <div className="absolute left-3 top-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
        <div className="rounded-lg bg-[#0b1720]/70 backdrop-blur px-3 py-2 text-[#f6eedd]">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[#f2b45a]">Аул Көктал · 3D</div>
          <div className="text-xs opacity-80">Покрути аул и нажми на красную булавку</div>
        </div>
      </div>
      {!ready && (
        <div className="absolute inset-0 grid place-items-center text-[#f6eedd]/70 text-xs tracking-[0.2em] uppercase">Загружаем аул…</div>
      )}
      <div className="absolute left-3 bottom-3 flex gap-3 text-[10px] text-[#f6eedd]/80 pointer-events-none">
        <span><i className="inline-block w-2 h-2 rounded-full mr-1" style={{ background: COLOR.open }} />открыто</span>
        <span><i className="inline-block w-2 h-2 rounded-full mr-1" style={{ background: COLOR.done }} />раскрыто</span>
      </div>
    </div>
  );
}

/** Interactive 3D aul above the 2D route map. Purely additive: no WebGL or any error → renders nothing. */
export const Aul3D: React.FC<{ saveData: PlayerSaveData; onOpen: (caseId: string) => void }> = (p) => {
  const [ok] = useState(() => webgl() && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!ok) return null;
  return (
    <Guard>
      <Inner {...p} />
    </Guard>
  );
};
