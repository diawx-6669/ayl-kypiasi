import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/hooks';
import './lamp.css';

const HOT = 'a, button, [role="button"], input, select, textarea, label, summary, [tabindex]:not([tabindex="-1"])';

/**
 * A detective's lens follows the pointer: a ring that lags a little behind,
 * plus warm lamplight on the night. Over anything clickable the lens opens up.
 * Fine pointers only; the native cursor stays visible.
 */
export function LampCursor() {
  const ring = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const r = ring.current;
    const l = light.current;
    if (!r || !l) return;
    if (prefersReducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.documentElement.classList.add('has-lamp');
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let rx = x;
    let ry = y;
    let lx = x;
    let ly = y;
    let raf = 0;
    let idle = 0;

    const tick = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      lx += (x - lx) * 0.07;
      ly += (y - ly) * 0.07;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      l.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      if (Math.abs(x - rx) + Math.abs(y - ry) + Math.abs(x - lx) + Math.abs(y - ly) > 0.4) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      r.classList.add('is-on');
      l.classList.add('is-on');
      const t = e.target as Element | null;
      r.classList.toggle('is-hot', !!t?.closest?.(HOT));
      r.classList.toggle('is-paper', !!t?.closest?.('.sec--paper, .sec--paper2, .card'));
      window.clearTimeout(idle);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const down = () => r.classList.add('is-down');
    const up = () => r.classList.remove('is-down');
    const leave = () => { r.classList.remove('is-on'); l.classList.remove('is-on'); };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', down);
    addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    return () => {
      document.documentElement.classList.remove('has-lamp');
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', down);
      removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={light} className="lamp-light" aria-hidden="true" />
      <div ref={ring} className="lamp-ring" aria-hidden="true"><i /></div>
    </>
  );
}
