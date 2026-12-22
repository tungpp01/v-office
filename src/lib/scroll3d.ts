export interface HeroScroll3D {
  stageRotateX: number;
  stageRotateY: number;
  stageScale: number;
  stageTranslateY: number;
  headlineTranslateY: number;
  headlineOpacity: number;
  floatOffsetSlow: number;
  floatOffsetFast: number;
}

export interface Reveal3DTransform {
  rotateX: number;
  translateY: number;
  translateZ: number;
  scale: number;
  opacity: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Computes dramatic Apple-style 3D stage transforms from normalized hero scroll progress (0..1).
 * At progress=0 (top of page): dramatic angled 3D showcase (rotateX 20deg, rotateY -5deg, scale 0.9).
 * As user scrolls toward 1: swings upright to flat foreground (0deg, scale 1.03) while floating layers separate.
 */
export function computeHeroScroll3D(progress: number): HeroScroll3D {
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  const eased = easeOutCubic(p);

  return {
    stageRotateX: Number(((1 - eased) * 20).toFixed(2)),
    stageRotateY: Number(((1 - eased) * -5).toFixed(2)),
    stageScale: Number((0.9 + eased * 0.13).toFixed(3)),
    stageTranslateY: Number(((1 - eased) * 24 - eased * 12).toFixed(1)),
    headlineTranslateY: Number((p * -36).toFixed(1)),
    headlineOpacity: Number((1 - p * 0.45).toFixed(2)),
    floatOffsetSlow: Number((p * -28).toFixed(1)),
    floatOffsetFast: Number((p * -52).toFixed(1)),
  };
}

/**
 * Computes scroll-driven 3D entrance transform from section enter progress (0 = entering bottom, 1 = settled in view).
 */
export function computeReveal3D(enterProgress: number): Reveal3DTransform {
  const p = clamp(Number.isFinite(enterProgress) ? enterProgress : 0, 0, 1);
  const eased = easeOutCubic(p);

  return {
    rotateX: Number(((1 - eased) * 14).toFixed(2)),
    translateY: Number(((1 - eased) * 56).toFixed(1)),
    translateZ: Number(((1 - eased) * -80).toFixed(1)),
    scale: Number((0.94 + eased * 0.06).toFixed(3)),
    opacity: Number((0.25 + eased * 0.75).toFixed(2)),
  };
}
