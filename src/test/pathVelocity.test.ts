import { describe, expect, it } from "vitest";
import { measurePathVelocity, type PathPoint } from "../../supabase/functions/analyze-athlete-video/pathVelocity";

describe("path-length velocity", () => {
  it("measures distance travelled through a direction change, not end-to-end displacement", () => {
    // 10 px right per frame for 5 steps, then 10 px back: ends where it started.
    const pts: PathPoint[] = [[0, 0], [10, 0], [20, 0], [30, 0], [40, 0], [50, 0], [40, 0], [30, 0], [20, 0], [10, 0], [0, 0]];
    const m = measurePathVelocity(pts, 30, 3);
    if (!m.ok) throw new Error("skipped");
    expect(m.pathLengthPixels).toBe(100);
    expect(m.netDisplacementPixels).toBe(0);
    expect(m.pathPixelsPerSecond).toBeCloseTo(300);
  });

  it("matches net displacement on a straight line", () => {
    const pts: PathPoint[] = [[0, 0], [3, 4], [6, 8], [9, 12]];
    const m = measurePathVelocity(pts, 30, 3);
    if (!m.ok) throw new Error("skipped");
    expect(m.pathLengthPixels).toBeCloseTo(15);
    expect(m.netDisplacementPixels).toBeCloseTo(15);
    expect(m.pathPixelsPerSecond).toBeCloseTo(m.netPixelsPerSecond);
  });

  it("skips low-confidence frames instead of bridging them, and counts them", () => {
    // Frame 2 missing: steps 1→2 and 2→3 are dropped; time covers only summed steps.
    const pts: PathPoint[] = [[0, 0], [10, 0], null, [100, 0], [110, 0], [120, 0]];
    const m = measurePathVelocity(pts, 30, 3);
    if (!m.ok) throw new Error("skipped");
    expect(m.pathLengthPixels).toBe(30);
    expect(m.countedSteps).toBe(3);
    expect(m.skippedFrames).toBe(1);
    expect(m.skippedFrameIndices).toEqual([2]);
    expect(m.elapsedSeconds).toBeCloseTo(3 / 30);
  });

  it("is skipped when fewer than the minimum steps can be summed", () => {
    const pts: PathPoint[] = [[0, 0], [10, 0], null, [30, 0], null];
    const m = measurePathVelocity(pts, 30, 3);
    expect(m.ok).toBe(false);
  });
});
