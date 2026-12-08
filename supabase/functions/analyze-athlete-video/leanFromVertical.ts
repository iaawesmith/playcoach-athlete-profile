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

/**
 * Signed lean: positive when the shoulder midpoint is ahead of the hip midpoint in the
 * direction of travel (travelSign = +1 moving toward larger x, -1 toward smaller x),
 * negative when behind (leaning back). 0 = upright.
 */
export function signedLeanDegrees(
  shoulderL: LeanPoint, shoulderR: LeanPoint, hipL: LeanPoint, hipR: LeanPoint, travelSign: 1 | -1,
): number | null {
  const dx = ((shoulderL[0] + shoulderR[0]) - (hipL[0] + hipR[0])) / 2
  const up = ((hipL[1] + hipR[1]) - (shoulderL[1] + shoulderR[1])) / 2
  if (dx === 0 && up === 0) return null
  return Math.atan2(dx * travelSign, up) * (180 / Math.PI)
}

/** Fixed guard settings (not fitted to any clip): a pair narrower than this share of its clip-typical width is collapsed. */
export const SIDE_COLLAPSE_MIN_FRACTION = 0.6
/** Release window may extend forward one frame at a time, up to snap+14, until this many clean frames survive. */
export const RELEASE_MIN_CLEAN_FRAMES = 3
export const RELEASE_MAX_EXTENSION_OFFSET = 14

export interface PairOrientation { typical: number; sign: 1 | -1 }

/** Clip-wide orientation of a left/right pair from the median signed horizontal separation (right.x - left.x). */
export function pairOrientation(separations: number[]): PairOrientation | null {
  const m = median(separations)
  if (m === null || m === 0) return null
  return { typical: Math.abs(m), sign: m > 0 ? 1 : -1 }
}

export type SideCollapseReason = 'separation_below_floor' | 'orientation_flipped'

/** Reject a frame whose pair separation flips sign against the clip orientation or falls under the floor. */
export function sideCollapseCheck(separation: number, orientation: PairOrientation, minFraction = SIDE_COLLAPSE_MIN_FRACTION): SideCollapseReason | null {
  if (Math.sign(separation) !== orientation.sign) return 'orientation_flipped'
  if (Math.abs(separation) < orientation.typical * minFraction) return 'separation_below_floor'
  return null
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const s = [...values].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
