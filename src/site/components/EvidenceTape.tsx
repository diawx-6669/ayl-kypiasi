import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../lib/motion';
import { prefersReducedMotion } from '../lib/hooks';
import './tape.css';

const RU = 'ДЕЛО №1 ОТКРЫТО';
const KK = 'ІС №1 АШЫЛДЫ';

function Row({ a, b }: { a: string; b: string }) {
  const items = Array.from({ length: 8 }, (_, i) => (i % 2 ? b : a));
  return (
    <div className="tp-row">
      {[0, 1].map((k) => (
        <span key={k} className="tp-run" aria-hidden={k === 1 ? 'true' : undefined}>
          {items.map((t, i) => (
            <span key={i} className="tp-item">
              {t}
              <svg viewBox="0 0 20 20" className="tp-x" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16" /></svg>
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}

/** Two crossed strips of evidence tape; scrolling drags them in opposite directions. */
export function EvidenceTape() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const [a, b] = gsap.utils.toArray<HTMLElement>('.tp-row', el);
      const st = { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
      gsap.fromTo(a, { xPercent: 0 }, { xPercent: -28, ease: 'none', scrollTrigger: st });
      gsap.fromTo(b, { xPercent: -30 }, { xPercent: -2, ease: 'none', scrollTrigger: { ...st } });
      let skew = 0;
      const set = gsap.quickSetter([a, b], 'skewX', 'deg');
      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = gsap.utils.clamp(-8, 8, self.getVelocity() / -260);
          if (Math.abs(v) > Math.abs(skew)) {
            skew = v;
            gsap.to({ s: skew }, { s: 0, duration: 0.8, ease: 'power3', onUpdate() { skew = this.targets()[0].s; set(skew); } });
          }
        },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div className="tp" ref={ref} role="img" aria-label={`${RU}. ${KK}.`}>
      <div className="tp-strip tp-strip--a"><Row a={RU} b={KK} /></div>
      <div className="tp-strip tp-strip--b"><Row a={KK} b={RU} /></div>
    </div>
  );
}
