// Release-phase angle sampling (pure, unit-tested from src/test).
// Pad level off the line means the first driving steps, not the stillest frame, so
// release-phase angle metrics sample a fixed window anchored to the snap event.
export const RELEASE_WINDOW_OFFSET_START = 2
export const RELEASE_WINDOW_OFFSET_END = 8

export function isReleasePhaseName(phaseName: string | null | undefined): boolean {
  return typeof phaseName === 'string' && /release/i.test(phaseName)
}

/** Frames snap+2 through snap+8 (inclusive), clamped to the clip; null when unusable. */
export function releaseSamplingWindow(snapFrame: number | null | undefined, frameCount: number): { start: number; end: number } | null {
  if (typeof snapFrame !== 'number' || !Number.isInteger(snapFrame) || snapFrame < 0) return null
  const start = snapFrame + RELEASE_WINDOW_OFFSET_START
  const end = Math.min(snapFrame + RELEASE_WINDOW_OFFSET_END, frameCount - 1)
  return start <= end ? { start, end } : null
}
