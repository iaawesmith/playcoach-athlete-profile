// Athlete-facing coaching for young athletes (ages 6-12). Pure: no Deno/Supabase
// imports, unit-tested from src/test. The model only ever sees body cues and
// strong/needs-work buckets — never values, targets, scores or metric names —
// and every response is checked again before it is saved.

import { ALWAYS_BANNED, SOLO_BANNED, splitSentences } from './prompt.ts'

export type YouthCoaching = { strengths: string[]; improvements: string[]; drills: string[]; coach_message: string }
export type AgeGroup = 'younger' | 'older' | 'unknown'

type Cue = { good: string; fix: string; drill: string }

const CUT_DRILL = 'Cone cuts: jog to a cone, sink low, bend your plant knee and burst away. Do five each way.'
const LINE_DRILL = 'Line runs: pick a painted line and run right on top of it to a cone, then cut. Do it six times.'
const SHARP_CUT: Cue = { good: 'You made a sharp, quick cut.', fix: 'Make your cut quick and sharp instead of a big round turn.', drill: CUT_DRILL }

// Keyed by lowercase metric name. Unknown metrics are left out entirely.
const CUES: Record<string, Cue> = {
  'plant leg extension': { good: 'You bent your plant knee nicely when you cut.', fix: 'Bend your plant knee a little more when you cut.', drill: CUT_DRILL },
  'torso angle at release': { good: 'You came off the line low and strong.', fix: 'Get your chest further over your toes as you start.', drill: 'Lean starts: stand tall, lean forward until you have to run, then drive three hard steps and stop. Do it eight times.' },
  'torso angle at break': { good: 'You kept your chest down when you turned.', fix: 'Keep your chest down and over your knees as you turn.', drill: 'Low turns: jog to a cone, sink your hips and turn around it with your chest down. Do six turns each way.' },
  'stride consistency': { good: 'Your steps were smooth and even.', fix: 'Your steps got choppy, keep them smooth and even.', drill: 'Stick steps: run over a row of sticks spaced the same, keeping every step the same size. Go through six times.' },
  'stem path straightness': { good: 'You ran a nice straight line before your cut.', fix: 'Run a straighter line before your cut.', drill: LINE_DRILL },
  'cross path discipline': { good: 'You ran a nice straight line across the field.', fix: 'Run a straighter line as you go across the field.', drill: LINE_DRILL },
  'crossing depth consistency': { good: 'You stayed on the same line across the field.', fix: 'Stay on the same line as you run across the field.', drill: LINE_DRILL },
  'break step count': { good: 'Your feet were quick when you cut.', fix: 'Use short, quick steps right before you cut.', drill: 'Quick feet: chop your feet fast with tiny steps, then cut at the cone. Do it six times.' },
  'sink depth': { good: 'You sank your hips nicely before you cut.', fix: 'Sink your hips and bend that inside knee before you cut.', drill: 'Sit and go: run, drop your hips like sitting in a chair, then explode out. Do it six times.' },
  'footwork in-bounds': { good: 'You kept your feet in bounds when you caught it.', fix: 'Tap both feet down inside the line when you catch.', drill: 'Sideline taps: catch a toss near a line and tap both feet in. Catch ten in a row.' },
  'release drive extension': { good: 'You pushed off hard with your first steps.', fix: 'Push the ground hard with your first steps off the line.', drill: 'Wall drives: lean on a wall, drive your knees up fast, then sprint five steps away. Do it six times.' },
  'release speed': { good: 'You got going fast right away.', fix: 'Explode off the line with fast, powerful steps.', drill: 'Get-off starts: from your stance, explode for three hard steps, then stop. Do it eight times.' },
  'top speed': { good: 'You really got moving at full speed.', fix: 'Pump your arms and keep running hard all the way.', drill: 'Build-up sprints: start slow, then get faster and faster until you are flying. Do four of them.' },
  'speed retention': { good: 'You kept your speed through your cut.', fix: 'Keep your speed up into your cut instead of slowing way down.', drill: 'Speed cuts: run hard to a cone and cut without stopping your feet. Do five each way.' },
  'hands extension at catch': { good: 'You reached out with your hands to catch the ball.', fix: 'Reach your hands out to the ball, away from your body.', drill: 'Wall catches: toss a ball off a wall and catch it with your arms out. Catch twenty in a row.' },
  'head turn timing': { good: 'You looked back for the ball at the right time.', fix: 'Turn your head back to look for the ball a little sooner.', drill: 'Look-back drill: jog, and when a partner yells ball, whip your head around. Do it eight times.' },
  'hip stability': { good: 'Your body stayed steady and balanced.', fix: 'Keep your belly tight so your body stays steady.', drill: 'Balance holds: stand on one foot for a slow count of ten, then switch. Do three on each foot.' },
  'break angle': SHARP_CUT,
  'break sharpness': SHARP_CUT,
  'turn radius': SHARP_CUT,
  'flat break plant': SHARP_CUT,
  'wheel turn plant': SHARP_CUT,
}

