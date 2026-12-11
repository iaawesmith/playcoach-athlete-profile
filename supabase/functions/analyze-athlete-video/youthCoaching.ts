// Athlete-facing coaching for young athletes (ages 6-12). Pure: no Deno/Supabase
// imports, unit-tested from src/test. The model only ever sees body cues and
// strong/needs-work buckets — never values, targets, scores or metric names —
// and every response is checked again before it is saved.

import { ALWAYS_BANNED, SOLO_BANNED, splitSentences } from './prompt.ts'

export type YouthCoaching = { strengths: string[]; improvements: string[]; drills: string[]; coach_message: string }
export type AgeBand = 'ages_6_9' | 'ages_10_12' | 'freshman' | 'jv' | 'varsity'
export type Voice = 'young' | 'kid' | 'hs'
export type CanonicalKey = 'release' | 'stem' | 'break' | 'catch'
type Words = { fix: string; drill: string }
export type Cue = { good: string; fix: string; drill: string; phase: CanonicalKey; young?: Words; hs?: Words }

export function voiceFor(band: AgeBand): Voice {
  return band === 'ages_6_9' ? 'young' : band === 'ages_10_12' ? 'kid' : 'hs'
}
export function fixFor(c: Cue, v: Voice): string { return (v === 'young' ? c.young?.fix : v === 'hs' ? c.hs?.fix : undefined) ?? c.fix }
export function drillFor(c: Cue, v: Voice): string { return (v === 'young' ? c.young?.drill : v === 'hs' ? c.hs?.drill : undefined) ?? c.drill }

const CUT_DRILL = 'Cone cuts: jog to a cone, sink low, bend your plant knee and burst away. Do five each way.'
const LINE_DRILL = 'Line runs: pick a painted line and run right on top of it to a cone, then cut. Do it six times.'
const SHARP_CUT: Cue = { phase: 'break', good: 'You made a sharp, quick cut.', fix: 'Make your cut quick and sharp instead of a big round turn.', drill: CUT_DRILL }

