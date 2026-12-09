import { describe, expect, it } from 'vitest'
import { ageGroup, buildYouthFallback, buildYouthPrompt, checkYouthCoaching, planCues } from '../../supabase/functions/analyze-athlete-video/youthCoaching'

const metrics = [
  { name: 'Plant Leg Extension', status: 'scored', score: 62, weight: 20, value: 147.61 },
  { name: 'Torso Angle at Release', status: 'scored', score: 96, weight: 30, value: 37.96 },
  { name: 'Stride Consistency', status: 'scored', score: 75, weight: 10, value: 0.25 },
  { name: 'Stem Path Straightness', status: 'scored', score: 91, weight: 10, value: 1.01 },
  { name: 'Break Step Count', status: 'skipped', reason: 'insufficient_stem_contacts', weight: 0 },
]
const good = { strengths: ['You came off the line low and strong.'], improvements: ['Bend your plant knee a little more when you cut.'], drills: ['Cone cuts: run to a cone and burst away.'], coach_message: 'Great job today! You looked fast. Keep it up.' }

describe('youth coaching', () => {
  it('prompt carries no numbers, metric names or skipped metrics', () => {
    const prompt = buildYouthPrompt(planCues(metrics, 'Out'), 'unknown')
    expect(prompt).not.toMatch(/\d+\.\d|°|%/)
    for (const n of ['Plant Leg Extension', 'Torso Angle', 'Stride Consistency', 'Break Step Count', 'Stem Path']) expect(prompt).not.toContain(n)
    expect(prompt).toContain('Bend your plant knee a little more when you cut.')
  })
  it('leads with strengths and picks the weakest cues to work on', () => {
    const plan = planCues(metrics, 'Out')
    expect(plan.strengths[0].good).toBe('You came off the line low and strong.')
    expect(plan.improvements.map((c) => c.fix)).toEqual(['Bend your plant knee a little more when you cut.', 'Your steps got choppy, keep them smooth and even.'])
  })
  it('accepts clean kid-friendly output', () => {
    expect(checkYouthCoaching(good, { route: 'Out' }).passed).toBe(true)
  })
  it.each([
    ['degrees', 'Your knee was 147.61° bent.'],
    ['metric name', 'Your Plant Leg Extension was short.'],
    ['score', 'You scored well on that cut.'],
    ['skipped', 'Step count was not evaluated.'],
    ['phase jargon', 'Run straight in the flat stem.'],
    ['yards', 'Your steps were a little over in yards.'],
  ])('rejects %s', (_label, sentence) => {
    expect(checkYouthCoaching({ ...good, improvements: [sentence] }, { route: 'Out' }).passed).toBe(false)
  })
  it('the cue-table fallback always passes the check', () => {
    for (const route of ['Out', 'Slant', 'Corner', 'Cross']) {
      expect(checkYouthCoaching(buildYouthFallback(planCues(metrics, route)), { route }).violations).toEqual([])
    }
    expect(checkYouthCoaching(buildYouthFallback(planCues([], 'Go')), { route: 'Go' }).violations).toEqual([])
  })
  it('reads an age band when present', () => {
    expect(ageGroup({ age_band: '6-8' })).toBe('younger')
    expect(ageGroup({ age_band: '9-12' })).toBe('older')
    expect(ageGroup({ athlete_level: 'high_school' })).toBe('unknown')
  })
})
