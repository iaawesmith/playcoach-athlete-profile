import type { FrameKps, FrameScores, RouteEvents, RouteEvent } from './segmentation.ts'
import type { GroundTruthEventFrames } from './groundTruthEvents.ts'

// Fixed validation settings, never fitted against hand labels. The contact
// ceiling matches the existing plant check; prominence rejects static stance.
export const STEP_SETTINGS = { confidence: 0.5, radius: 2, maxContactPx: 7, minProminencePx: 1, minIntervalFrames: 3 } as const
export type FootStrike = { step: number; frame: number; foot: 'left' | 'right'; ankleDisplacementPx: number }

export function detectSteps(keypoints: FrameKps[], scores: FrameScores[], snapFrame: number | null) {
  const steps: FootStrike[] = []
  const candidates: Omit<FootStrike, 'step'>[] = []
  const missing: Record<'left' | 'right', number[]> = { left: [], right: [] }
  if (snapFrame === null) return { steps, candidates, missing_ankle_frames: missing, rejected_candidates: [], snap_frame: null, settings: STEP_SETTINGS, warnings: ['no_snap_event'] }
  for (const foot of ['left', 'right'] as const) {
    const index = foot === 'left' ? 27 : 28
    const point = (f: number) => {
      const p = keypoints[f]?.[0]?.[index]
      const confidence = scores[f]?.[0]?.[index]
      return p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && (p[0] !== 0 || p[1] !== 0)
        && typeof confidence === 'number' && confidence >= STEP_SETTINGS.confidence ? p : null
    }
    const displacement = keypoints.map((_, frame) => {
      const a = point(frame - 1), b = point(frame)
      if (!a || !b) {
        if (frame > snapFrame) missing[foot].push(frame)
        return null
      }
      return Math.hypot(b[0] - a[0], b[1] - a[1])
    })
    for (let frame = snapFrame + 1; frame < keypoints.length - STEP_SETTINGS.radius; frame++) {
      // Both flanks must be post-snap and tracked: never bridge a tracking gap.
      if (frame - STEP_SETTINGS.radius <= snapFrame) continue
      const window = displacement.slice(frame - STEP_SETTINGS.radius, frame + STEP_SETTINGS.radius + 1)
      if (window.some(v => v === null)) continue
      const values = window.filter((v): v is number => v !== null)
      const value = displacement[frame]
      if (value === null || value > STEP_SETTINGS.maxContactPx) continue
      if (values.some((v, i) => v < value || (i < STEP_SETTINGS.radius && v === value))) continue
      const before = Math.max(...values.slice(0, STEP_SETTINGS.radius))
      const after = Math.max(...values.slice(STEP_SETTINGS.radius + 1))
      if (Math.min(before, after) - value < STEP_SETTINGS.minProminencePx) continue
      candidates.push({ frame, foot, ankleDisplacementPx: Math.round(value * 100) / 100 })
    }
  }
  candidates.sort((a, b) => a.frame - b.frame || a.ankleDisplacementPx - b.ankleDisplacementPx)
  const rejected: Array<Omit<FootStrike, 'step'> & { reason: string }> = []
  for (const candidate of candidates) {
    const previous = steps.at(-1)
    const reason = previous?.foot === candidate.foot ? 'non_alternating_foot'
      : previous && candidate.frame - previous.frame < STEP_SETTINGS.minIntervalFrames ? 'too_close' : null
    if (reason) rejected.push({ ...candidate, reason })
    else steps.push({ step: steps.length + 1, ...candidate })
  }
  return {
    steps, candidates, missing_ankle_frames: missing, rejected_candidates: rejected,
    snap_frame: snapFrame, settings: STEP_SETTINGS,
    warnings: [
      ...(missing.left.length || missing.right.length ? ['ankle_tracking_gaps_step_numbers_may_be_incomplete'] : []),
      ...(rejected.some(c => c.reason === 'non_alternating_foot') ? ['non_alternating_candidates_possible_missed_strikes'] : []),
      ...(!steps.length ? ['no_foot_strikes_detected'] : []),
    ],
  }
}

export function parseBreakSteps(value: unknown): number[] | null {
  return Array.isArray(value) && value.every((n, i) => typeof n === 'number' && Number.isInteger(n) && n > 0 && (i === 0 || n > value[i - 1])) ? [...value] : null
}

export function resolveStepBreaks(breakSteps: number[] | null, steps: FootStrike[], labels: GroundTruthEventFrames | null) {
  return (breakSteps ?? []).map((step, index) => {
    const strike = steps.find(s => s.step === step)
    const labelled = labels?.breaks[index] ?? null
    return { break_index: index, step, step_frame: strike?.frame ?? null, foot: strike?.foot ?? null,
      labelled_frame: labelled, delta_frames: strike && labelled !== null ? strike.frame - labelled : null,
      status: strike ? 'resolved' : 'step_not_detected' }
  })
}

/** All requested steps must exist; unresolved lists never partially replace detection. */
export function applyStepBreaks(detected: RouteEvents, breakSteps: number[] | null, steps: FootStrike[], routeHasBreak: boolean): RouteEvents {
  if (!routeHasBreak || breakSteps === null || breakSteps.length === 0) return detected
  const resolved = resolveStepBreaks(breakSteps, steps, null)
  if (resolved.some(r => r.step_frame === null)) return detected
  const breaks: RouteEvent[] = resolved.flatMap(r => r.step_frame === null ? [] : [{
    detected: true as const, frame: r.step_frame, start: r.step_frame, end: r.step_frame, confidence: STEP_SETTINGS.confidence,
    detail: { method: 'step_count', source: 'break_steps', step: r.step, foot: r.foot },
  }])
  return { ...detected, breaks, break: breaks.at(-1) ?? detected.break }
}