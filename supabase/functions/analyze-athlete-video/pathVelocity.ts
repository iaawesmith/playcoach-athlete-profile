// Velocity as distance travelled along the path, not end-to-end displacement.
// Pure code, unit-tested from src/test.
//
// Path length sums frame-to-frame keypoint displacement only between
// consecutive frames that both have a confidence-valid point. A frame below
// the confidence threshold breaks the chain: the step into it and out of it
// are skipped, never bridged with a straight line, and elapsed time counts
// only the steps that were summed, so distance and time always describe the
// same movement. Net (first-to-last) displacement is kept alongside it for
// diagnostics: a large gap between the two means the athlete changed direction.

export type PathPoint = readonly [number, number] | null

export type PathVelocityMeasurement = {
  ok: true
  firstFrameIndex: number
  lastFrameIndex: number
  /** Consecutive valid-frame steps summed into the path. */
  countedSteps: number
  /** Window frames with no confidence-valid point. */
  skippedFrames: number
  skippedFrameIndices: number[]
  pathLengthPixels: number
  /** Seconds covered by the summed steps (countedSteps / fps). */
  elapsedSeconds: number
  pathPixelsPerSecond: number
  netDisplacementPixels: number
  /** First-to-last valid frame span, as the previous net method used. */
  netElapsedFrames: number
  netElapsedSeconds: number
  netPixelsPerSecond: number
}

export type PathVelocityFailure = {
  ok: false
  reason: 'insufficient_valid_frames'
  firstFrameIndex: number
  lastFrameIndex: number
  countedSteps: number
  skippedFrames: number
  skippedFrameIndices: number[]
}

export function measurePathVelocity(points: PathPoint[], fps: number, minSteps: number): PathVelocityMeasurement | PathVelocityFailure {
  const skippedFrameIndices: number[] = []
  let first = -1
  let last = -1
  let path = 0
  let steps = 0
  for (let f = 0; f < points.length; f++) {
    const p = points[f]
    if (!p) { skippedFrameIndices.push(f); continue }
    if (first < 0) first = f
    last = f
    const prev = f > 0 ? points[f - 1] : null
    if (prev) { path += Math.hypot(p[0] - prev[0], p[1] - prev[1]); steps++ }
  }
  const base = { firstFrameIndex: first, lastFrameIndex: last, countedSteps: steps, skippedFrames: skippedFrameIndices.length, skippedFrameIndices }
  if (first < 0 || !(fps > 0) || steps < Math.max(1, minSteps)) return { ok: false, reason: 'insufficient_valid_frames', ...base }
  const a = points[first] as readonly [number, number]
  const b = points[last] as readonly [number, number]
  const net = Math.hypot(b[0] - a[0], b[1] - a[1])
  const elapsedSeconds = steps / fps
  const netElapsedFrames = last - first
  const netElapsedSeconds = netElapsedFrames / fps
  return {
    ok: true,
    ...base,
    pathLengthPixels: path,
    elapsedSeconds,
    pathPixelsPerSecond: path / elapsedSeconds,
    netDisplacementPixels: net,
    netElapsedFrames,
    netElapsedSeconds,
    netPixelsPerSecond: netElapsedSeconds > 0 ? net / netElapsedSeconds : 0,
  }
}
