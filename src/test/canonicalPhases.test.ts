import { describe, expect, it } from 'vitest'
import { canonicalPhaseScores } from '../../supabase/functions/analyze-athlete-video/canonicalPhases'

describe('canonical phase scores', () => {
  const groups = {
    release: ['Release'],
    stem: ['Stem', 'Vertical Stem', 'Shallow Stem', 'Flat Stem', 'Acceleration'],
    break: ['Break', 'Snap Back', 'Sink & Turn', 'Cross', 'Wheel Turn', 'Top Speed'],
    catch: ['Catch Window', 'Tracking', 'Secure', 'YAC (After Catch)', 'Turn Upfield', 'Sideline Control'],
  }
  for (const [key, names] of Object.entries(groups)) {
    for (const name of names) it(`maps ${name} by name`, () => {
      expect(canonicalPhaseScores([{ id: 'x', name }], { x: 88 }, [{ weight: 5, keypoint_mapping: { phase_id: 'x' } }])).toEqual({ [key]: 88 })
    })
  }
  it('combines scored catch phases using active phase weights, not order or count', () => {
    const phases = [{ id: 't', name: 'Tracking' }, { id: 'c', name: 'Catch Window' }, { id: 's', name: 'Secure' }]
    const metrics = [{ weight: 15, keypoint_mapping: { phase_id: 't' } }, { weight: 5, keypoint_mapping: { phase_id: 'c' } }, { active: false, weight: 80, keypoint_mapping: { phase_id: 'c' } }, { weight: 10, keypoint_mapping: { phase_id: 's' } }]
    expect(canonicalPhaseScores(phases, { t: 80, c: 99 }, metrics)).toEqual({ catch: 84.75 })
    expect(canonicalPhaseScores([...phases].reverse(), { t: 80, c: 99 }, metrics)).toEqual({ catch: 84.75 })
  })
  it('omits unmapped, unscored and zero-active-weight keys without inventing zeros', () => {
    expect(canonicalPhaseScores([{ id: 'r', name: 'Release' }, { id: 'b', name: 'Break' }], { b: 90 }, [{ weight: 5, keypoint_mapping: { phase_id: 'r' } }])).toEqual({})
  })
  it('retains a real score of zero', () => {
    expect(canonicalPhaseScores([{ id: 'b', name: 'Break' }], { b: 0 }, [{ weight: 5, keypoint_mapping: { phase_id: 'b' } }])).toEqual({ break: 0 })
  })
})