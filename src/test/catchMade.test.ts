import { describe, expect, it } from 'vitest'
import { catchMade } from '../../supabase/functions/analyze-athlete-video/catchMade'
import { measurementCoverage } from '../../supabase/functions/analyze-athlete-video/measurementQuality'

describe('Catch Made', () => {
  it('scores caught exactly 99', () => expect(catchMade({ catch_status: 'caught' })).toMatchObject({ value: 1, score: 99, status: 'scored' }))
  it('scores dropped exactly 40', () => expect(catchMade({ catch_status: 'dropped' })).toMatchObject({ value: 0, score: 40, status: 'scored' }))
  it('accepts the existing yes label without interpreting solo as no ball', () => expect(catchMade({ catch_status: 'yes', people_in_video: 'solo' }).score).toBe(99))
  it('skips missing status with no_catch_status', () => expect(catchMade({})).toMatchObject({ score: null, status: 'skipped', reason: 'no_catch_status' }))
  it('skips a no-ball rep even with a contradictory status', () => expect(catchMade({ catch_status: 'caught', people_in_video: 'solo', catch_included: false })).toMatchObject({ score: null, reason: 'no_catch_status' }))
  it('does not infer dropped from the old no or partial labels', () => {
    expect(catchMade({ catch_status: 'no' }).score).toBeNull()
    expect(catchMade({ catch_status: 'partial' }).score).toBeNull()
  })
  it('adds only five weight to aggregation', () => {
    const result = measurementCoverage([{ name: 'existing', score: 79, status: 'scored', weight: 100 }, { name: 'Catch Made', weight: 5, ...catchMade({ catch_status: 'caught' }) }], 50)
    expect(result.activeWeight).toBe(105)
    expect(result.aggregateScore).toBe(80)
  })
  it('missing catch evidence cannot lower coverage or an aggregate, even without skip renormalization', () => {
    const result = measurementCoverage([{ name: 'existing', score: 79, status: 'scored', weight: 100, keypoint_mapping: { phase_id: 'r' } }, { name: 'Catch Made', weight: 5, keypoint_mapping: { phase_id: 'c' }, ...catchMade({}) }], 100, false, [{ id: 'r', name: 'Release' }, { id: 'c', name: 'Catch Window' }])
    expect(result.aggregateScore).toBe(79)
    expect(result.unmeasuredPhases).toEqual([])
    expect(result.activeWeight).toBe(100)
  })
})