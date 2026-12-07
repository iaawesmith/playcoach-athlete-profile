// Torso lean from vertical (pure, unit-tested from src/test).
// Pad level is the forward lean of the shoulder-to-hip line, independent of the
// legs: average both shoulders and both hips so stride phase / leg selection
// cannot move the value. 0 = fully upright, larger = more forward lean.
export type LeanPoint = [number, number]

/** Angle (deg) of the hip-midpoint → shoulder-midpoint vector from image vertical (y grows downward). */
export function leanFromVerticalDegrees(
  shoulderL: LeanPoint, shoulderR: LeanPoint, hipL: LeanPoint, hipR: LeanPoint,
): number | null {
  const sx = (shoulderL[0] + shoulderR[0]) / 2
  const sy = (shoulderL[1] + shoulderR[1]) / 2
  const hx = (hipL[0] + hipR[0]) / 2
  const hy = (hipL[1] + hipR[1]) / 2
  const dx = sx - hx
  const up = hy - sy // positive when shoulders are above hips
  if (dx === 0 && up === 0) return null
  return Math.atan2(Math.abs(dx), up) * (180 / Math.PI)
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const s = [...values].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