// Keyed by lowercase metric name. Unknown metrics are left out entirely.
const CUES: Record<string, Cue> = {
  'plant leg extension': { phase: 'break', good: 'You bent your plant knee nicely when you cut.', fix: 'Bend your plant knee a little more when you cut.', drill: CUT_DRILL, young: { fix: 'Bend your knee more when you turn.', drill: 'Frog cuts: run to the cone, get low like a frog, then burst out. Do it five times.' }, hs: { fix: 'Sink into your plant leg at the breakpoint so the knee is flexed and loaded, not stiff.', drill: 'Cone breaks: five hard steps to a cone, drop your hips, plant with a bent knee and drive out. Five reps each direction.' } },
  'torso angle at release': { phase: 'release', young: { fix: 'Lean forward when you start.', drill: 'Falling tree: stand tall, tip forward like a tree, then run three big steps. Do it eight times.' }, hs: { fix: 'Win your get-off: get your pads over your toes and stay low for your first three steps.', drill: 'Get-off reps: from your stance, fire out with pads low for three explosive steps, then reset. Eight reps.' }, good: 'You came off the line low and strong.', fix: 'Get your chest further over your toes as you start.', drill: 'Lean starts: stand tall, lean forward until you have to run, then drive three hard steps and stop. Do it eight times.' },
  'torso angle at break': { phase: 'break', young: { fix: 'Keep your chest down when you turn.', drill: 'Turtle turns: run to the cone, duck low like a turtle and turn. Do six turns each way.' }, hs: { fix: 'Keep your pads down over your knees through the breakpoint instead of popping up.', drill: 'Low-pad breaks: run to a cone, sink your hips and break with your chest over your knees. Six each way.' }, good: 'You kept your chest down when you turned.', fix: 'Keep your chest down and over your knees as you turn.', drill: 'Low turns: jog to a cone, sink your hips and turn around it with your chest down. Do six turns each way.' },
  'stride consistency': { phase: 'stem', young: { fix: 'Make your steps the same size.', drill: 'Stepping stones: step on a row of sticks, same size steps each time. Go through six times.' }, hs: { fix: 'Keep your stride length even through the stem so you do not tip the break.', drill: 'Ladder strides: run through evenly spaced sticks at full speed, matching every stride. Six passes.' }, good: 'Your steps were smooth and even.', fix: 'Your steps got choppy, keep them smooth and even.', drill: 'Stick steps: run over a row of sticks spaced the same, keeping every step the same size. Go through six times.' },
  'stem path straightness': { phase: 'stem', young: { fix: 'Run in a straight line first.', drill: 'Tightrope run: run on a painted line to the cone, then turn. Do it six times.' }, hs: { fix: 'Run a true stem: stay on your landmark and do not drift before the breakpoint.', drill: 'Line stems: run your stem straight down a yard line to a cone, then break. Six reps.' }, good: 'You ran a nice straight line before your cut.', fix: 'Run a straighter line before your cut.', drill: LINE_DRILL },
  'cross path discipline': { phase: 'break', good: 'You ran a nice straight line across the field.', fix: 'Run a straighter line as you go across the field.', drill: LINE_DRILL },
  'crossing depth consistency': { phase: 'break', good: 'You stayed on the same line across the field.', fix: 'Stay on the same line as you run across the field.', drill: LINE_DRILL },
  'break step count': { phase: 'break', young: { fix: 'Use tiny, fast steps before you turn.', drill: 'Hot feet: tap your feet super fast, then turn at the cone. Do it six times.' }, hs: { fix: 'Gather with short, quick steps into the breakpoint instead of one long stride.', drill: 'Gather steps: sprint to a cone, chop three quick steps and break. Six reps.' }, good: 'Your feet were quick when you cut.', fix: 'Use short, quick steps right before you cut.', drill: 'Quick feet: chop your feet fast with tiny steps, then cut at the cone. Do it six times.' },
  'sink depth': { phase: 'break', young: { fix: 'Sit down low before you turn.', drill: 'Sit and go: run, sit low like in a chair, then zoom out. Do it six times.' }, hs: { fix: 'Drop your hips and bend the inside knee before you break.', drill: 'Hip sinks: sprint, sink your hips at the cone and explode out of the break. Six reps.' }, good: 'You sank your hips nicely before you cut.', fix: 'Sink your hips and bend that inside knee before you cut.', drill: 'Sit and go: run, drop your hips like sitting in a chair, then explode out. Do it six times.' },
  'footwork in-bounds': { phase: 'catch', young: { fix: 'Tap both feet inside the line.', drill: 'Tippy toes: catch a toss by a line and tap two feet in. Catch ten.' }, hs: { fix: 'Get both feet down in bounds as you secure the catch on the sideline.', drill: 'Toe taps: catch tosses at the sideline and drag both feet in. Ten clean catches.' }, good: 'You kept your feet in bounds when you caught it.', fix: 'Tap both feet down inside the line when you catch.', drill: 'Sideline taps: catch a toss near a line and tap both feet in. Catch ten in a row.' },
  'release drive extension': { phase: 'release', young: { fix: 'Push the ground hard to start.', drill: 'Rocket starts: push the ground hard and blast off for five steps. Do it six times.' }, hs: { fix: 'Drive off the line with full extension through your hips on every push.', drill: 'Wall drives: lean into a wall, drive your knees, then sprint five steps. Six reps.' }, good: 'You pushed off hard with your first steps.', fix: 'Push the ground hard with your first steps off the line.', drill: 'Wall drives: lean on a wall, drive your knees up fast, then sprint five steps away. Do it six times.' },
  'release speed': { phase: 'release', good: 'You got going fast right away.', fix: 'Explode off the line with fast, powerful steps.', drill: 'Get-off starts: from your stance, explode for three hard steps, then stop. Do it eight times.' },
  'top speed': { phase: 'break', good: 'You really got moving at full speed.', fix: 'Pump your arms and keep running hard all the way.', drill: 'Build-up sprints: start slow, then get faster and faster until you are flying. Do four of them.' },
  'speed retention': { phase: 'break', good: 'You kept your speed through your cut.', fix: 'Keep your speed up into your cut instead of slowing way down.', drill: 'Speed cuts: run hard to a cone and cut without stopping your feet. Do five each way.' },
  'hands extension at catch': { phase: 'catch', good: 'You reached out with your hands to catch the ball.', fix: 'Reach your hands out to the ball, away from your body.', drill: 'Wall catches: toss a ball off a wall and catch it with your arms out. Catch twenty in a row.' },
  'head turn timing': { phase: 'catch', good: 'You looked back for the ball at the right time.', fix: 'Turn your head back to look for the ball a little sooner.', drill: 'Look-back drill: jog, and when a partner yells ball, whip your head around. Do it eight times.' },
  'hip stability': { phase: 'stem', good: 'Your body stayed steady and balanced.', fix: 'Keep your belly tight so your body stays steady.', drill: 'Balance holds: stand on one foot for a slow count of ten, then switch. Do three on each foot.' },
  'break angle': SHARP_CUT,
  'break sharpness': SHARP_CUT,
  'turn radius': SHARP_CUT,
  'flat break plant': SHARP_CUT,
  'wheel turn plant': SHARP_CUT,
}

