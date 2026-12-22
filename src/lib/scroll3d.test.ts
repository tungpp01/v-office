import { describe, it, expect } from "vitest";
import { computeHeroScroll3D, computeReveal3D } from "./scroll3d";

describe("computeHeroScroll3D", () => {
  it("starts with dramatic 3D perspective angle at scroll top (0)", () => {
    const top = computeHeroScroll3D(0);
    expect(top.stageRotateX).toBe(20);
    expect(top.stageRotateY).toBe(-5);
    expect(top.stageScale).toBe(0.9);
    expect(top.headlineOpacity).toBe(1);
  });

  it("levels out and scales forward at full scroll progress (1)", () => {
    const end = computeHeroScroll3D(1);
    expect(end.stageRotateX).toBe(0);
    expect(end.stageRotateY).toBe(0);
    expect(end.stageScale).toBe(1.03);
    expect(end.floatOffsetFast).toBeLessThan(end.floatOffsetSlow);
  });

  it("clamps out-of-range and NaN inputs safely", () => {
    expect(computeHeroScroll3D(-2)).toEqual(computeHeroScroll3D(0));
    expect(computeHeroScroll3D(5)).toEqual(computeHeroScroll3D(1));
    expect(computeHeroScroll3D(Number.NaN)).toEqual(computeHeroScroll3D(0));
  });
});

describe("computeReveal3D", () => {
  it("tilts backward at 0 and settles completely flat at 1", () => {
    const entering = computeReveal3D(0);
    expect(entering.rotateX).toBe(14);
    expect(entering.translateZ).toBe(-80);
    expect(entering.scale).toBe(0.94);

    const settled = computeReveal3D(1);
    expect(settled.rotateX).toBe(0);
    expect(settled.translateY).toBe(0);
    expect(settled.translateZ).toBe(0);
    expect(settled.scale).toBe(1);
    expect(settled.opacity).toBe(1);
  });
});
