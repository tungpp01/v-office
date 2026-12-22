export interface TiltState {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
}

export const NEUTRAL_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes bounded 3D tilt angles (degrees) and specular glare position (%)
 * from normalized cursor coordinates (0..1) inside an element.
 */
export function computeTiltState(
  normX: number,
  normY: number,
  maxTiltDeg: number = 10
): TiltState {
  const safeX = clamp(Number.isFinite(normX) ? normX : 0.5, 0, 1);
  const safeY = clamp(Number.isFinite(normY) ? normY : 0.5, 0, 1);
  const safeMax = Math.max(0, Number.isFinite(maxTiltDeg) ? maxTiltDeg : 10);

  const rotateY = Number(((safeX - 0.5) * 2 * safeMax).toFixed(2));
  const rotateX = Number(((0.5 - safeY) * 2 * safeMax).toFixed(2));

  return {
    rotateX,
    rotateY,
    glareX: Math.round(safeX * 100),
    glareY: Math.round(safeY * 100),
  };
}