export function cueFor(name: string): Cue | null {
  return CUES[name.trim().toLowerCase()] ?? null
}

/** Reads the athlete's band from `age_band`, `athlete_level` or `athlete_age`.
 *  Unknown or legacy values ("youth") get the ages 10-12 voice. */
export function athleteBand(context: Record<string, unknown>): AgeBand {
  const age = Number(context.athlete_age)
  if (Number.isFinite(age) && age > 0) return age <= 9 ? 'ages_6_9' : age <= 12 ? 'ages_10_12' : 'varsity'
  const raw = [context.age_band, context.athlete_level].filter((v) => typeof v === 'string').join(' ').toLowerCase()
  if (/\bvarsity\b/.test(raw) && !/junior|\bjv\b/.test(raw)) return 'varsity'
  if (/\bjv\b|junior varsity/.test(raw)) return 'jv'
  if (/fresh/.test(raw)) return 'freshman'
  if (/high[ _]?school|college|professional/.test(raw)) return 'varsity'
  const nums = raw.match(/\d+/g)?.map(Number) ?? []
  if (nums.length && Math.max(...nums) <= 9) return 'ages_6_9'
  return 'ages_10_12'
}

type MetricLike = { name: string; status?: string; score?: unknown; weight?: unknown }

export type CuePlan = { route: string; strengths: Cue[]; improvements: Cue[] }

/** Picks body cues from scored, weighted metrics. Unscored metrics are never mentioned. */
export function planCues(metrics: MetricLike[], route: string, focusPhases: string[] = []): CuePlan {
  const scored = metrics
    .filter((m) => m.status === 'scored' && typeof m.score === 'number' && !(typeof m.weight === 'number' && m.weight <= 0))
    .map((m) => ({ cue: cueFor(m.name), score: m.score as number }))
    .filter((m): m is { cue: Cue; score: number } => m.cue !== null)
  const seen = new Set<Cue>()
  const uniq = (list: typeof scored) => list.filter((m) => (seen.has(m.cue) ? false : (seen.add(m.cue), true)))
  // The lowest-scoring measured metric is always the first improvement, whatever the overall
  // score: there is always a weakest thing, so improvements are never generic.
  // A phase that dropped meaningfully becomes the thing to work on (never stated as a drop).
  const focus = (m: { cue: Cue }) => (focusPhases.includes(m.cue.phase) ? 0 : 1)
  const ascending = [...scored].sort((a, b) => focus(a) - focus(b) || a.score - b.score)
  const lowest = ascending[0]
  const worst = lowest ? [lowest, ...uniq(ascending.slice(1).filter((m) => m.score < 90 && m.cue !== lowest.cue)).slice(0, 1)] : []
  if (lowest) seen.add(lowest.cue)
  const best = uniq([...scored].sort((a, b) => b.score - a.score).filter((m) => m.score >= 80 && !worst.some((w) => w.cue === m.cue))).slice(0, 3)
  return { route: route.trim(), strengths: best.map((m) => m.cue), improvements: worst.map((m) => m.cue) }
}

const BAND_TEXT: Record<AgeBand, string> = {
  ages_6_9: 'The athlete is 6 to 9 years old. Use very short sentences, under 8 words. Simple, playful words. Make drills sound like a game with a clear count.',
  ages_10_12: 'The athlete is 10 to 12 years old. Use plain language with a little technique detail. Keep sentences under 14 words.',
  freshman: 'The athlete is a high school freshman receiver. Be direct and a bit technical. Football words like stem, breakpoint, hips, leverage and get-off are fine.',
  jv: 'The athlete is a high school JV receiver. Be direct and technical. Football words like stem, breakpoint, hips, leverage and get-off are fine.',
  varsity: 'The athlete is a high school varsity receiver. Be direct and technical, like a position coach. Football words like stem, breakpoint, hips, leverage and get-off are fine.',
}

