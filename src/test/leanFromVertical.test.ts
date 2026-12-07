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
