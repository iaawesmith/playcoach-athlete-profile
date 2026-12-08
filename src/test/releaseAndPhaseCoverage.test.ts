import { describe, expect, it } from 'vitest';
import { releaseSamplingWindow, isReleasePhaseName } from '../../supabase/functions/analyze-athlete-video/releaseSampling';
import { measurementCoverage, measurementCoverageReason } from '../../supabase/functions/analyze-athlete-video/measurementQuality';

describe('release angle sampling window', () => {
  it('samples snap+2 through snap+8', () => {
    expect(releaseSamplingWindow(8, 300)).toEqual({ start: 10, end: 16 });
  });
  it('has no window without a snap', () => {
    expect(releaseSamplingWindow(null, 300)).toBeNull();
  });
  it('recognises release phases only', () => {
    expect(isReleasePhaseName('Release')).toBe(true);
    expect(isReleasePhaseName('Break')).toBe(false);
  });
});

describe('phase coverage', () => {
  const phases = [{ id: 'rel', name: 'Release' }, { id: 'brk', name: 'Break' }];
  const m = (name: string, phase: string, weight: number, scored: boolean) => ({
    name, weight, status: scored ? 'scored' : 'skipped', score: scored ? 100 : null, keypoint_mapping: { phase_id: phase },
  });
  it('is not gradable when every metric of a phase failed, even above the weight threshold', () => {
    const c = measurementCoverage([m('Release Speed', 'rel', 64, true), m('Plant Leg Extension', 'brk', 28, false), m('Torso Angle at Break', 'brk', 8, false)], 50, true, phases);
    expect(c.resultStatus).toBe('not_gradable');
    expect(c.unmeasuredPhases).toEqual([{ id: 'brk', name: 'Break', activeWeight: 36, scoredWeight: 0 }]);
  });
  it('rejects a phase with only 40% scored even when overall weight passes', () => {
    const c = measurementCoverage([m('A', 'rel', 50, true), m('B', 'brk', 30, false), m('Sink Depth', 'brk', 20, true)], 50, true, phases);
    expect(c.resultStatus).toBe('not_gradable');
    expect(c.aggregateScore).toBeNull();
  });
  it('rejects the Cross 10-of-46 case and names the shortfall', () => {
    const c = measurementCoverage([m('Release', 'rel', 54, true), m('Plant Leg Extension', 'brk', 28, false), m('Torso Angle at Break', 'brk', 8, false), m('Break Sharpness', 'brk', 10, true)], 50, true, phases);
    expect(c.scoredWeightPercent).toBe(64);
    expect(c.aggregateScore).toBeNull();
    expect(measurementCoverageReason(c, 50)).toBe('phase_under_measured:Break (10 of 46 weight scored)');
  });
  it('rejects current Cross with zero of 46 break weight scored', () => {
    const c = measurementCoverage([m('Release', 'rel', 54, true), m('Plant Leg Extension', 'brk', 38, false), m('Torso Angle at Break', 'brk', 8, false)], 50, true, phases);
    expect(measurementCoverageReason(c, 50)).toBe('phase_under_measured:Break (0 of 46 weight scored)');
    expect(c.resultStatus).toBe('not_gradable');
  });
  it('accepts exactly 50% scored phase weight', () => {
    const c = measurementCoverage([m('A', 'rel', 54, true), m('B', 'brk', 23, false), m('C', 'brk', 23, true)], 50, true, phases);
    expect(c.resultStatus).toBe('gradable');
    expect(c.aggregateScore).toBe(100);
  });
  it('still rejects overall weight below min_metrics_threshold with each phase at 50%', () => {
    const c = measurementCoverage([m('A', 'rel', 27, true), m('B', 'rel', 27, false), m('C', 'brk', 23, true), m('D', 'brk', 23, false)], 60, true, phases);
    expect(c.unmeasuredPhases).toEqual([]);
    expect(c.aggregateScore).toBeNull();
    expect(c.resultStatus).toBe('not_gradable');
  });
  it('ignores inactive and zero-weight metrics in phase coverage', () => {
    const c = measurementCoverage([m('A', 'rel', 100, true), m('Zero', 'brk', 0, false), { ...m('Inactive', 'brk', 100, false), active: false }], 50, true, phases);
    expect(c.resultStatus).toBe('gradable');
    expect(c.activeWeight).toBe(100);
  });
});
