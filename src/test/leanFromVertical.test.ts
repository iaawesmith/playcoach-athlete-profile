import { describe, it, expect } from "vitest";
import { leanFromVerticalDegrees } from "../../supabase/functions/analyze-athlete-video/leanFromVertical";

describe("leanFromVerticalDegrees", () => {
  it("upright torso is 0°", () => {
    expect(leanFromVerticalDegrees([90, 0], [110, 0], [90, 100], [110, 100])).toBe(0);
  });
  it("45° forward lean either direction", () => {
    expect(leanFromVerticalDegrees([100, 0], [100, 0], [0, 100], [0, 100])).toBeCloseTo(45);
    expect(leanFromVerticalDegrees([0, 0], [0, 0], [100, 100], [100, 100])).toBeCloseTo(45);
  });
  it("averages sides, so swapping which shoulder/hip is forward does not change it", () => {
    const a = leanFromVerticalDegrees([80, 0], [120, 0], [60, 100], [100, 100]);
    const b = leanFromVerticalDegrees([120, 0], [80, 0], [100, 100], [60, 100]);
    expect(a).toBeCloseTo(b as number);
  });
});

import { signedLeanDegrees, pairOrientation, sideCollapseCheck } from "../../supabase/functions/analyze-athlete-video/leanFromVertical";

describe("signedLeanDegrees", () => {
  it("is positive leaning toward travel and negative leaning back", () => {
    expect(signedLeanDegrees([100, 0], [100, 0], [0, 100], [0, 100], 1)).toBeCloseTo(45);
    expect(signedLeanDegrees([100, 0], [100, 0], [0, 100], [0, 100], -1)).toBeCloseTo(-45);
    expect(signedLeanDegrees([90, 0], [110, 0], [90, 100], [110, 100], 1)).toBe(0);
  });
});

describe("side-collapse guard", () => {
  const o = pairOrientation([35, 36, 34, 33, 37])!;
  it("keeps a stable pair", () => { expect(sideCollapseCheck(34, o)).toBeNull(); });
  it("rejects a collapsed pair below 40% of the clip width", () => { expect(sideCollapseCheck(5, o)).toBe("separation_below_floor"); });
  it("rejects a sign flip", () => { expect(sideCollapseCheck(-7.8, o)).toBe("orientation_flipped"); });
  it("needs a non-zero orientation", () => { expect(pairOrientation([])).toBeNull(); });
});