export function youthSystem(band: AgeBand): string {
  const v = voiceFor(band)
  return [
    v === 'hs' ? 'You are a direct, supportive high school receivers coach talking to one player after a rep.' : 'You are a kind, upbeat youth football coach talking to one young receiver after a rep.',
    'Reply with JSON only: {"strengths": [..], "improvements": [..], "drills": [..], "coach_message": ".."}.',
    'strengths, improvements and drills each have 1 to 3 short items. coach_message is 2 or 3 short sentences.',
    'Talk to the athlete as "you". Be encouraging, never harsh. Lead with what they did well.',
    'Use only the coaching ideas and history notes given. Do not add anything else you think happened.',
    'Improvements must be the exact body actions given under Things to work on, the first one first. Drills must each name a setup, a focus and how many times, matching those improvements.',
    'Never tell them to keep doing what they did, keep it up, do it again or make it a habit in improvements or drills; always give the next thing to chase.',
    'Never write any digit or number from a measurement, no degrees, percentages, yards, speeds or scores.',
    v === 'hs'
      ? 'Never use the words phase, plant-foot contact, metric, target, tolerance, score, confidence or measured.'
      : 'Never use technical words such as phase, stem, release, plant-foot contact, metric, target, score, confidence or measured.',
    'Never say that something was not measured, skipped or could not be checked.',
    'Never say anything got worse, dropped, slipped or went backwards.',
    'This was a solo rep: never mention a defender, quarterback, snap, throw or coverage.',
    'Never use words like elite, perfect, flawless, pro or dominant.',
  ].join('\n')
}

const PHASE_WORDS: Record<Voice, Record<CanonicalKey, string>> = {
  young: { release: 'start', stem: 'running line', break: 'turn', catch: 'catch' },
  kid: { release: 'start off the line', stem: 'run before your cut', break: 'cut', catch: 'catch' },
  hs: { release: 'get-off', stem: 'stem', break: 'break', catch: 'finish at the catch' },
}

export function progressLine(key: CanonicalKey, v: Voice): string {
  const w = PHASE_WORDS[v][key]
  return v === 'young' ? `Your ${w} is getting so much stronger!` : v === 'hs' ? `Your ${w} has clearly come along over your sessions.` : `Your ${w} has come a long way.`
}

export function persistenceLine(route: string, v: Voice): string {
  const r = route ? `${route.toLowerCase()}` : 'route'
  return v === 'young' ? `You keep coming back to practice your ${r}, and that is awesome!` : v === 'hs' ? `You keep putting in reps on the ${r}, and that is how receivers get made.` : `You keep showing up to work on your ${r}, and that is how good receivers are made.`
}

export function historyNotes(h: HistoryPlan | null, v: Voice): string[] {
  if (!h || h.firstRep) return ['This is their first rep of this route here. Do not compare it to anything before, and do not say "last time".']
  const lines: string[] = []
  if (h.persistence) lines.push(`They have run this route many times now. Praise them for showing up and putting in the work, for example: "${persistenceLine('this route', v).replace('the this', 'this').replace('your this', 'this')}"`)
  for (const k of h.improved) lines.push(`Their ${PHASE_WORDS[v][k]} has clearly moved forward over their sessions. You may say so in plain words.`)
  if (h.lastFocus) {
    const w = PHASE_WORDS[v][h.lastFocus.phase]
    lines.push(h.lastFocus.moved
      ? `Last time they were asked to work on their ${w}, and it clearly moved forward. You may tell them the work paid off.`
      : `Last time they were asked to work on their ${w}. You may say you are still working on it together, but never say it got better or worse.`)
  }
  if (!h.improved.length) lines.push('Nothing changed enough to talk about. Do not say anything got better, improved or progressed.')
  return lines
}

