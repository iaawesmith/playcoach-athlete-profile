// Scale-free route-shape metrics (pure, unit-tested from src/test).
// Both work on the smoothed hip-midpoint path in pixels and return a frame
// count or a pixel ratio, so pixels-per-yard is never involved.
export type HipPoint = [number, number] | null

export const BREAK_SEARCH_RADIUS = 15 // frames either side of the break event
export const HEADING_HALF_SPAN = 2 // heading at f = direction of hip[f-2] → hip[f+2]
export const REFERENCE_FRAMES = 6 // frames at each search edge that define in/out headings
export const HEADING_TOLERANCE_DEG = 15 // heading counts as "on line" within this of the reference
export const MIN_SPEED_FRACTION = 0.2 // headings slower than this × incoming median step are undefined

const deg = (r: number) => (r * 180) / Math.PI
const angleDiff = (a: number, b: number) => {
  let d = (a - b) % 360
  if (d > 180) d -= 360
  if (d < -180) d += 360
  return d
}
const circularMean = (values: number[]): number | null => {
  if (!values.length) return null
  const x = values.reduce((s, v) => s + Math.cos((v * Math.PI) / 180), 0)
  const y = values.reduce((s, v) => s + Math.sin((v * Math.PI) / 180), 0)
  return deg(Math.atan2(y, x))
}
const medianOf = (v: number[]) => {
  if (!v.length) return null
  const s = [...v].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const dist = (a: [number, number], b: [number, number]) => Math.hypot(b[0] - a[0], b[1] - a[1])

export type BreakSharpnessResult =
  | { ok: true; frames: number; detail: Record<string, unknown> }
  | { ok: false; reason: string; detail: Record<string, unknown> }

/**
 * Frames the direction change takes around a known break frame.
 * Incoming heading = circular mean over the first REFERENCE_FRAMES of the
 * search window, outgoing = over the last. Turn start = last frame before the
 * break still within tolerance of the incoming heading; turn end = first frame
 * after the break within tolerance of the outgoing heading, or the first frame
 * the hip stops (speed below MIN_SPEED_FRACTION of incoming) when the athlete
 * settles rather than runs out of the break. Needs no plant foot, so a rounded
 * break with no stationary ankle still gets a value.
 */
export function breakSharpness(hip: HipPoint[], breakFrame: number | null, opts: { radius?: number } = {}): BreakSharpnessResult {
  const method = 'heading_change_around_break'
  if (breakFrame === null || !Number.isInteger(breakFrame)) return { ok: false, reason: 'no_break_event', detail: { method } }
  const radius = opts.radius ?? BREAK_SEARCH_RADIUS
  const k = HEADING_HALF_SPAN
  const lo = Math.max(k, breakFrame - radius)
  const hi = Math.min(hip.length - 1 - k, breakFrame + radius)
  const searchWindow = { start: lo, end: hi }
  if (hi - lo < 2 * REFERENCE_FRAMES) return { ok: false, reason: 'insufficient_frames_around_break', detail: { method, breakFrame, searchWindow } }

  const steps: Array<number | null> = hip.map((p, f) => {
    const q = hip[f + 1]
    return p && q ? dist(p, q) : null
  })
  const incomingSteps = steps.slice(lo, lo + REFERENCE_FRAMES).filter((s): s is number => s !== null)
  const refSpeed = medianOf(incomingSteps)
  if (!refSpeed || refSpeed <= 0) return { ok: false, reason: 'insufficient_valid_frames', detail: { method, breakFrame, searchWindow } }
  const minChord = MIN_SPEED_FRACTION * refSpeed * 2 * k

  const heading: Array<number | null> = hip.map((_, f) => {
    const a = hip[f - k], b = hip[f + k]
    if (!a || !b) return null
    if (dist(a, b) < minChord) return null // too slow for a meaningful heading
    return deg(Math.atan2(b[1] - a[1], b[0] - a[0]))
  })
  const ref = (from: number, to: number) => circularMean(heading.slice(from, to + 1).filter((h): h is number => h !== null))
  const incoming = ref(lo, lo + REFERENCE_FRAMES - 1)
  const outgoing = ref(hi - REFERENCE_FRAMES + 1, hi)
  if (incoming === null) return { ok: false, reason: 'insufficient_valid_frames', detail: { method, breakFrame, searchWindow } }

  let start = lo, startCapped = true
  for (let f = Math.min(breakFrame, hi); f >= lo; f--) {
    const h = heading[f]
    if (h !== null && Math.abs(angleDiff(h, incoming)) <= HEADING_TOLERANCE_DEG) { start = f; startCapped = false; break }
  }
  let end = hi, endCapped = true, endMethod: 'outgoing_heading' | 'hip_stopped' = 'outgoing_heading'
  for (let f = Math.max(breakFrame, start + 1); f <= hi; f++) {
    const h = heading[f]
    if (outgoing !== null && h !== null && Math.abs(angleDiff(h, outgoing)) <= HEADING_TOLERANCE_DEG) { end = f; endCapped = false; break }
    if (h === null && hip[f - k] && hip[f + k]) { end = f; endCapped = false; endMethod = 'hip_stopped'; break }
  }
  const detail = {
    method, breakFrame, searchWindow, startFrame: start, endFrame: end, endMethod,
    startCapped, endCapped,
    incomingHeadingDeg: Math.round(incoming * 10) / 10,
    outgoingHeadingDeg: outgoing === null ? null : Math.round(outgoing * 10) / 10,
    totalTurnDeg: outgoing === null ? null : Math.round(Math.abs(angleDiff(outgoing, incoming)) * 10) / 10,
    headingToleranceDeg: HEADING_TOLERANCE_DEG,
  }
  return { ok: true, frames: end - start, detail }
}

export type PathStraightnessResult =
  | { ok: true; ratio: number; detail: Record<string, unknown> }
  | { ok: false; reason: string; detail: Record<string, unknown> }

/**
 * Hip path length ÷ straight-line distance, first to last valid frame of the
 * window. A confidence gap is crossed with its straight chord (the shortest
 * possible path), so gaps can only make a stem look straighter, never add drift.
 */
export function pathStraightness(hip: HipPoint[], window: { start: number; end: number }): PathStraightnessResult {
  const method = 'hip_path_over_chord'
  let path = 0, prev: [number, number] | null = null, prevF = -1, first: [number, number] | null = null, firstF = -1
  const gapFrames: number[] = []
  let used = 0
  for (let f = window.start; f <= window.end; f++) {
    const p = hip[f]
    if (!p) { gapFrames.push(f); continue }
    if (!first) { first = p; firstF = f }
    if (prev) path += dist(prev, p)
    prev = p; prevF = f; used++
  }
  if (!first || !prev || used < 3) return { ok: false, reason: 'insufficient_valid_frames', detail: { method, window, framesUsed: used } }
  const straight = dist(first, prev)
  const detail = {
    method, window, firstFrame: firstF, lastFrame: prevF, framesUsed: used, gapFrames,
    pathLengthPixels: Math.round(path * 100) / 100,
    straightLinePixels: Math.round(straight * 100) / 100,
  }
  if (straight < 1) return { ok: false, reason: 'no_net_movement', detail }
  return { ok: true, ratio: path / straight, detail }
}
