import { useEffect, useRef, useState, type ReactNode } from "react";
import { computeReveal3D } from "../lib/scroll3d";

interface ScrollReveal3DProps {
  children: ReactNode;
  className?: string;
}

/**
 * Scroll-driven 3D perspective reveal: as the user scrolls down, the wrapped
 * section smoothly rises from 3D depth (rotateX + translateZ + scale) into view.
 */
export function ScrollReveal3D({ children, className = "" }: ScrollReveal3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0.35);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setProgress(1);
      return;
    }

    let rafId = 0;

    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // 0 when top enters bottom of viewport, 1 when top reaches 45% of viewport
      const raw = (vh - rect.top) / (vh * 0.58);
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const t = computeReveal3D(progress);

  return (
    <div ref={ref} className={`perspective-hero ${className}`}>
      <div
        className="preserve-3d will-change-transform"
        style={{
          transform: `translate3d(0, ${t.translateY}px, ${t.translateZ}px) rotateX(${t.rotateX}deg) scale(${t.scale})`,
          opacity: t.opacity,
          transformOrigin: "center top",
        }}
      >
        {children}
      </div>
    </div>
  );
}
