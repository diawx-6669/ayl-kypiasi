/**
 * Simulated network ("Выключить интернет" demo) + real connectivity.
 * Mode is shared across site, game and roadmap via localStorage.
 *  - online  : normal
 *  - 2g      : every simFetch() waits ~2.5s (like a village 2G link)
 *  - offline : simFetch() rejects; UI that needs network greys out (.needs-net)
 * Everything core (game, cases, teacher panel) never needs the network.
 */
export type NetMode = 'online' | '2g' | 'offline';
const KEY = 'auyl_net_mode';
const EVT = 'auyl:net';

function read(): NetMode {
  try {
    const v = localStorage.getItem(KEY);
    return v === '2g' || v === 'offline' ? v : 'online';
  } catch {
    return 'online';
  }
}

let mode: NetMode = typeof window === 'undefined' ? 'online' : read();

function apply() {
  if (typeof document === 'undefined') return;
  const effective = isEffectivelyOffline() ? 'offline' : mode;
  document.documentElement.dataset.net = effective;
}

export function getNetMode(): NetMode {
  return mode;
}

export function isEffectivelyOffline(): boolean {
  return mode === 'offline' || (typeof navigator !== 'undefined' && navigator.onLine === false);
}

export function setNetMode(next: NetMode) {
  mode = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* ignore */
  }
  apply();
  window.dispatchEvent(new CustomEvent(EVT, { detail: next }));
}

export function onNetChange(cb: (m: NetMode) => void): () => void {
  const h = () => cb(mode);
  const storage = (e: StorageEvent) => {
    if (e.key === KEY) {
      mode = read();
      apply();
      cb(mode);
    }
  };
  window.addEventListener(EVT, h);
  window.addEventListener('online', h);
  window.addEventListener('offline', h);
  window.addEventListener('storage', storage);
  return () => {
    window.removeEventListener(EVT, h);
    window.removeEventListener('online', h);
    window.removeEventListener('offline', h);
    window.removeEventListener('storage', storage);
  };
}

/** fetch() that honours the simulated network mode. */
export async function simFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (isEffectivelyOffline()) throw new Error('offline');
  if (mode === '2g') await new Promise((r) => setTimeout(r, 2500));
  return fetch(input, init);
}

export function initNet() {
  apply();
  window.addEventListener('online', apply);
  window.addEventListener('offline', apply);
}

/** Register the generated service worker (production only). */
export function registerSW() {
  if (import.meta.env.DEV) return;
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
}
