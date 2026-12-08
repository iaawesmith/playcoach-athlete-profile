import { describe, expect, it } from 'vitest'
import { detectSteps, applyStepBreaks, resolveStepBreaks, parseBreakSteps } from '../../supabase/functions/analyze-athlete-video/stepDetection'
import { applyGroundTruthEvents } from '../../supabase/functions/analyze-athlete-video/groundTruthEvents'
import type { RouteEvents } from '../../supabase/functions/analyze-athlete-video/segmentation'

const detected: RouteEvents = { snap: { detected: true, frame: 2, start: 2, end: 2, confidence: 1, detail: {} }, break: { detected: true, frame: 20, start: 20, end: 20, confidence: 1, detail: {} }, catch: null }
const strikes = [{ step: 1, frame: 10, foot: 'left' as const, ankleDisplacementPx: 2 }, { step: 2, frame: 15, foot: 'right' as const, ankleDisplacementPx: 3 }, { step: 3, frame: 22, foot: 'left' as const, ankleDisplacementPx: 2 }]
describe('step detection and break resolution', () => {
  it('detects alternating local ankle minima only after snap, not static stance', () => {
    const points = Array.from({ length: 40 }, () => [Array.from({ length: 33 }, () => [10, 10])])
    const scores = points.map(() => [Array(33).fill(1)])
    for (const [ankle, lows] of [[27, [12, 24]], [28, [18, 30]]] as const) {
      let x = 10
      for (let f = 0; f < 40; f++) { x += f <= 5 ? 0 : lows.includes(f as never) ? 2 : 8; points[f][0][ankle] = [x, 10] }
    }
    expect(detectSteps(points, scores, 5).steps.map(s => [s.step, s.frame, s.foot])).toEqual([[1, 12, 'left'], [2, 18, 'right'], [3, 24, 'left'], [4, 30, 'right']])
    scores[17][0][28] = 0.1
    expect(detectSteps(points, scores, 5).steps.some(s => s.frame === 18)).toBe(false)
  })
  it('resolves Cross teaching steps 1 and 3 and reports signed disagreement', () => {
    expect(resolveStepBreaks([1, 3], strikes, { snap: 7, breaks: [10, 19], catch: 79 }).map(r => [r.step_frame, r.delta_frames])).toEqual([[10, 0], [22, 3]])
  })
  it('preserves hand-labelled priority over resolved steps', () => {
    const stepEvents = applyStepBreaks(detected, [3], strikes, true)
    expect(stepEvents.break).toMatchObject({ frame: 22 })
    expect(applyGroundTruthEvents({ snap: 2, breaks: [19], catch: null }, stepEvents, true, true).break).toMatchObject({ frame: 19 })
  })
  it('preserves detector behavior when no steps or requested strike is missing', () => {
    expect(applyStepBreaks(detected, null, strikes, true)).toBe(detected)
    expect(applyStepBreaks(detected, [4, 7], strikes, true)).toBe(detected)
    expect(applyStepBreaks(detected, [], strikes, false)).toBe(detected)
  })
  it('rejects invalid coach step lists', () => {
    expect(parseBreakSteps([1, 3])).toEqual([1, 3])
    expect(parseBreakSteps([3, 1])).toBeNull()
    expect(parseBreakSteps([0])).toBeNull()
  })
})