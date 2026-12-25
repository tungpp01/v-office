import { describe, it, expect } from "vitest";
import {
  computeElevatorFrame,
  computeElevatorProgress,
  getScrollTargetForScene,
} from "./elevatorScroll";

describe("elevatorScroll", () => {
  it("computes local progress strictly inside the 1040vh container", () => {
    expect(computeElevatorProgress(100, 10400, 1000)).toBe(0);
    expect(computeElevatorProgress(0, 10400, 1000)).toBe(0);
    expect(computeElevatorProgress(-4700, 10400, 1000)).toBeCloseTo(0.5, 4);
    expect(computeElevatorProgress(-9400, 10400, 1000)).toBe(1);
    expect(computeElevatorProgress(-15000, 10400, 1000)).toBe(1);
  });

  it("transitions smoothly across all 7 scenes without ever exposing image edges", () => {
    const start = computeElevatorFrame(0, 7);
    expect(start.activeIndex).toBe(0);
    expect(start.scenes[0].opacity).toBe(1);
    expect(start.scenes[6].opacity).toBe(0);

    const mid = computeElevatorFrame(0.5, 7);
    expect(mid.activeIndex).toBe(3);
    expect(mid.scenes[3].opacity).toBe(1);

    const end = computeElevatorFrame(1, 7);
    expect(end.activeIndex).toBe(6);
    expect(end.scenes[6].opacity).toBe(1);

    for (const t of [0, 0.12, 0.25, 0.5, 0.78, 1]) {
      const frame = computeElevatorFrame(t, 7);
      for (const s of frame.scenes) {
        expect(s.scale).toBeGreaterThanOrEqual(1.08);
        expect(Math.abs(s.translateYPercent)).toBeLessThanOrEqual(3.5);
      }
    }
  });

  it("computes exact scroll Y target for clicking an elevator floor stop", () => {
    expect(getScrollTargetForScene(0, 10400, 1000, 0, 7)).toBe(0);
    expect(getScrollTargetForScene(0, 10400, 1000, 3, 7)).toBe(4700);
    expect(getScrollTargetForScene(0, 10400, 1000, 6, 7)).toBe(9400);
  });
});
