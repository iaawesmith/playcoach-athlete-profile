import { describe, expect, it } from "vitest";
import {
  applyGroundTruthEvents,
  compareRouteEvents,
  parseGroundTruthEvents,
} from "../../supabase/functions/analyze-athlete-video/groundTruthEvents";
import { anchorPhaseWindows, type RouteEvent, type RouteEvents } from "../../supabase/functions/analyze-athlete-video/segmentation";
import { computeRouteDepthCalibration } from "../../supabase/functions/analyze-athlete-video/routeDepthCalibration";

const event = (frame: number): RouteEvent => ({ detected: true, frame, start: frame, end: frame, confidence: 0.8, detail: { method: "detector" } });
const missing = (): RouteEvent => ({ detected: false, reason: "not_detected", detail: {} });
const detected: RouteEvents = { snap: event(25), break: event(235), catch: missing() };

describe("hand-labelled ground-truth events", () => {
  it("accepts ordered in-range labels and rejects invalid partial labels", () => {
    expect(parseGroundTruthEvents({ snap: 37, breaks: [80, 110], catch: 182 }, 240)).toEqual({ snap: 37, breaks: [80, 110], catch: 182 });
    expect(parseGroundTruthEvents({ snap: 37, breaks: [110, 80], catch: 182 }, 240)).toBeNull();
    expect(parseGroundTruthEvents({ snap: 37, breaks: [80, 110], catch: 240 }, 240)).toBeNull();
    expect(parseGroundTruthEvents(null, 240)).toBeNull();
  });

  it("uses Wheel's labelled snap, last break and catch while retaining both breaks", () => {
    const used = applyGroundTruthEvents({ snap: 37, breaks: [80, 110], catch: 182 }, detected, true, true);
    expect(used.snap).toMatchObject({ frame: 37, detail: { method: "hand_labelled" } });
    expect(used.break).toMatchObject({ frame: 110 });
    expect(used.breaks?.map((item) => item.detected ? item.frame : null)).toEqual([80, 110]);
    expect(used.catch).toMatchObject({ frame: 182 });
  });

  it("keeps Go's break inapplicable and supports a labelled catch", () => {
    const used = applyGroundTruthEvents({ snap: 8, breaks: [], catch: 100 }, { snap: event(7), break: null, catch: missing() }, false, true);
    expect(used.break).toBeNull();
    expect(used.breaks).toEqual([]);
    expect(used.catch).toMatchObject({ frame: 100 });
  });

  it("anchors Cross's plant phase to the labelled second break", () => {
    const used = applyGroundTruthEvents({ snap: 7, breaks: [19, 44], catch: 79 }, { snap: event(7), break: event(50), catch: event(79) }, true, true);
    const phases = [
      { id: "release", name: "Release", proportion_weight: 15, frame_buffer: 3 },
      { id: "stem", name: "Shallow Stem", proportion_weight: 25, frame_buffer: 3 },
      { id: "cross", name: "Cross", proportion_weight: 25, frame_buffer: 4 },
      { id: "catch", name: "Catch Window", proportion_weight: 25, frame_buffer: 3 },
    ];
    const windows = anchorPhaseWindows(120, phases, used, (count, group) => {
      const each = Math.floor(count / group.length);
      return Object.fromEntries(group.map((phase, index) => [phase.id, { start: index * each, end: index === group.length - 1 ? count - 1 : (index + 1) * each - 1 }]));
    });
    expect(windows.find((phase) => phase.id === "cross")?.window).toEqual({ start: 40, end: 48 });
  });

  it("uses Wheel's labelled break 110 for route-depth scale, not detected break 235", () => {
    const labels = { snap: 37, breaks: [80, 110], catch: 182 };
    const used = applyGroundTruthEvents(labels, detected, true, true);
    const hips = Array.from({ length: 240 }, (_, frame) => [frame * 5, 500] as [number, number]);
    const calibration = computeRouteDepthCalibration({ hips, snapEvent: used.snap, breakEvent: used.break, expectedRouteDepthYards: 5, cameraAngle: "sideline" });
    expect(calibration).toMatchObject({ accepted: true, pixelsPerYard: 73 });
    expect(calibration.details).toMatchObject({ snapFrame: 37, breakFrame: 110 });
  });

  it("records Wheel detector deltas without replacing detector evidence", () => {
    const labels = { snap: 37, breaks: [80, 110], catch: 182 };
    const used = applyGroundTruthEvents(labels, detected, true, true);
    const comparison = compareRouteEvents(detected, used, labels);
    expect(comparison.detected).toEqual({ snap: 25, breaks: [235], catch: null });
    expect(comparison.used).toEqual({ snap: 37, breaks: [80, 110], catch: 182 });
    expect(comparison.deltas).toMatchObject({
      snap: { delta_frames: -12 },
      breaks: [{ delta_frames: null }, { detected_frame: 235, labelled_frame: 110, delta_frames: 125 }],
      catch: { detected_frame: null, labelled_frame: 182, delta_frames: null },
    });
  });

  it("leaves an ordinary unlabelled run on the detector path", () => {
    const comparison = compareRouteEvents(detected, detected, null);
    expect(comparison.used).toEqual(comparison.detected);
    expect(comparison.labelled).toBeNull();
    expect(comparison.deltas).toBeNull();
  });
});
