import { useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** true once the element has entered the viewport (fires once). */
export function useInView<T extends Element>(rootMargin = '0px 0px -15% 0px') {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return [ref, inView] as const;
}

/** Adds .is-in to every .reveal as it scrolls into view — also for lazily mounted sections. */
export function useRevealAll() {
  useEffect(() => {
    const reduce = prefersReducedMotion() || typeof IntersectionObserver === 'undefined';
    const io = reduce ? null : new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io!.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    const scan = () => document.querySelectorAll('.reveal:not(.is-in):not([data-rv]), .sec-head:not(.is-in):not([data-rv])').forEach((el) => {
      el.setAttribute('data-rv', '');
      if (io) io.observe(el); else el.classList.add('is-in');
    });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); io?.disconnect(); };
  }, []);
}

/** Counts from 0 to `to` when `run` becomes true. */
export function useCountUp(to: number, run: boolean, ms = 1400) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (prefersReducedMotion()) { setV(to); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run, ms]);
  return v;
}

/** Tiny toast without dependencies. */
export function toast(msg: string, ms = 2600) {
  let host = document.querySelector('.toast-host');
  if (!host) { host = document.createElement('div'); host.className = 'toast-host'; host.setAttribute('role', 'status'); document.body.appendChild(host); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; host.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 320); }, ms);
}

/** Copy text with graceful fallback. */
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch { return false; }
  }
}

/** Scroll progress 0..1 of a tall section whose child is position:sticky. */
export function useStickyProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const calc = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const v = total <= 0 ? 1 : Math.min(1, Math.max(0, -r.top / total));
      setP(v);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(calc); };
    calc();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return [ref, p] as const;
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** maps p from [a,b] to [0,1] */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/** Time-driven 0..1 progress that auto-plays once the element is visible (no scrolling needed). */
export function useAutoProgress<T extends HTMLElement>(ms: number, threshold = 0.35) {
  const ref = useRef<T | null>(null);
  const [p, setP] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) { setP(1); return; }
    let raf = 0; let started = false;
    const play = () => {
      started = true; const t0 = performance.now();
      const tick = (t: number) => { const k = Math.min(1, (t - t0) / ms); setP(k); if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    };
    if (run > 0) { setP(0); play(); return () => cancelAnimationFrame(raf); }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { io.disconnect(); play(); } }, { threshold });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [ms, threshold, run]);
  return [ref, p, () => setRun((r) => r + 1)] as const;
}

/** Primary buttons lean towards the cursor (fine pointers only). */
export function useMagnetButtons() {
  useEffect(() => {
    if (prefersReducedMotion() || typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) return;
    const mv = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.btn-primary');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    };
    const out = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.btn-primary');
      if (el) el.style.translate = '';
    };
    document.addEventListener('pointermove', mv, { passive: true });
    document.addEventListener('pointerout', out, { passive: true });
    return () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerout', out); };
  }, []);
}
