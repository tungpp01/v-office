export interface ElevatorSceneTransform {
  index: number;
  opacity: number;
  scale: number;
  translateYPercent: number;
  isActive: boolean;
}

export interface ElevatorFrameState {
  progress: number;
  activeIndex: number;
  localProgress: number;
  scenes: ElevatorSceneTransform[];
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes scroll progress t in [0, 1] strictly inside the sticky elevator container.
 */
export function computeElevatorProgress(
  containerTop: number,
  containerHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = containerHeight - viewportHeight;
  if (!Number.isFinite(scrollableDistance) || scrollableDistance <= 0) return 0;
  return clamp01(-containerTop / scrollableDistance);
}

/**
 * Computes smooth crossfade opacities and safe elevator pan/zoom transforms for N scenes.
 * Guarantees scale >= 1.08 and |translateYPercent| <= 3.5 so image edges are never exposed.
 */
export function computeElevatorFrame(progress: number, sceneCount = 7): ElevatorFrameState {
  const t = clamp01(progress);
  const count = Math.max(1, sceneCount);
  const scaled = t * (count - 1);
  const activeIndex = Math.min(count - 1, Math.max(0, Math.round(scaled)));
  const segmentIndex = Math.min(count - 1, Math.floor(scaled));
  const localProgress = count === 1 ? 0 : clamp01(scaled - segmentIndex);

  const scenes: ElevatorSceneTransform[] = [];
  for (let i = 0; i < count; i++) {
    const dist = scaled - i;
    // Overlapping crossfade window across adjacent scenes
    const absDist = Math.abs(dist);
    const opacity = absDist >= 1 ? 0 : Number((1 - smoothstep(0.18, 0.96, absDist)).toFixed(4));

    // Continuous upward elevator glide + gentle zoom-in (safe margin prevents any exposed edge)
    const clampedDist = Math.max(-1, Math.min(1, dist));
    const scale = Number((1.11 + (clampedDist + 1) * 0.035).toFixed(4)); // 1.08 .. 1.18
    const translateYPercent = Number((-clampedDist * 3.2).toFixed(3)); // -3.2% .. +3.2%

    scenes.push({
      index: i,
      opacity,
      scale,
      translateYPercent,
      isActive: i === activeIndex,
    });
  }

  return {
    progress: t,
    activeIndex,
    localProgress,
    scenes,
  };
}

export function getScrollTargetForScene(
  containerDocumentTop: number,
  containerHeight: number,
  viewportHeight: number,
  sceneIndex: number,
  sceneCount = 7
): number {
  const scrollableDistance = Math.max(0, containerHeight - viewportHeight);
  const targetT = sceneCount <= 1 ? 0 : clamp01(sceneIndex / (sceneCount - 1));
  return Math.round(containerDocumentTop + targetT * scrollableDistance);
}