export function buildYouthPrompt(plan: CuePlan, band: AgeBand, retryNote = '', history: HistoryPlan | null = null): string {
  const v = voiceFor(band)
  const lines = [
    `Route: ${plan.route.toLowerCase()} route.`,
    BAND_TEXT[band],
    '',
    'Things they did well (coaching ideas):',
    ...(plan.strengths.length ? plan.strengths.map((c) => `- ${c.good}`) : ['- They ran their whole route hard from start to finish.']),
    '',
    'Things to work on (coaching ideas):',
    ...(plan.improvements.length ? plan.improvements : [NEXT_STEP]).map((c) => `- ${fixFor(c, v)}`),
    '',
    'Drills (one for each thing to work on):',
    ...(plan.improvements.length ? plan.improvements : [NEXT_STEP]).map((c) => `- ${drillFor(c, v)}`),
    '',
    'History notes (follow exactly):',
    ...historyNotes(history, v).map((l) => `- ${l}`),
    '',
    'Write it in your own words for this athlete. JSON only.',
  ]
  return lines.join('\n') + retryNote
}

// ---- History -------------------------------------------------------------
export type PastSession = { scores: Record<string, unknown> | null; improvements: unknown }
export type HistoryPlan = {
  sessions: number
  firstRep: boolean
  improved: CanonicalKey[]
  dropped: CanonicalKey[]
  lastFocus: { phase: CanonicalKey; moved: boolean } | null
  persistence: boolean
}
const KEYS: CanonicalKey[] = ['release', 'stem', 'break', 'catch']
/** A phase change counts only at 10+ points vs the last session, or a strict trend across 3+ sessions. */
export const MEANINGFUL_CHANGE = 10
export const TREND_SESSIONS = 3
export const PERSISTENCE_SESSIONS = 3

function num(v: unknown): number | null { return typeof v === 'number' && Number.isFinite(v) ? v : null }

/** `past` is oldest → newest, previous completed results for the same athlete and route. */
export function planHistory(current: Record<string, unknown> | null, past: PastSession[]): HistoryPlan {
  const sessions = past.length + 1
  const base: HistoryPlan = { sessions, firstRep: past.length === 0, improved: [], dropped: [], lastFocus: null, persistence: sessions >= PERSISTENCE_SESSIONS }
  if (!past.length) return base
  for (const k of KEYS) {
    const now = num(current?.[k])
    if (now === null) continue
    const series = [...past.map((p) => num(p.scores?.[k])), now]
    const last = series[series.length - 2]
    const delta = last === null ? 0 : now - last
    const tail = series.slice(-TREND_SESSIONS)
    const full = tail.length === TREND_SESSIONS && tail.every((x) => x !== null)
    const up = full && tail.every((x, i) => i === 0 || (x as number) > (tail[i - 1] as number))
    const down = full && tail.every((x, i) => i === 0 || (x as number) < (tail[i - 1] as number))
    if (delta >= MEANINGFUL_CHANGE || (up && delta > 0)) base.improved.push(k)
    else if (delta <= -MEANINGFUL_CHANGE || (down && delta < 0)) base.dropped.push(k)
  }
  const lastImp = past[past.length - 1].improvements
  const firstImp = Array.isArray(lastImp) && typeof lastImp[0] === 'string' ? lastImp[0] : null
  const phase = firstImp ? phaseOfAdvice(firstImp) : null
  if (phase) base.lastFocus = { phase, moved: base.improved.includes(phase) }
  return base
}

export function phaseOfAdvice(text: string): CanonicalKey | null {
  const t = text.trim().toLowerCase()
  for (const c of [...Object.values(CUES), NEXT_STEP]) {
    if ([c.fix, c.young?.fix, c.hs?.fix].some((f) => f && f.toLowerCase() === t)) return c.phase
  }
  return null
}

const NEXT_STEP: Cue = { phase: 'release', good: '', fix: 'Drive your first three steps harder off the line.', drill: 'Start in your stance and explode for three hard steps, then stop. Do it eight times.' }

/** Improvements and drills always come verbatim from the cue table for the weakest measured
 *  metrics, so the model cannot soften them into "keep doing what you did". */
