import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './hooks';

gsap.registerPlugin(ScrollTrigger);

/** Wraps every word of an element in a clipping mask so it can rise into place. Keeps <em>, <br>, etc. */
function splitWords(root: HTMLElement): HTMLElement[] {
  const words: HTMLElement[] = [];
  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = (child.textContent || '').split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const mask = document.createElement('span');
          mask.className = 'rv-m';
          const w = document.createElement('span');
          w.className = 'rv-w';
          w.textContent = part;
          mask.appendChild(w);
          frag.appendChild(mask);
          words.push(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).tagName !== 'BR') {
        walk(child);
      }
    });
  };
  walk(root);
  return words;
}

const HEADINGS = '.h2:not(.pisa-h):not([data-split])';
const SHEETS = '.sec--paper:not([data-sheet]), .sec--paper2:not([data-sheet]), .cf:not([data-sheet])';

/**
 * One orchestrator for the landing's scroll life:
 * headlines rise word by word, paper sheets get laid on the table, the progress thread grows.
 * Re-scans when lazy sections mount.
 */
export function useLivingPage() {
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const ctx = gsap.context(() => {});
    let sheetSide = 1;

    const scan = () => {
      ctx.add(() => {
        document.querySelectorAll<HTMLElement>(HEADINGS).forEach((h) => {
          h.setAttribute('data-split', '');
          if (reduce) return;
          const words = splitWords(h);
          gsap.set(words, { yPercent: 115, rotate: 5 });
          ScrollTrigger.create({
            trigger: h,
            start: 'top 88%',
            once: true,
            onEnter: () =>
              gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.15, ease: 'expo.out', stagger: 0.05 }),
          });
        });

        document.querySelectorAll<HTMLElement>(SHEETS).forEach((s) => {
          s.setAttribute('data-sheet', '');
          if (reduce) return;
          sheetSide *= -1;
          gsap.set(s, { y: 110, rotate: 1.6 * sheetSide, transformOrigin: sheetSide > 0 ? '0% 0%' : '100% 0%' });
          ScrollTrigger.create({
            trigger: s,
            start: 'top 96%',
            once: true,
            onEnter: () =>
              gsap.to(s, { y: 0, rotate: 0, duration: 1.3, ease: 'expo.out', clearProps: 'transform' }),
          });
        });
      });
      ScrollTrigger.refresh();
    };

    scan();
    let t = 0;
    const mo = new MutationObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(scan, 120);
    });
    mo.observe(document.getElementById('main') || document.body, { childList: true, subtree: true });

    const markers = reduce || typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')), {
          rootMargin: '0px 0px -20% 0px',
        });
    const scanMarks = () => document.querySelectorAll('.mk:not(.is-in)').forEach((m) => (markers ? markers.observe(m) : m.classList.add('is-in')));
    scanMarks();

    // page progress → --sp on the root (drives the thin red line under the bar)
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = document.documentElement.scrollHeight - innerHeight;
        document.documentElement.style.setProperty('--sp', String(max > 0 ? scrollY / max : 0));
      });
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      mo.disconnect();
      markers?.disconnect();
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
      ctx.revert();
    };
  }, []);
}

export { gsap, ScrollTrigger };
