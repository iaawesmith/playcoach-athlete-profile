import { describe, expect, it } from 'vitest';
import { releaseSamplingWindow, isReleasePhaseName } from '../../supabase/functions/analyze-athlete-video/releaseSampling';
import { measurementCoverage } from '../../supabase/functions/analyze-athlete-video/measurementQuality';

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
    expect(c.unmeasuredPhases).toEqual([{ id: 'brk', name: 'Break' }]);
  });
  it('stays gradable when one metric covers each phase', () => {
    const c = measurementCoverage([m('A', 'rel', 50, true), m('B', 'brk', 30, false), m('Sink Depth', 'brk', 20, true)], 50, true, phases);
    expect(c.resultStatus).toBe('gradable');
  });
});