export function pinSpecificAdvice(out: YouthCoaching, plan: CuePlan, band: AgeBand = 'ages_10_12', history: HistoryPlan | null = null): YouthCoaching {
  const v = voiceFor(band)
  const cues = plan.improvements.length ? plan.improvements : [NEXT_STEP]
  // Progress that cleared the noise threshold is stated in fixed words, first.
  const progress = (history?.improved ?? []).map((k) => progressLine(k, v))
  const strengths = [...progress, ...out.strengths.filter((s) => !progress.includes(s))].slice(0, 3)
  return { ...out, strengths, improvements: cues.map((c) => fixFor(c, v)), drills: [...new Set(cues.map((c) => drillFor(c, v)))].slice(0, 3) }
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
]
const KID_JARGON = /\b(phases?|stem|plant[- ]foot contact|release window|YAC)\b/i
const HS_JARGON = /\b(phases?|plant[- ]foot contact|release window)\b/i
const WORSE = /\b(worse|went down|dropped off|slipp\w*|declin\w*|backwards?|not as good|lost (some|your))\b/i
const PROGRESS = /\b(improv\w*|better|progress\w*|come a long way|come along|getting (so much )?(stronger|faster|lower|smoother|sharper)|paid off|moved forward)\b/i
const PAST = /\b(last time|previous\w*|earlier sessions?|before today|since your)\b/i

// Improvements and drills must never ask the athlete to simply repeat what they already did.
export const FILLER = /\b(keep (doing|it up|at it|that up|running|practicing)|do (it|that|this) again|(run|try) (it|them|slants?|routes?|that|the route)\b[^.]*\bagain|again and again|make (it|that|this) a habit|same as (before|last time)|just like (that|you did)|more of the same)\b/i

export type YouthCheck = { passed: boolean; violations: string[] }

export function checkYouthCoaching(out: YouthCoaching | null, opts: { metricNames?: string[]; route?: string; solo?: boolean; band?: AgeBand; history?: HistoryPlan | null } = {}): YouthCheck {
  if (!out) return { passed: false, violations: ['response was not valid JSON'] }
  const v: string[] = []
  for (const key of ['strengths', 'improvements', 'drills'] as const) {
    if (out[key].length < 1 || out[key].length > 3) v.push(`${key} must have 1 to 3 items`)
  }
  const sentences = splitSentences(out.coach_message).length
  if (sentences < 2 || sentences > 3) v.push(`coach_message must be 2 or 3 sentences (got ${sentences})`)
  const text = [...out.strengths, ...out.improvements, ...out.drills, out.coach_message].join('\n')
  for (const [label, re] of MEASUREMENT_WORDS) if (re.test(text)) v.push(label)
  if ((voiceFor(opts.band ?? 'ages_10_12') === 'hs' ? HS_JARGON : KID_JARGON).test(text)) v.push('phase jargon')
  if (WORSE.test(text)) v.push('says the athlete got worse')
  const h = opts.history ?? null
  if (!h?.improved.length && !h?.lastFocus?.moved && PROGRESS.test(text)) v.push('claims progress below the noise threshold')
  if ((!h || h.firstRep || !h.lastFocus) && PAST.test(text)) v.push('compares to a past rep')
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
export function buildYouthFallback(plan: CuePlan, band: AgeBand = 'ages_10_12', history: HistoryPlan | null = null): YouthCoaching {
  const v = voiceFor(band)
  const strengths0 = plan.strengths.length ? plan.strengths.map((c) => c.good) : ['You ran your whole route hard from start to finish.']
  const pinned = pinSpecificAdvice({ strengths: strengths0, improvements: [], drills: [], coach_message: '' }, plan, band, history)
  const route = plan.route ? `${plan.route.toLowerCase()} route` : 'route'
  const open = v === 'young' ? `Nice job on your ${route}!` : v === 'hs' ? `Solid rep on the ${route}.` : `Nice work on your ${route} today!`
  const middle = history?.persistence ? persistenceLine(plan.route, v) : pinned.strengths[0]
  const close = v === 'young' ? `Next, ${pinned.improvements[0].charAt(0).toLowerCase()}${pinned.improvements[0].slice(1)}` : `Next rep, focus on this: ${pinned.improvements[0].charAt(0).toLowerCase()}${pinned.improvements[0].slice(1)}`
  return { ...pinned, coach_message: `${open} ${middle} ${close}` }
}

/** Not-gradable runs: nothing measured to talk about, and never say why. */
export function notGradableYouthCoaching(): YouthCoaching {
  return { strengths: [], improvements: [], drills: [], coach_message: 'Thanks for getting out there and running your route! Keep practicing, and film another rep soon.' }
}
