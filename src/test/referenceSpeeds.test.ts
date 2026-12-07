import { describe, expect, it } from "vitest";
import { buildReferenceSpeedCheck, parseReferenceSpeeds, referenceKeyForMetric } from "../../supabase/functions/analyze-athlete-video/referenceSpeeds";

const wheel = { unit: "mph", source: "coach_measured", coach_range_mph: { min: 8, max: 12 }, speeds: { after_turn: 12, stem: 8 } };

describe("coach reference speeds", () => {
  it("a clip without reference speeds produces no check", () => {
    expect(parseReferenceSpeeds(null)).toBeNull();
    expect(parseReferenceSpeeds({ unit: "mph", speeds: {} })).toBeNull();
  });

  it("maps metrics to the coach's references by name", () => {
    expect(referenceKeyForMetric("Top Speed", { top: 12, release: 6 })).toBe("top");
    expect(referenceKeyForMetric("Release Speed", { top: 12, release: 6 })).toBe("release");
    expect(referenceKeyForMetric("Speed Retention Through Turn", { after_turn: 12, stem: 8 })).toBe("after_turn");
    expect(referenceKeyForMetric("Speed Retention Through Break", { top: 11, out_of_break: 9 })).toBe("out_of_break");
    expect(referenceKeyForMetric("Release Speed", { top: 10, out_of_break: 8 })).toBeNull();
  });

  it("reports measured, reference, delta and the 8-12 range, and is never used for scoring", () => {
    const refs = parseReferenceSpeeds(wheel)!;
    const check = buildReferenceSpeedCheck([
      { name: "Speed Retention Through Turn", unit: "mph", value: 10.5, status: "scored", detail: { netDisplacementMph: 1.38 } },
      { name: "Stride Consistency", unit: "ratio", value: 0.25 },
    ], refs);
    expect(check.used_for_scoring).toBe(false);
    expect(check.metrics).toHaveLength(1);
    expect(check.metrics[0]).toMatchObject({ measured_mph: 10.5, net_displacement_mph: 1.38, reference_mph: 12, delta_mph: -1.5, within_coach_range: true });
    expect(check.unmatched_references).toEqual(["stem"]);
  });
});
