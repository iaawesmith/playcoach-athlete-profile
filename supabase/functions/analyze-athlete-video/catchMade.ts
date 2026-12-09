export type CatchMadeResult =
  | { value: number; score: number; status: 'scored'; detail: { method: 'catch_status'; catch_status: 'caught' | 'dropped' } }
  | { value: null; score: null; status: 'skipped'; reason: 'no_catch_status'; detail: { method: 'catch_status' } }

/** Context evidence only; solo means no defender, NOT necessarily no ball. */
export function catchMade(context: Record<string, unknown>): CatchMadeResult {
  const status = typeof context.catch_status === 'string' ? context.catch_status.trim().toLowerCase() : ''
  if (context.catch_included === false || context.ball_included === false || context.no_ball === true) {
    return { value: null, score: null, status: 'skipped', reason: 'no_catch_status', detail: { method: 'catch_status' } }
  }
  // "yes" is the existing library/UI value for a made catch. "no" means no catch included, not a drop.
  if (status === 'caught' || status === 'yes') {
    return { value: 1, score: 99, status: 'scored', detail: { method: 'catch_status', catch_status: 'caught' } }
  }
  if (status === 'dropped') {
    return { value: 0, score: 40, status: 'scored', detail: { method: 'catch_status', catch_status: 'dropped' } }
  }
  return { value: null, score: null, status: 'skipped', reason: 'no_catch_status', detail: { method: 'catch_status' } }
}