import { describe, expect, it } from "vitest";
import { breakStepCount, type Contact } from "../../supabase/functions/analyze-athlete-video/breakStepCount";

// Contacts every 8 frames; stride lengths in px given in order.
function contacts(strides: number[]): Contact[] {
  const out: Contact[] = [{ frame: 0, foot: "left", point: [0, 0] }];
  strides.forEach((s, i) => {
    const prev = out[i];
    out.push({ frame: prev.frame + 8, foot: prev.foot === "left" ? "right" : "left", point: [prev.point[0] + s, 0] });
  });
  return out;
}

describe("breakStepCount", () => {
  it("counts only the plant on a clean break", () => {
    const c = contacts([100, 100, 100, 100, 100]);
    const r = breakStepCount(c.slice(0, -1), c.at(-1)!, { start: 0, end: 30 });
    expect(r.ok && r.steps).toBe(1);
  });
  it("counts short gather contacts walked back from the plant", () => {
    // stem 100s, then three short contacts (40) before the plant
    const c = contacts([100, 100, 100, 40, 40, 40, 40]);
    const r = breakStepCount(c.slice(0, -1), c.at(-1)!, { start: 0, end: 24 });
    expect(r.ok && r.steps).toBe(4);
  });
  it("stops at the first stride at or above 75% of the stem median", () => {
    const c = contacts([100, 100, 100, 75, 40, 40]);
    const r = breakStepCount(c.slice(0, -1), c.at(-1)!, { start: 0, end: 24 });
    expect(r.ok && r.steps).toBe(2);
  });
  it("is scale-free: doubling every pixel gives the same count", () => {
    const c = contacts([200, 200, 200, 80, 80, 80]);
    const r = breakStepCount(c.slice(0, -1), c.at(-1)!, { start: 0, end: 24 });
    expect(r.ok && r.steps).toBe(3);
  });
  it("skips with insufficient_stem_contacts below three stem contacts", () => {
    const c = contacts([100, 40, 40]);
    const r = breakStepCount(c.slice(0, -1), c.at(-1)!, { start: 0, end: 8 });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reason).toBe("insufficient_stem_contacts");
  });
});
