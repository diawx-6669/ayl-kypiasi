import React, { useEffect, useState } from 'react';

interface TapRipple {
  id: number;
  x: number;
  y: number;
}

/**
 * Global tactile click/tap feedback layer.
 * Renders a lightweight compositor-only ink ring at the tap point whenever
 * the player clicks or taps an interactive control.
 */
export const TapFeedbackLayer: React.FC = () => {
  const [ripples, setRipples] = useState<TapRipple[]>([]);

  useEffect(() => {
    let nextId = 1;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        'button, a, [role="button"], [role="tab"], tr.cursor-pointer'
      );
      if (!interactive) return;

      const id = nextId++;
      const x = e.clientX;
      const y = e.clientY;
      setRipples((prev) => [...prev.slice(-4), { id, x, y }]);

      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 320);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  if (ripples.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[80] pointer-events-none overflow-hidden"
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y }}
          className="absolute w-9 h-9 rounded-full border-2 border-amber-500/75 bg-amber-400/15 animate-tap-ripple"
        />
      ))}
    </div>
  );
};
