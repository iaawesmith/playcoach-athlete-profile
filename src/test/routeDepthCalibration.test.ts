import { describe, expect, it } from 'vitest';
import { computeRouteDepthCalibration, prioritizeRouteDepthCalibration, selectedCalibrationMetadata, type RouteDepthCalibrationAudit, type RouteDepthResolvedCalibration } from '../../supabase/functions/analyze-athlete-video/routeDepthCalibration';
import type { RouteEvent } from '../../supabase/functions/analyze-athlete-video/segmentation';

const snap: RouteEvent = { detected: true, frame: 2, start: 2, end: 2, confidence: 1, detail: {} };
const breakEvent: RouteEvent = { detected: true, frame: 6, start: 5, end: 7, confidence: 0.9, detail: {} };
const hips: Array<[number, number]> = Array.from({ length: 10 }, (_, frame) => [100 + frame * 100, 500]);

function heightBase() {
  const resolved: RouteDepthResolvedCalibration = {
    pixelsPerYard: 200,
    source: 'height_based',
    perFrame: [200],
    confidence: 0.85,
    reason: 'height_based_per_frame_accepted',
    details: {},
  };
  const audit: RouteDepthCalibrationAudit = {
    selected_source: 'height_based',
    selected_ppy: 200,
    selected_mode: 'per_frame',
    selection_rule: 'old',
    candidates: [{ source: 'height_based', ppy: 200, status: 'used' }],
    per_frame_scale: { enabled: true },
    flags: [{ flag: 'depth_motion_present' }],
  };
  return { resolved, audit };
}

describe('route-depth calibration', () => {
  it('reports Wheel’s selected route ruler instead of the raw service body-width ruler', () => {
    const audit = { ...heightBase().audit, selected_source: 'route_depth' as const, selected_ppy: 383.549 };
    const result = { pixels_per_yard: 61.969, calibration_source: 'body_based', ...selectedCalibrationMetadata(audit) };
    expect(result).toEqual({ pixels_per_yard: 383.549, calibration_source: 'route_depth' });
  });

  it('reports Go’s selected height fallback instead of its raw service estimate', () => {
    const audit = { ...heightBase().audit, selected_ppy: 176.699 };
    const result = { pixels_per_yard: 76.53, calibration_source: 'body_based', ...selectedCalibrationMetadata(audit) };
    expect(result).toEqual({ pixels_per_yard: 176.699, calibration_source: 'height_based' });
  });

  it('uses horizontal hip displacement divided by measured upfield depth', () => {
    const result = computeRouteDepthCalibration({ hips, snapEvent: snap, breakEvent, expectedRouteDepthYards: 4, cameraAngle: 'sideline' });
    expect(result).toMatchObject({ accepted: true, pixelsPerYard: 100, reason: 'route_depth_snap_to_break' });
    expect(result.details).toMatchObject({ horizontalDisplacementPx: 400, verticalDisplacementExcluded: true, totalPathLengthExcluded: true, coordinate_space: 'original_frame_pixels' });
  });

  it('uses locally smoothed hips when an exact event-frame hip is missing', () => {
    const gapped = [...hips];
    gapped[6] = null;
    const result = computeRouteDepthCalibration({ hips: gapped, snapEvent: snap, breakEvent, expectedRouteDepthYards: 4, cameraAngle: 'sideline' });
    expect(result.accepted).toBe(true);
    expect(result.pixelsPerYard).toBe(100);
  });

  it('takes priority over height-based scale but not accepted dynamic scale', () => {
    const candidate = computeRouteDepthCalibration({ hips, snapEvent: snap, breakEvent, expectedRouteDepthYards: 4, cameraAngle: 'sideline' });
    const base = heightBase();
    const selected = prioritizeRouteDepthCalibration(base.resolved, base.audit, candidate);
    expect(selected.resolved).toMatchObject({ source: 'route_depth', pixelsPerYard: 100, perFrame: null });
    expect(selected.audit).toMatchObject({ selected_source: 'route_depth', selected_ppy: 100, selected_mode: 'single', per_frame_scale: null });
    expect(selected.audit.candidates).toContainEqual(expect.objectContaining({ source: 'height_based', status: 'computed_but_not_selected' }));

    const dynamic = prioritizeRouteDepthCalibration({ ...base.resolved, source: 'dynamic' as const, pixelsPerYard: 180 }, base.audit, candidate);
    expect(dynamic.resolved).toMatchObject({ source: 'dynamic', pixelsPerYard: 180 });
  });

  it('keeps the existing height-based fallback when no break or depth exists', () => {
    const noBreak = computeRouteDepthCalibration({ hips, snapEvent: snap, breakEvent: null, expectedRouteDepthYards: null, cameraAngle: 'sideline' });
    expect(noBreak).toMatchObject({ accepted: false, reason: 'no_break_event', pixelsPerYard: null });
    const base = heightBase();
    const fallback = prioritizeRouteDepthCalibration(base.resolved, base.audit, noBreak);
    expect(fallback.resolved).toBe(base.resolved);
    expect(fallback.audit).toMatchObject({ selected_source: 'height_based', selected_ppy: 200 });
    expect(fallback.audit.candidates[0]).toMatchObject({ source: 'route_depth', status: 'rejected', reason: 'no_break_event' });
  });
});
