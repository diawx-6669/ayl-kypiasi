import React, { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import type { PlayerSaveData } from '../types/game';
import { SEASON_CASES, VILLAGE_LOCATIONS } from '../data/cases';
import type { AulScene } from '../../site3/AulScene';

/** village location → place in the Blender aul */
const LOC_POI: Record<string, string> = {
  school: 'poi_school',
  bridge: 'poi_bridge',
  spring: 'poi_spring',
  bus_stop: 'poi_bus',
  library: 'poi_library',
  akimat: 'poi_akimat',
  club: 'poi_club',
  shop: 'poi_shop',
  sports_ground: 'poi_sports',
};

const BUILT_KEY = 'auyl_built3d_v1';

type State = 'done' | 'open' | 'locked';
const COLOR: Record<State, string> = { done: '#2f8c5a', open: '#d1262f', locked: '#8a949c' };
const STATE_LABEL: Record<State, string> = { done: 'раскрыто', open: 'открыто', locked: 'скоро' };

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
  const sceneRef = useRef<AulScene | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const playable = new Set(SEASON_CASES.map((c) => c.id));
  const items = VILLAGE_LOCATIONS.map((loc) => {
    const st: State = saveData.completedCases.includes(loc.caseId) ? 'done' : playable.has(loc.caseId) ? 'open' : 'locked';
    const cd = SEASON_CASES.find((c) => c.id === loc.caseId);
    return { loc, st, poi: LOC_POI[loc.id], title: cd?.title || loc.description.replace(/^Дело \d+:\s*/, '') };
  }).filter((x) => x.poi);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const [flying, setFlying] = useState(false);
  /** Camera dives to the pin, the screen inks over, then the case opens. */
  const flyAndOpen = (locId: string, caseId: string) => {
    if (flying) return;
    setFlying(true);
    sceneRef.current?.dive(LOC_POI[VILLAGE_LOCATIONS.find((l) => l.id === locId)?.id || ''] || '');
    window.setTimeout(() => onOpenRef.current(caseId), 900);
  };

  useEffect(() => {
    let alive = true;
    let dispose = () => {};
    import('../../site3/AulScene')
      .then(async ({ AulScene }) => {
        if (!alive || !canvas.current) return;
        const s = new AulScene(canvas.current, { mode: 'game' });
        sceneRef.current = s;
        dispose = () => s.dispose();
        s.start();
        await s.load('/models/aul.glb');
        if (!alive) return;
        s.setMarkers(items.map((x) => ({ poi: x.poi, color: COLOR[x.st], id: x.loc.caseId, locked: x.st === 'locked' })));
        // the aul grows with the player: unsolved places are empty plots, a freshly solved one is built on screen
        const built = saveData.restoredLocations;
        let seen: string[] = [];
        try { seen = JSON.parse(localStorage.getItem(BUILT_KEY) || '[]'); } catch { /* private mode */ }
        const fresh = built.filter((id) => !seen.includes(id));
        s.setBuilt(built.filter((id) => !fresh.includes(id)));
        if (fresh.length) {
          const id = fresh[fresh.length - 1];
          const loc = VILLAGE_LOCATIONS.find((l) => l.id === id);
          s.focus(LOC_POI[id] || null, 1.7);
          fresh.forEach((f, i) => s.build(f, 1.1 + i * 0.4));
          window.setTimeout(() => alive && setToast(loc ? loc.name : 'Место'), 1300);
          window.setTimeout(() => alive && setToast(null), 6200);
          window.setTimeout(() => alive && s.focus(null), 5400);
          try { localStorage.setItem(BUILT_KEY, JSON.stringify(Array.from(new Set([...seen, ...fresh])))); } catch { /* ignore */ }
        }
        s.onPick = (id) => {
          const it = items.find((x) => x.loc.caseId === id);
          if (it && it.st !== 'locked') flyAndOpen(it.loc.id, id);
          else if (it) setFocus(it.loc.id);
        };
        const els = labels.current ? (Array.from(labels.current.children) as HTMLElement[]) : [];
        let r = canvas.current!.getBoundingClientRect();
        const ro = new ResizeObserver(() => { if (canvas.current) r = canvas.current.getBoundingClientRect(); });
        ro.observe(canvas.current!);
        s.onFrame = (sc) => {
          els.forEach((el) => {
            const p = sc.project(el.dataset.poi!, r.width, r.height);
            if (!p) return;
            el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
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

  useEffect(() => {
    const it = items.find((x) => x.loc.id === focus);
    sceneRef.current?.focus(it ? it.poi : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  if (failed) return null;
  const done = items.filter((x) => x.st === 'done').length;
  return (
    <section className="aul3d" aria-label="Карта аула Көктал в 3D">
      <div className="aul3d-stage">
        <canvas ref={canvas} className="aul3d-canvas" aria-label="3D-модель аула. Нажми на булавку, чтобы открыть дело." />
        <div ref={labels} className="aul3d-labels" aria-hidden="true">
          {items.map((x) => (
            <div key={x.loc.id} data-poi={x.poi} className={'aul3d-lbl aul3d-lbl--' + x.st + (focus === x.loc.id ? ' is-focus' : '')}>
              <b>№{x.loc.caseNumber}</b> {x.loc.name}
            </div>
          ))}
        </div>
        <div className="aul3d-hint">
          <span className="aul3d-eyebrow">Аул Көктал · построено {saveData.restoredLocations.length} из {items.length}</span>
          <span>Жёлтые леса стоят там, где аул ещё ждёт. Раскрой дело, и здание вырастет на карте.</span>
        </div>
        {toast && (
          <div className="aul3d-toast" role="status">
            <span className="aul3d-toast-k">Аул растёт</span>
            <b>{toast}</b>
            <span>построено заново</span>
          </div>
        )}
        {focus && (
          <button type="button" className="aul3d-back" onClick={() => setFocus(null)}>
            ← Весь аул
          </button>
        )}
        {!ready && <div className="aul3d-loading">Загружаем аул…</div>}
        <div className={'aul3d-ink' + (flying ? ' is-on' : '')} aria-hidden="true" />
      </div>
      <aside className="aul3d-list">
        <div className="aul3d-list-head">
          <span>Дела сезона</span>
          <span className="aul3d-count">
            {done}/{items.length}
          </span>
        </div>
        <ol>
          {items.map((x) => (
            <li key={x.loc.id}>
              <button
                type="button"
                className={'aul3d-case aul3d-case--' + x.st + (focus === x.loc.id ? ' is-focus' : '')}
                onMouseEnter={() => setFocus(x.loc.id)}
                onFocus={() => setFocus(x.loc.id)}
                onClick={() => (x.st === 'locked' ? setFocus(x.loc.id) : flyAndOpen(x.loc.id, x.loc.caseId))}
                aria-disabled={x.st === 'locked'}
              >
                <span className="aul3d-n">{String(x.loc.caseNumber).padStart(2, '0')}</span>
                <span className="aul3d-t">
                  <b>{x.loc.name}</b>
                  <small>{x.title}</small>
                </span>
                <span className="aul3d-st" style={{ color: COLOR[x.st] }}>
                  {STATE_LABEL[x.st]}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </aside>
    </section>
  );
}

/** Big interactive 3D aul map. Purely additive: no WebGL or any error → renders nothing (2D map stays). */
export const Aul3D: React.FC<{ saveData: PlayerSaveData; onOpen: (caseId: string) => void }> = (p) => {
  const [ok] = useState(() => webgl() && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!ok) return null;
  return (
    <Guard>
      <Inner {...p} />
    </Guard>
  );
};