export function cueFor(name: string): Cue | null {
  return CUES[name.trim().toLowerCase()] ?? null
}

/** Ages 6-8 → younger, 9-12 → older. Reads `age_band` or `athlete_age` when present. */
export function ageGroup(context: Record<string, unknown>): AgeGroup {
  const age = Number(context.athlete_age)
  if (Number.isFinite(age) && age > 0) return age <= 8 ? 'younger' : 'older'
  const band = typeof context.age_band === 'string' ? context.age_band.toLowerCase() : ''
  const nums = band.match(/\d+/g)?.map(Number) ?? []
  if (nums.length) return Math.max(...nums) <= 8 ? 'younger' : 'older'
  if (/young|little|junior|mini/.test(band)) return 'younger'
  return 'unknown'
}

type MetricLike = { name: string; status?: string; score?: unknown; weight?: unknown }

export type CuePlan = { route: string; strengths: Cue[]; improvements: Cue[] }

/** Picks body cues from scored, weighted metrics. Unscored metrics are never mentioned. */
export function planCues(metrics: MetricLike[], route: string): CuePlan {
  const scored = metrics
    .filter((m) => m.status === 'scored' && typeof m.score === 'number' && !(typeof m.weight === 'number' && m.weight <= 0))
    .map((m) => ({ cue: cueFor(m.name), score: m.score as number }))
    .filter((m): m is { cue: Cue; score: number } => m.cue !== null)
  const seen = new Set<Cue>()
  const uniq = (list: typeof scored) => list.filter((m) => (seen.has(m.cue) ? false : (seen.add(m.cue), true)))
  // The lowest-scoring measured metric is always the first improvement, whatever the overall
  // score: there is always a weakest thing, so improvements are never generic.
  const ascending = [...scored].sort((a, b) => a.score - b.score)
  const lowest = ascending[0]
  const worst = lowest ? [lowest, ...uniq(ascending.slice(1).filter((m) => m.score < 90 && m.cue !== lowest.cue)).slice(0, 1)] : []
  if (lowest) seen.add(lowest.cue)
  const best = uniq([...scored].sort((a, b) => b.score - a.score).filter((m) => m.score >= 80 && !worst.some((w) => w.cue === m.cue))).slice(0, 3)
  return { route: route.trim(), strengths: best.map((m) => m.cue), improvements: worst.map((m) => m.cue) }
}

const AGE_TEXT: Record<AgeGroup, string> = {
  younger: 'The athlete is 6 to 8 years old. Use very simple, everyday words a first grader knows. Keep sentences under 10 words.',
  older: 'The athlete is 9 to 12 years old. Use simple words. Keep sentences under 14 words.',
  unknown: 'The athlete is between 6 and 12 years old. Use simple words a young kid knows. Keep sentences short.',
}

export const YOUTH_SYSTEM = [
  'You are a kind, upbeat youth football coach talking to one young receiver after a rep.',
  'Reply with JSON only: {"strengths": [..], "improvements": [..], "drills": [..], "coach_message": ".."}.',
  'strengths, improvements and drills each have 1 to 3 short items. coach_message is 2 or 3 short sentences.',
  'Talk to the athlete as "you". Be encouraging, never harsh. Lead with what they did well.',
  'Use only the coaching ideas given. Do not add anything else you think happened.',
  'Improvements must be the exact body actions given under Things to work on, the first one first. Drills must each name a setup, a focus and how many times, matching those improvements.',
  'Never tell them to keep doing what they did, keep it up, do it again or make it a habit in improvements or drills; always give the next thing to chase.',
  'Never write any digit or number from a measurement, no degrees, percentages, yards, speeds or scores.',
  'Never use technical words such as phase, stem, release, plant-foot contact, metric, target, score, confidence or measured.',
  'Never say that something was not measured, skipped or could not be checked.',
  'This was a solo rep: never mention a defender, quarterback, snap, throw or coverage.',
  'Never use words like elite, perfect, flawless, pro or dominant.',
].join('\n')

export function buildYouthPrompt(plan: CuePlan, age: AgeGroup, retryNote = ''): string {
  const lines = [
    `Route: ${plan.route.toLowerCase()} route.`,
    AGE_TEXT[age],
    '',
    'Things they did well (coaching ideas):',
    ...(plan.strengths.length ? plan.strengths.map((c) => `- ${c.good}`) : ['- They ran their whole route hard from start to finish.']),
    '',
    'Things to work on (coaching ideas):',
    ...plan.improvements.map((c) => `- ${c.fix}`),
    '',
    'Drills (one for each thing to work on):',
    ...plan.improvements.map((c) => `- ${c.drill}`),
    '',
    'Write it in your own friendly words. JSON only.',
  ]
  return lines.join('\n') + retryNote
}

const NEXT_STEP: Cue = { good: '', fix: 'Drive your first three steps harder off the line.', drill: 'Start in your stance and explode for three hard steps, then stop. Do it eight times.' }

/** Improvements and drills always come verbatim from the cue table for the weakest measured
 *  metrics, so the model cannot soften them into "keep doing what you did". */
