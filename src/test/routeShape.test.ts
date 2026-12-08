import { describe, expect, it } from "vitest";
import { breakSharpness, pathStraightness, type HipPoint } from "../../supabase/functions/analyze-athlete-video/routeShape";

// Runs +x at 10 px/frame, then turns to +y over `turnFrames` frames starting at 30.
function path(turnFrames: number, total = 70): HipPoint[] {
  const pts: HipPoint[] = [];
  let x = 0, y = 0;
  for (let f = 0; f < total; f++) {
    pts.push([x, y]);
    const t = turnFrames === 0 ? (f >= 30 ? 1 : 0) : Math.min(1, Math.max(0, (f - 30) / turnFrames));
    const a = (t * Math.PI) / 2;
    x += 10 * Math.cos(a); y += 10 * Math.sin(a);
  }
  return pts;
}

describe("breakSharpness", () => {
  it("a rounded break takes more frames than a sharp one", () => {
    const sharp = breakSharpness(path(1), 30);
    const round = breakSharpness(path(12), 36);
    expect(sharp.ok && round.ok).toBe(true);
    if (sharp.ok && round.ok) expect(round.frames).toBeGreaterThan(sharp.frames + 3);
  });
  it("skips without a break event instead of re-detecting", () => {
    expect(breakSharpness(path(1), null)).toMatchObject({ ok: false, reason: "no_break_event" });
  });
  it("ends the turn when the hip stops", () => {
    const pts = path(1).map((p, f) => (f > 34 ? path(1)[34] : p));
    const r = breakSharpness(pts, 30);
    expect(r.ok && r.detail.endMethod).toBe("hip_stopped");
  });
});

describe("pathStraightness", () => {
  it("is 1 for a straight stem and higher for a drifting one", () => {
    const straight = pathStraightness(Array.from({ length: 20 }, (_, f) => [f * 10, 0] as HipPoint), { start: 0, end: 19 });
    const drift = pathStraightness(Array.from({ length: 21 }, (_, f) => [f * 10, f % 2 ? 6 : 0] as HipPoint), { start: 0, end: 20 });
    expect(straight.ok && straight.ratio).toBeCloseTo(1, 6);
    expect(drift.ok && drift.ratio).toBeGreaterThan(1.1);
  });
});
