import { describe, it, expect } from "vitest";
import {
  computeCoverSize,
  computeTimelineTarget,
  computeVideoFlightState,
  evaluateSceneLayer,
  getScrollYForTimelineT,
  mapScenePointToScreen,
  SCENE_KEYFRAMES,
} from "./elevatorScroll";

describe("elevatorScroll — 10-second Alpine Ride engine", () => {
  it("maps container scroll strictly to t in [0, 10] with 4% end rest", () => {
    expect(computeTimelineTarget(200, 10400, 1000)).toBe(0);
    expect(computeTimelineTarget(0, 10400, 1000)).toBe(0);
    expect(computeTimelineTarget(-4512, 10400, 1000)).toBeCloseTo(5, 2);
    expect(computeTimelineTarget(-9024, 10400, 1000)).toBe(10);
    expect(computeTimelineTarget(-9400, 10400, 1000)).toBe(10);
  });

  it("evaluates all 7 keyframe scenes with strict pan clamping so no edge ever shows", () => {
    const W = 1440;
    const H = 900;
    const cover = computeCoverSize(W, H);

    const at0 = evaluateSceneLayer(0, SCENE_KEYFRAMES[0], 0, W, H, cover);
    expect(at0.opacity).toBe(1);
    expect(at0.visible).toBe(true);

    const at10 = evaluateSceneLayer(6, SCENE_KEYFRAMES[6], 10, W, H, cover);
    expect(at10.opacity).toBe(1);
    expect(at10.visible).toBe(true);

    for (const t of [0, 1.5, 2.3, 3.8, 5.9, 7.5, 8.8, 9.5, 10]) {
      SCENE_KEYFRAMES.forEach((keys, k) => {
        const layer = evaluateSceneLayer(k, keys, t, W, H, cover);
        const maxPanX = Math.max(0, (cover.iw * layer.scale - W) / 2 / W);
        const maxPanY = Math.max(0, (cover.ih * layer.scale - H) / 2 / H);
        expect(Math.abs(layer.panX)).toBeLessThanOrEqual(maxPanX + 0.001);
        expect(Math.abs(layer.panY)).toBeLessThanOrEqual(maxPanY + 0.001);
      });
    }
  });

  it("computes smooth video flight fade-in [1.2..1.45] and fade-out [9.0..9.3]", () => {
    expect(computeVideoFlightState(0.5).opacity).toBe(0);
    expect(computeVideoFlightState(1.325).opacity).toBeCloseTo(0.5, 2);
    expect(computeVideoFlightState(5.1).opacity).toBe(1);
    expect(computeVideoFlightState(5.1).normalizedTime).toBeCloseTo(0.5, 2);
    expect(computeVideoFlightState(9.15).opacity).toBeCloseTo(0.5, 2);
    expect(computeVideoFlightState(9.6).opacity).toBe(0);
  });

  it("maps normalized (u, v) scene points to screen coordinates and computes stop scroll Y", () => {
    const cover = computeCoverSize(1440, 900);
    const center = mapScenePointToScreen(0.5, 0.5, 1440, 900, cover, {
      scale: 1,
      panX: 0,
      panY: 0,
    });
    expect(center.x).toBeCloseTo(720, 1);
    expect(center.y).toBeCloseTo(450, 1);

    expect(getScrollYForTimelineT(0, 10400, 1000, 0)).toBe(0);
    expect(getScrollYForTimelineT(0, 10400, 1000, 10)).toBe(9024);
  });
});
