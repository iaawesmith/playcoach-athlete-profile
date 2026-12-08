import { describe, expect, it } from 'vitest'
import { describeAgainstTarget, scoreMetric } from '../../supabase/functions/analyze-athlete-video/scoring'

describe('target direction scoring', () => {
  it('missing direction keeps the original two-sided score', () => {
    expect(scoreMetric(0.01, 0.05, 0.0323)).toBeCloseTo(100 * Math.exp(-((0.04 / 0.0323) ** 2)), 6)
  })
  it('at_most scores 100 at or under the target', () => {
    expect(scoreMetric(0.01, 0.05, 0.0323, 'at_most')).toBe(100)
  })
  it('at_most scores only the amount over', () => {
    expect(scoreMetric(0.09, 0.05, 0.02, 'at_most')).toBeCloseTo(100 * Math.exp(-4), 6)
  })
  it('at_least scores 100 at or over the target', () => {
    expect(scoreMetric(8, 7, 1, 'at_least')).toBe(100)
  })
  it('at_least scores only the amount under', () => {
    expect(scoreMetric(5, 7, 1, 'at_least')).toBeCloseTo(100 * Math.exp(-4), 6)
  })
})

describe('target direction wording', () => {
  it('ratio gaps use percentage points without changing scoring', () => {
    expect(describeAgainstTarget(0.8, 0.9, 0.05, 'at_least', 'ratio')).toBe('short of the target by 10 percentage points')
    expect(scoreMetric(0.8, 0.9, 0.05, 'at_least')).toBeCloseTo(100 * Math.exp(-4), 6)
  })
  it('at_most good side is within the limit', () => {
    expect(describeAgainstTarget(0.01, 0.05, 0.02, 'at_most', 'yd')).toBe('within the limit')
  })
  it('at_least bad side is short of the target', () => {
    expect(describeAgainstTarget(3.76, 7, 1, 'at_least', 'mph')).toBe('short of the target by 3.24 mph')
  })
  it('at_least good side met the target', () => {
    expect(describeAgainstTarget(7.2, 7, 1, 'at_least', 'mph')).toBe('met the target')
  })
  it('target is on target only within 25% of tolerance', () => {
    expect(describeAgainstTarget(139.61, 140, 5, 'target', 'degrees')).toBe('on target')
    expect(describeAgainstTarget(154.2, 140, 15, 'target', 'degrees')).toBe('within range, 14.2° from target')
  })
})

describe('continuous Gaussian falloff', () => {
  it('path-ratio tolerance 0.03 keeps 1.00 at 100 and scores 1.01 about 89', () => {
    expect(scoreMetric(1, 1, 0.03, 'at_most')).toBe(100)
    expect(scoreMetric(1.01, 1, 0.03, 'at_most')).toBeCloseTo(89.48393, 5)
  })
  it('on target scores 100 and one tolerance away scores about 37', () => {
    expect(scoreMetric(10, 10, 2)).toBe(100)
    expect(scoreMetric(12, 10, 2)).toBeCloseTo(36.79, 2)
    expect(scoreMetric(8, 10, 2)).toBeCloseTo(36.79, 2)
  })
  it('small deviations inside tolerance lose points (no flat band)', () => {
    const s = scoreMetric(10.5, 10, 2)
    expect(s).toBeLessThan(100)
    expect(s).toBeCloseTo(100 * Math.exp(-0.0625), 6)
    expect(scoreMetric(11, 10, 2)).toBeLessThan(s)
  })
  it('one-sided targets fall off only on the bad side', () => {
    expect(scoreMetric(1.0, 1.05, 0.1, 'at_most')).toBe(100)
    expect(scoreMetric(1.1, 1.05, 0.1, 'at_most')).toBeCloseTo(100 * Math.exp(-0.25), 6)
    expect(scoreMetric(9, 7, 1, 'at_least')).toBe(100)
    expect(scoreMetric(6.5, 7, 1, 'at_least')).toBeCloseTo(100 * Math.exp(-0.25), 6)
  })
})