export function pinSpecificAdvice(out: YouthCoaching, plan: CuePlan): YouthCoaching {
  const cues = plan.improvements.length ? plan.improvements : [NEXT_STEP]
  return { ...out, improvements: cues.map((c) => c.fix), drills: [...new Set(cues.map((c) => c.drill))].slice(0, 3) }
}

export function parseYouthResponse(text: string): YouthCoaching | null {
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) return null
  try {
    const raw = JSON.parse(match[0]) as Record<string, unknown>
    const list = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string').map((s) => s.trim()).filter(Boolean) : [])
    return {
      strengths: list(raw.strengths),
      improvements: list(raw.improvements),
      drills: list(raw.drills),
      coach_message: typeof raw.coach_message === 'string' ? raw.coach_message.trim() : '',
    }
  } catch {
    return null
  }
}

export const INTERNAL_METRIC_NAMES = [
  'Plant Leg Extension', 'Stem Path Straightness', 'Torso Angle at Release', 'Torso Angle at Break', 'Stride Consistency',
  'Break Step Count', 'Sink Depth', 'Footwork In-Bounds', 'Cross Path Discipline', 'Release Drive Extension',
]

const MEASUREMENT_WORDS: Array<[string, RegExp]> = [
  ['digit', /\d/],
  ['measurement unit', /°|%|\b(degrees?|percent(age)?|ratios?|yards?|yds?|pixels?|px|mph|inches|cm)\b/i],
  ['score/target language', /\b(score[sd]?|scoring|target|tolerance|limit|out of|metric|measure[sd]?|measurement)\b/i],
  ['skipped/failed language', /\b(skipped|not evaluated|evaluat\w*|couldn'?t|could not|unable|low confidence|confidence|failed|unmeasur\w*|not gradable|missing)\b/i],
  ['phase jargon', /\b(phases?|stem|plant[- ]foot contact|release window|YAC)\b/i],
]

// Improvements and drills must never ask the athlete to simply repeat what they already did.
export const FILLER = /\b(keep (doing|it up|at it|that up|running|practicing)|do (it|that|this) again|(run|try) (it|them|slants?|routes?|that|the route)\b[^.]*\bagain|again and again|make (it|that|this) a habit|same as (before|last time)|just like (that|you did)|more of the same)\b/i

export type YouthCheck = { passed: boolean; violations: string[] }

export function checkYouthCoaching(out: YouthCoaching | null, opts: { metricNames?: string[]; route?: string; solo?: boolean } = {}): YouthCheck {
  if (!out) return { passed: false, violations: ['response was not valid JSON'] }
  const v: string[] = []
  for (const key of ['strengths', 'improvements', 'drills'] as const) {
    if (out[key].length < 1 || out[key].length > 3) v.push(`${key} must have 1 to 3 items`)
  }
  const sentences = splitSentences(out.coach_message).length
  if (sentences < 2 || sentences > 3) v.push(`coach_message must be 2 or 3 sentences (got ${sentences})`)
  const text = [...out.strengths, ...out.improvements, ...out.drills, out.coach_message].join('\n')
  for (const [label, re] of MEASUREMENT_WORDS) if (re.test(text)) v.push(label)
  const advice = [...out.improvements, ...out.drills].join('\n')
  if (FILLER.test(advice)) v.push('repeat-what-you-did filler in improvements or drills')
  const names = [...INTERNAL_METRIC_NAMES, ...(opts.metricNames ?? [])]
  for (const n of names) if (n.trim() && text.toLowerCase().includes(n.trim().toLowerCase())) v.push(`metric name "${n.trim()}"`)
  for (const [label, re] of ALWAYS_BANNED) if (re.test(text)) v.push(`level-of-play word "${label}"`)
  if (opts.solo !== false) {
    const routeFree = opts.route ? text.split(new RegExp(`\\b${opts.route.trim()}\\b`, 'gi')).join('') : text
    for (const [label, re] of SOLO_BANNED) if (re.test(routeFree)) v.push(`"${label}" on a solo rep`)
  }
  return { passed: v.length === 0, violations: [...new Set(v)] }
}

/** Built from the cue table only; always passes the check. */
export function buildYouthFallback(plan: CuePlan): YouthCoaching {
  const strengths = plan.strengths.length ? plan.strengths.map((c) => c.good) : ['You ran your whole route hard from start to finish.']
  const { improvements, drills } = pinSpecificAdvice({ strengths, improvements: [], drills: [], coach_message: '' }, plan)
  const route = plan.route ? `${plan.route.toLowerCase()} route` : 'route'
  const coach_message = `Nice work on your ${route} today! ${strengths[0]} Keep practicing and have fun out there.`
  return { strengths, improvements, drills: drills.slice(0, 3), coach_message }
}

/** Not-gradable runs: nothing measured to talk about, and never say why. */
export function notGradableYouthCoaching(): YouthCoaching {
  return { strengths: [], improvements: [], drills: [], coach_message: 'Thanks for getting out there and running your route! Keep practicing, and film another rep soon.' }
}
