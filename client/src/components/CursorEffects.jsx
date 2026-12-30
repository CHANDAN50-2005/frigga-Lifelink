import { useEffect, useRef, useState } from 'react';

const CursorEffects = () => {
  const glowRef = useRef(null);
  const [ripples, setRipples] = useState([]);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isReduced || isTouch) return;

    setEnabled(true);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId;

    const onMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const onMouseDown = (e) => {
      const id = `${Date.now()}-${Math.random()}`;
      setRipples((prev) => [...prev.slice(-5), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {/* Ambient Cursor Glow */}
      <div
        ref={glowRef}
        className="w-[480px] h-[480px] rounded-full opacity-35 dark:opacity-25 blur-3xl transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(79,70,229,0.28) 0%, rgba(13,148,136,0.16) 45%, transparent 72%)',
        }}
      />

      {/* Click Ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y }}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        >
          <span className="block w-10 h-10 rounded-full border-2 border-deep-indigo/70 dark:border-dark-primary/80 animate-cursor-ripple" />
          <span className="absolute inset-2 rounded-full bg-soft-teal/40 dark:bg-dark-secondary/40 animate-cursor-ripple-inner" />
        </span>
      ))}
    </div>
  );
};

export default CursorEffects;
