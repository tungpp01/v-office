import { describe, it, expect } from "vitest";
import { computeTiltState, NEUTRAL_TILT } from "./tilt3d";

describe("computeTiltState", () => {
  it("returns neutral tilt at the exact center (0.5, 0.5)", () => {
    expect(computeTiltState(0.5, 0.5, 10)).toEqual(NEUTRAL_TILT);
  });

  it("tilts up-left when pointer is at top-left (0, 0) and down-right at (1, 1)", () => {
    const topLeft = computeTiltState(0, 0, 12);
    expect(topLeft.rotateX).toBe(12);
    expect(topLeft.rotateY).toBe(-12);
    expect(topLeft.glareX).toBe(0);
    expect(topLeft.glareY).toBe(0);

    const bottomRight = computeTiltState(1, 1, 12);
    expect(bottomRight.rotateX).toBe(-12);
    expect(bottomRight.rotateY).toBe(12);
    expect(bottomRight.glareX).toBe(100);
    expect(bottomRight.glareY).toBe(100);
  });

  it("clamps out-of-range coordinates safely", () => {
    const clamped = computeTiltState(2.5, -1, 8);
    expect(clamped.rotateY).toBe(8);
    expect(clamped.rotateX).toBe(8);
    expect(clamped.glareX).toBe(100);
    expect(clamped.glareY).toBe(0);
  });
});
