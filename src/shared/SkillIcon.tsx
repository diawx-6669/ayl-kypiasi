import { useEffect, useRef, useState } from 'react';
import './skill-icon.css';

export type Skill = 'eye' | 'compare' | 'proof' | 'hint' | 'folder';

export function SkillIcon({ kind }: { kind: Skill }) {
  const ref = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={ref} className={'skill-icon' + (visible ? ' is-drawn' : '')}
      width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === 'eye' && <>
        <path pathLength="1" d="M2 16Q16-4 30 16Q16 36 2 16Z" />
        <g className="skill-pupil">
          <circle cx="16" cy="16" r="5" />
          <circle cx="16" cy="16" r="2" fill="currentColor" stroke="none" />
        </g>
      </>}
      {kind === 'compare' && <>
        <path pathLength="1" d="M13 25H3V4h14v4M7 10h5m-5 5h3" />
        <g className="skill-slide">
          <path pathLength="1" d="M15 10h14v19H15zM19 16h6m-6 5h6m-6 4h3" />
        </g>
      </>}
      {kind === 'proof' && <>
        <path pathLength="1" d="M16 2 28 7v8q0 9-12 15Q4 24 4 15V7Z" />
        <path className="skill-tick" pathLength="1" strokeWidth="3" d="m10 16 4 4 8-9" />
      </>}
      {kind === 'hint' && <>
        <path pathLength="1" d="M12 22c0-4-4-5-4-10a8 8 0 1 1 16 0c0 5-4 6-4 10zM13 26h6m-5 3h4" />
        <path className="skill-tick" pathLength="1" d="M16 22v-8m-3-2 3 3 3-3M2 12h2m24 0h2M4 4l2 2m20 0 2-2" />
      </>}
      {kind === 'folder' && <>
        <path pathLength="1" d="M3 25V6h10l3 4h11v4" />
        <g className="skill-slide"><path pathLength="1" d="M3 26 7 14h23l-4 12Z" /></g>
      </>}
    </svg>
  );
}
