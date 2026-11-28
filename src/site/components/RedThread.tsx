import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/hooks';
import './redthread.css';

type Pt = { x: number; y: number; el: HTMLElement };

/** Position of an element inside `root`, ignoring CSS transforms (offset chain, not rects). */
function offsetIn(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== root) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/**
 * The detective's red thread: one string runs down the whole page, slung from pin to pin.
 * Every chapter tag (.eyebrow) is a pin. Scrolling pulls the thread; reaching a pin lights it.
 */
export function RedThread() {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    const shadow = shadowRef.current;
    const tip = tipRef.current;
    const main = document.getElementById('main');
    if (!svg || !path || !shadow || !tip || !main) return;
    const reduce = prefersReducedMotion();

    let pins: Pt[] = [];
    let samples: { l: number; x: number; y: number }[] = [];
    let total = 0;
    let shown = 0;
    let target = 0;
    let raf = 0;
    let running = false;

    const build = () => {
      const W = main.clientWidth;
      const H = main.scrollHeight;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.style.height = `${H}px`;
      const tags = Array.from(main.querySelectorAll<HTMLElement>('.eyebrow')).filter((e) => !e.closest('.hero') && e.offsetParent);
      pins = tags
        .map((el) => {
          const o = offsetIn(el, main);
          return { x: o.x + 6.5, y: o.y + el.offsetHeight / 2, el };
        })
        .sort((a, b) => a.y - b.y);
      if (!pins.length) return;
      const hero = main.querySelector<HTMLElement>('.hero');
      const startY = hero ? hero.offsetTop + hero.offsetHeight - 60 : 0;
      const rail = (x: number) => Math.max(7, Math.min(x - 46, x * 0.42));
      let d = `M ${rail(pins[0].x).toFixed(1)} ${startY.toFixed(1)}`;
      let prev = { x: rail(pins[0].x), y: startY };
      // string tied from pin to pin: leaves each pin sideways, sags along the margin, arrives sideways
      pins.forEach((p, i) => {
        const dy = p.y - prev.y;
        const r = rail(p.x) + (i % 2 ? 6 : -4);
        const reach = Math.min(dy * 0.42, 260);
        const fromPin = i > 0;
        d += ` C ${(fromPin ? r - 8 : r).toFixed(1)} ${(prev.y + (fromPin ? Math.min(28, dy * 0.1) : reach)).toFixed(1)}, ${r.toFixed(1)} ${(p.y - reach * 0.35).toFixed(1)}, ${(r + (p.x - r) * 0.35).toFixed(1)} ${(p.y - 4).toFixed(1)}`;
        d += ` S ${(p.x - 6).toFixed(1)} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
        prev = p;
      });
      const endY = H - 40;
      const lastR = rail(prev.x);
      d += ` C ${lastR} ${(prev.y + 160).toFixed(1)}, ${lastR} ${(endY - 200).toFixed(1)}, ${lastR} ${endY}`;
      path.setAttribute('d', d);
      shadow.setAttribute('d', d);
      total = path.getTotalLength();
      path.style.strokeDasharray = `${total} ${total}`;
      samples = [];
      const N = Math.max(200, Math.round(total / 40));
      for (let k = 0; k <= N; k++) {
        const l = (total * k) / N;
        const p = path.getPointAtLength(l);
        samples.push({ l, x: p.x, y: p.y });
      }
      update();
    };

    const lengthAtY = (y: number) => {
      if (!samples.length) return 0;
      let lo = 0;
      let hi = samples.length - 1;
      if (y <= samples[0].y) return 0;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (samples[mid].y < y) lo = mid + 1;
        else hi = mid;
      }
      return samples[lo].l;
    };

    const draw = () => {
      path.style.strokeDashoffset = String(total - shown);
      const p = path.getPointAtLength(shown);
      tip.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      pins.forEach((pin) => pin.el.classList.toggle('is-pinned', pin.y <= p.y + 2));
    };

    const loop = () => {
      const diff = target - shown;
      shown += Math.abs(diff) < 0.5 ? diff : diff * 0.12;
      draw();
      if (Math.abs(target - shown) > 0.5) raf = requestAnimationFrame(loop);
      else running = false;
    };

    function update() {
      const mainTop = main!.getBoundingClientRect().top + scrollY;
      target = lengthAtY(scrollY + innerHeight * 0.62 - mainTop);
      if (reduce) { shown = target; draw(); return; }
      if (!running) { running = true; raf = requestAnimationFrame(loop); }
    }

    let bt = 0;
    const rebuild = () => { window.clearTimeout(bt); bt = window.setTimeout(build, 180); };
    const ro = new ResizeObserver(rebuild);
    ro.observe(main);
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', rebuild);
    build();
    document.fonts?.ready.then(build);

    return () => {
      ro.disconnect();
      removeEventListener('scroll', update);
      removeEventListener('resize', rebuild);
      cancelAnimationFrame(raf);
      window.clearTimeout(bt);
    };
  }, []);

  return (
    <svg ref={svgRef} className="rt" aria-hidden="true" preserveAspectRatio="none">
      <path ref={shadowRef} className="rt-shadow" />
      <path ref={pathRef} className="rt-line" />
      <g ref={tipRef} className="rt-tip">
        <circle r="14" className="rt-tip-halo" />
        <circle r="3.5" className="rt-tip-core" />
      </g>
    </svg>
  );
}
