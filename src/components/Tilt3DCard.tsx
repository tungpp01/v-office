import { useRef, useState, type ReactNode } from "react";
import { computeTiltState, NEUTRAL_TILT, type TiltState } from "../lib/tilt3d";

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
  glareColor?: string;
}

export function Tilt3DCard({
  children,
  className = "",
  maxTiltDeg = 7,
  glareColor = "rgba(255, 255, 255, 0.22)",
}: Tilt3DCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<TiltState>(NEUTRAL_TILT);
  const [hovered, setHovered] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    setTilt(computeTiltState(normX, normY, maxTiltDeg));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTilt(NEUTRAL_TILT);
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`perspective-3d relative ${className}`}
    >
      <div
        className="preserve-3d relative h-full w-full transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(${
            hovered ? "1.012, 1.012, 1.012" : "1, 1, 1"
          })`,
        }}
      >
        {children}

        {/* Subtle Apple-like specular light reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, ${glareColor}, transparent 62%)`,
          }}
        />
      </div>
    </div>
  );
}
