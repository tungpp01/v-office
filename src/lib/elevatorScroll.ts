export const T_END = 10;
export const IMG_AR = 2688 / 1520; // 1.7684 cover aspect ratio

export type SceneKeyframe = [
  t: number,
  opacity: number,
  scale: number,
  panX: number,
  panY: number,
];

export interface EvaluatedLayer {
  k: number;
  opacity: number;
  scale: number;
  panX: number;
  panY: number;
  visible: boolean;
}

export interface CoverDimensions {
  iw: number;
  ih: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

/** Quadratic ease-in-out matching Alpine Tower Ride spec */
export function easeInOutQuad(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/**
 * Exact 7-scene keyframe table from Alpine Tower Ride (t in [0..10])
 */
export const SCENE_KEYFRAMES: SceneKeyframe[][] = [
  // k = 0: Opening tower day
  [
    [0, 1, 1.0, 0, 0],
    [1.2, 1, 1.0, 0, 0],
    [1.8, 1, 1.38, 0, -0.19],
    [2.05, 0, 1.5, 0, -0.25],
  ],
  // k = 1: Entrance / lounge
  [
    [1.7, 0, 1.22, 0, 0.1],
    [2.05, 1, 1.1, 0, -0.02],
    [2.6, 1, 1.3, 0, -0.066],
    [3.2, 1, 1.8, 0, -0.4],
    [3.45, 0, 2.1, 0, -0.46],
  ],
  // k = 2: Reception lobby
  [
    [3.15, 0, 1.0, 0, 0],
    [3.45, 1, 1.03, 0, 0],
    [4.3, 1, 1.12, 0, 0],
    [4.68, 0, 1.45, 0, 0.22],
  ],
  // k = 3: Coworking & Pantry
  [
    [4.45, 0, 1.4, 0, -0.2],
    [4.78, 1, 1.3, 0, -0.15],
    [5.9, 1, 1.04, 0, 0],
    [6.6, 1, 1.08, 0, 0],
    [7.0, 0, 1.12, 0, 0],
  ],
  // k = 4: Private offices
  [
    [6.45, 0, 1.06, 0, 0],
    [7.0, 1, 1.08, 0, 0],
    [8.0, 1, 1.14, 0, 0],
    [8.5, 0, 1.45, 0, 0.22],
  ],
  // k = 5: Meeting room
  [
    [8.2, 0, 1.45, 0, -0.22],
    [8.55, 1, 1.25, 0, -0.12],
    [9.0, 1, 1.05, 0, 0],
    [9.3, 0, 1.06, 0, 0],
  ],
  // k = 6: Night tower finale
  [
    [9.0, 0, 1.1, 0, 0],
    [9.3, 1, 1.05, 0, 0],
    [10, 1, 1.0, 0, 0],
  ],
];

/**
 * Computes scroll timeline time t in [0, 10] strictly inside the 1040vh container.
 * The last 4% of the container scroll is a rest at t = 10.
 */
export function computeTimelineTarget(
  containerTop: number,
  containerHeight: number,
  viewportHeight: number
): number {
  const scrollable = (containerHeight - viewportHeight) * 0.96;
  if (!Number.isFinite(scrollable) || scrollable <= 0) return 0;
  return clamp((-containerTop / scrollable) * T_END, 0, T_END);
}

/** True cover image dimensions for stage size W x H */
export function computeCoverSize(W: number, H: number, ar = IMG_AR): CoverDimensions {
  if (W <= 0 || H <= 0) return { iw: 1440, ih: 900 };
  if (W / H > ar) {
    return { iw: Math.ceil(W), ih: Math.ceil(W / ar) };
  }
  return { iw: Math.ceil(H * ar), ih: Math.ceil(H) };
}

/**
 * Evaluates a single scene layer at time t with strict pan clamping so no edge ever shows.
 */
export function evaluateSceneLayer(
  k: number,
  keys: SceneKeyframe[],
  t: number,
  W: number,
  H: number,
  cover: CoverDimensions
): EvaluatedLayer {
  if (keys.length === 0) {
    return { k, opacity: 0, scale: 1, panX: 0, panY: 0, visible: false };
  }

  let opacity = 0;
  let scale = 1;
  let panX = 0;
  let panY = 0;

  const first = keys[0];
  const last = keys[keys.length - 1];

  if (t <= first[0]) {
    opacity = first[0] === 0 ? first[1] : 0;
    scale = first[2];
    panX = first[3];
    panY = first[4];
  } else if (t >= last[0]) {
    opacity = last[0] === T_END ? last[1] : 0;
    scale = last[2];
    panX = last[3];
    panY = last[4];
  } else {
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      if (t >= a[0] && t <= b[0]) {
        const span = Math.max(0.0001, b[0] - a[0]);
        const e = easeInOutQuad((t - a[0]) / span);
        opacity = a[1] + (b[1] - a[1]) * e;
        scale = a[2] + (b[2] - a[2]) * e;
        panX = a[3] + (b[3] - a[3]) * e;
        panY = a[4] + (b[4] - a[4]) * e;
        break;
      }
    }
  }

  // Clamp pan strictly within cover overscan so no image edge is ever exposed
  const maxPanX = W > 0 ? Math.max(0, (cover.iw * scale - W) / 2 / W) : 0;
  const maxPanY = H > 0 ? Math.max(0, (cover.ih * scale - H) / 2 / H) : 0;
  panX = clamp(panX, -maxPanX, maxPanX);
  panY = clamp(panY, -maxPanY, maxPanY);

  return {
    k,
    opacity: Number(opacity.toFixed(4)),
    scale: Number(scale.toFixed(4)),
    panX: Number(panX.toFixed(4)),
    panY: Number(panY.toFixed(4)),
    visible: opacity > 0.001,
  };
}

/**
 * Computes video flight opacity and normalized playback progress across t in [1.2 .. 9.3].
 */
export function computeVideoFlightState(t: number): {
  opacity: number;
  normalizedTime: number;
  active: boolean;
} {
  if (t < 1.15 || t > 9.35) {
    return { opacity: 0, normalizedTime: t < 1.15 ? 0 : 1, active: false };
  }
  // Smooth fade in [1.2 .. 1.45], hold 1 until 9.0, smooth fade out [9.0 .. 9.3]
  let opacity = 1;
  if (t < 1.45) {
    opacity = clamp01((t - 1.2) / 0.25);
  } else if (t > 9.0) {
    opacity = clamp01(1 - (t - 9.0) / 0.3);
  }
  const normalizedTime = clamp01((t - 1.2) / (9.0 - 1.2));
  return {
    opacity: Number(opacity.toFixed(4)),
    normalizedTime: Number(normalizedTime.toFixed(5)),
    active: opacity > 0.01,
  };
}

/**
 * Maps a normalized point (u, v) in scene k to screen coordinates (x, y) in pixels.
 */
export function mapScenePointToScreen(
  u: number,
  v: number,
  W: number,
  H: number,
  cover: CoverDimensions,
  layer: Pick<EvaluatedLayer, "scale" | "panX" | "panY">
): { x: number; y: number } {
  const x0 = (W - cover.iw) / 2 + u * cover.iw;
  const y0 = (H - cover.ih) / 2 + v * cover.ih;
  const x = W / 2 + (x0 - W / 2) * layer.scale + layer.panX * W;
  const y = H / 2 + (y0 - H / 2) * layer.scale + layer.panY * H;
  return { x, y };
}

export function getScrollYForTimelineT(
  containerDocTop: number,
  containerHeight: number,
  viewportHeight: number,
  targetT: number
): number {
  const scrollable = Math.max(0, (containerHeight - viewportHeight) * 0.96);
  return Math.round(containerDocTop + (clamp(targetT, 0, T_END) / T_END) * scrollable);
}
