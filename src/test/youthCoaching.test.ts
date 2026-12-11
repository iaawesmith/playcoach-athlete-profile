import { describe, expect, it } from 'vitest'
import { FILLER, pinSpecificAdvice, athleteBand, planHistory, buildYouthFallback, buildYouthPrompt, checkYouthCoaching, planCues } from '../../supabase/functions/analyze-athlete-video/youthCoaching'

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
    const prompt = buildYouthPrompt(planCues(metrics, 'Out'), 'ages_10_12')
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
  it('a high-scoring rep still works on its lowest-scoring metric', () => {
    const high = [
      { name: 'Torso Angle at Release', status: 'scored', score: 85, weight: 32 },
      { name: 'Stride Consistency', status: 'scored', score: 93, weight: 20 },
      { name: 'Plant Leg Extension', status: 'scored', score: 92, weight: 38 },
    ]
    const plan = planCues(high, 'Slant')
    expect(plan.improvements[0].fix).toBe('Get your chest further over your toes as you start.')
    expect(plan.strengths.map((c) => c.good)).not.toContain('You came off the line low and strong.')
    const pinned = pinSpecificAdvice({ ...good, improvements: ['Keep doing what you did.'], drills: ['Run slants again.'] }, plan)
    expect(pinned.improvements[0]).toBe('Get your chest further over your toes as you start.')
    expect(pinned.drills[0]).toMatch(/^Lean starts/)
  })
  it.each(['Keep doing what you did on your slant.', 'Keep it up!', 'Do it again.', 'Make it a habit every time.', 'Run slants again and try to be smooth.'])('rejects filler advice: %s', (line) => {
    expect(checkYouthCoaching({ ...good, improvements: [line] }, { route: 'Slant' }).passed).toBe(false)
  })
  it('no cue-table advice is filler', () => {
    const plan = planCues([], 'Go')
    expect(buildYouthFallback(plan).improvements[0]).not.toMatch(FILLER)
  })
  it('reads the front-end bands', () => {
    expect(athleteBand({ athlete_level: 'Ages 6-9' })).toBe('ages_6_9')
    expect(athleteBand({ athlete_level: 'Ages 10-12' })).toBe('ages_10_12')
    expect(athleteBand({ athlete_level: 'Freshman' })).toBe('freshman')
    expect(athleteBand({ athlete_level: 'JV' })).toBe('jv')
    expect(athleteBand({ athlete_level: 'Varsity' })).toBe('varsity')
    expect(athleteBand({ athlete_level: 'unknown' })).toBe('ages_10_12')
  })
  it('high school voice may say stem; kids may not', () => {
    const out = { ...good, improvements: ['Run a true stem to the breakpoint.'] }
    expect(checkYouthCoaching(out, { route: 'Out', band: 'varsity' }).passed).toBe(true)
    expect(checkYouthCoaching(out, { route: 'Out', band: 'ages_6_9' }).passed).toBe(false)
  })
})

describe('coaching history', () => {
  const s = (release: number, stem = 90, brk = 90, c = 99) => ({ scores: { release, stem, break: brk, catch: c }, improvements: ['Get your chest further over your toes as you start.'] })
  it('first rep: no comparison allowed', () => {
    const h = planHistory({ release: 80 }, [])
    expect(h.firstRep).toBe(true)
    expect(checkYouthCoaching({ ...good, coach_message: 'Great job. You did better than last time.' }, { route: 'Slant', history: h }).passed).toBe(false)
  })
  it('a change under 10 points is noise', () => {
    const h = planHistory({ release: 89, stem: 90, break: 90, catch: 99 }, [s(80)])
    expect(h.improved).toEqual([])
    expect(h.lastFocus).toEqual({ phase: 'release', moved: false })
    expect(checkYouthCoaching({ ...good, coach_message: 'Great job. Your start improved.' }, { route: 'Slant', history: h }).passed).toBe(false)
  })
  it('10+ points counts as progress', () => {
    const h = planHistory({ release: 90, stem: 90, break: 90, catch: 99 }, [s(80)])
    expect(h.improved).toEqual(['release'])
    expect(h.lastFocus?.moved).toBe(true)
  })
  it('a strict trend across three sessions counts', () => {
    expect(planHistory({ release: 86 }, [s(80), s(83)]).improved).toEqual(['release'])
    expect(planHistory({ release: 86 }, [s(83)]).improved).toEqual([])
  })
  it('a meaningful drop becomes the focus and is never called worse', () => {
    const h = planHistory({ release: 95, stem: 95, break: 70, catch: 99 }, [s(95, 95, 90)])
    expect(h.dropped).toEqual(['break'])
    const plan = planCues([
      { name: 'Torso Angle at Release', status: 'scored', score: 60, weight: 30 },
      { name: 'Plant Leg Extension', status: 'scored', score: 75, weight: 30 },
    ], 'Slant', h.dropped)
    expect(plan.improvements[0].fix).toBe('Bend your plant knee a little more when you cut.')
    expect(checkYouthCoaching({ ...good, coach_message: 'Nice rep. Your cut got worse.' }, { route: 'Slant', history: h }).passed).toBe(false)
  })
  it('persistence from the third session, and fallbacks pass for every band', () => {
    const h = planHistory({ release: 90 }, [s(80), s(81)])
    expect(h.persistence).toBe(true)
    for (const band of ['ages_6_9', 'ages_10_12', 'freshman', 'jv', 'varsity'] as const) {
      for (const hist of [null, h, planHistory({ release: 85 }, [s(84)])]) {
        expect(checkYouthCoaching(buildYouthFallback(planCues(metrics, 'Slant'), band, hist), { route: 'Slant', band, history: hist }).violations).toEqual([])
      }
    }
  })
})
