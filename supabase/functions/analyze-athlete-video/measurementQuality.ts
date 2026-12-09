// Pure measurement gates, weight coverage and deterministic re-film feedback.
export interface QualityMetric {
  name: string
  active?: boolean
  status?: string
  reason?: string
  weight?: number
  score?: number | null
  value?: number | null
  detail?: Record<string, unknown>
  keypoint_mapping?: { keypoint_indices?: number[]; phase_id?: string }
}

export type ReliabilityScores = Array<Array<number[] | undefined>>
export type ReliabilityPhaseWindows = Record<string, { start: number; end: number }>
export type ReliabilityEvent = { detected: boolean; frame?: number } | null | undefined

/** Snap through catch; without a catch, snap through the final phase window. */
export function gradedReliabilityWindow(
  totalFrames: number,
  phaseWindows: ReliabilityPhaseWindows,
  snapEvent?: ReliabilityEvent,
  catchEvent?: ReliabilityEvent,
): { start: number; end: number; basis: 'snap_to_catch' | 'snap_to_last_phase_window' | 'snap_to_clip_end_catch_not_detected' } | null {
  if (!Number.isFinite(totalFrames) || totalFrames <= 0) return null
  const last = totalFrames - 1
  const windows = Object.values(phaseWindows).filter(window =>
    Number.isFinite(window.start) && Number.isFinite(window.end) && window.end >= window.start,
  )
  const clamp = (frame: number) => Math.max(0, Math.min(last, Math.round(frame)))
  const firstPhase = windows.length ? Math.min(...windows.map(window => window.start)) : 0
  const lastPhase = windows.length ? Math.max(...windows.map(window => window.end)) : last
  const start = clamp(snapEvent?.detected && typeof snapEvent.frame === 'number' ? snapEvent.frame : firstPhase)
  const hasCatch = catchEvent?.detected && typeof catchEvent.frame === 'number'
  // A route with catch_included=false ends at its final phase window. If a catch
  // was expected but not detected, later catch-dependent windows do not exist;
  // retain the conservative full post-snap route so tracking loss before the
  // actual catch cannot become invisible merely because detection failed (In).
  const catchExpectedButNotDetected = !hasCatch && catchEvent !== null && catchEvent !== undefined
  const end = Math.max(start, clamp(hasCatch ? catchEvent.frame as number : catchExpectedButNotDetected ? last : lastPhase))
  const basis = hasCatch ? 'snap_to_catch' : catchExpectedButNotDetected ? 'snap_to_clip_end_catch_not_detected' : 'snap_to_last_phase_window'
  return { start, end, basis }
}

export function summarizeKeypointConfidence(scores: ReliabilityScores, frameOffset = 0) {
  const totals = new Map<number, { total: number; min: number; minFrame: number; framesBelow: number; count: number }>()

  for (let frameIndex = 0; frameIndex < scores.length; frameIndex += 1) {
    const personScores = scores[frameIndex]?.[0]
    if (!Array.isArray(personScores)) continue

    personScores.forEach((score, index) => {
      if (!Number.isFinite(score)) return
      const current = totals.get(index) ?? { total: 0, min: 1, minFrame: frameIndex + frameOffset, framesBelow: 0, count: 0 }
      current.total += score
      current.count += 1
      if (score < current.min) {
        current.min = score
        current.minFrame = frameIndex + frameOffset
      }
      if (score < 0.7) current.framesBelow += 1
      totals.set(index, current)
    })
  }

  return Array.from(totals.entries()).map(([index, summary]) => {
    const mean = summary.count > 0 ? summary.total / summary.count : 0
    const percentBelow = summary.count > 0 ? (summary.framesBelow / summary.count) * 100 : 0
    return {
      index,
      name: `Keypoint ${index}`,
      mean_confidence: Number(mean.toFixed(3)),
      min_confidence: Number(summary.min.toFixed(3)),
      min_frame: summary.minFrame,
      frames_below: summary.framesBelow,
      total_frames: summary.count,
      percent_below: Number(percentBelow.toFixed(1)),
      status: percentBelow <= 10 ? 'RELIABLE' as const : percentBelow <= 30 ? 'MARGINAL' as const : 'UNRELIABLE' as const,
    }
  })
}

export function measurementFailure(
  indices: number[], keypointConfidence: unknown, detail?: Record<string, unknown>,
): string | null {
  if (detail?.method === 'mid_window_plant_not_found') return 'plant_contact_not_detected'
  if (Array.isArray(keypointConfidence) && keypointConfidence.some((entry: unknown) => {
    if (!entry || typeof entry !== 'object') return false
    const point = entry as Record<string, unknown>
    return point.status === 'UNRELIABLE' && typeof point.index === 'number' && indices.includes(point.index)
  })) return 'keypoint_unreliable_at_clip_level'
  return null
}

export function gateStoredMeasurements<T extends QualityMetric>(metrics: T[], confidence: unknown): T[] {
  return metrics.map(metric => {
    const bilateral = metric.detail?.bilateralDecision as { effectiveIndices?: number[] } | undefined
    const reason = measurementFailure(bilateral?.effectiveIndices ?? metric.keypoint_mapping?.keypoint_indices ?? [], confidence, metric.detail)
    return reason ? { ...metric, status: 'skipped', reason, score: null } : metric
  })
}

const metricWeight = (metric: QualityMetric) => typeof metric.weight === 'number' && Number.isFinite(metric.weight) && metric.weight > 0 ? metric.weight : 0

/** Every positively weighted phase needs at least half its active weight scored. */
export function unmeasuredActivePhases(metrics: QualityMetric[], phases: Array<{ id: string; name: string }> = []) {
  const byPhase = new Map<string, { activeWeight: number; scoredWeight: number }>()
  for (const metric of metrics.filter(m => m.active !== false)) {
    const id = metric.keypoint_mapping?.phase_id
    const weight = metricWeight(metric)
    if (typeof id !== 'string' || !id || weight === 0) continue
    const ok = metric.status === 'scored' && typeof metric.score === 'number' && Number.isFinite(metric.score)
    const totals = byPhase.get(id) ?? { activeWeight: 0, scoredWeight: 0 }
    byPhase.set(id, { activeWeight: totals.activeWeight + weight, scoredWeight: totals.scoredWeight + (ok ? weight : 0) })
  }
  return [...byPhase].filter(([, totals]) => totals.scoredWeight < totals.activeWeight * 0.5)
    .map(([id, totals]) => ({ id, name: phases.find(p => p.id === id)?.name ?? id, ...totals }))
}

export function measurementCoverageReason(coverage: ReturnType<typeof measurementCoverage>, threshold: number): string {
  const reasons = coverage.unmeasuredPhases.map(p => `phase_under_measured:${p.name} (${p.scoredWeight} of ${p.activeWeight} weight scored)`)
  if (coverage.scoredWeightPercent < threshold || coverage.scoredWeight === 0) {
    reasons.push(`Only ${coverage.scoredWeightPercent.toFixed(1)}% of active metric weight was measured; ${threshold}% required`)
  }
  return reasons.join(', ')
}

export function measurementCoverage(metrics: QualityMetric[], threshold: number, renormalizeOnSkip = true, phases?: Array<{ id: string; name: string }>) {
  // Unknown catch evidence is not a technical failure and must not cost coverage or points.
  const active = metrics.filter(metric => metric.active !== false && !(metric.name === 'Catch Made' && metric.status === 'skipped' && metric.reason === 'no_catch_status'))
  const weight = metricWeight
  const successful = active.filter(metric => metric.status === 'scored' && typeof metric.score === 'number' && Number.isFinite(metric.score))
  const activeWeight = active.reduce((sum, metric) => sum + weight(metric), 0)
  const scoredWeight = successful.reduce((sum, metric) => sum + weight(metric), 0)
  const scoredWeightPercent = activeWeight > 0 ? scoredWeight / activeWeight * 100 : 0
  const failedMetrics = active.filter(metric => !successful.includes(metric)).map(metric => ({
    name: metric.name, reason: metric.reason ?? metric.status ?? 'measurement_unavailable', weight: weight(metric),
  }))
  // Phase coverage applies when phases are supplied (the analyzer always supplies them).
  const unmeasuredPhases = phases ? unmeasuredActivePhases(active, phases) : []
  const gradable = scoredWeight > 0 && scoredWeightPercent >= threshold && unmeasuredPhases.length === 0
  // Below threshold: no aggregate at all. Above it, a failed measurement never costs points
  // when the node renormalizes over the weight that actually scored.
  const denominator = renormalizeOnSkip ? scoredWeight : activeWeight
  const aggregateScore = gradable
    ? Math.round(successful.reduce((sum, metric) => sum + Number(metric.score) * weight(metric), 0) / denominator)
    : null
  return { activeWeight, scoredWeight, scoredWeightPercent, failedMetrics, unmeasuredPhases, aggregateScore, resultStatus: gradable ? 'gradable' as const : 'not_gradable' as const }
}

export function notGradableFeedback(failed: Array<{ name: string; reason: string }>): string {
  const aspects = Array.from(new Set(failed.map(metric => metric.name))).join(', ')
  return `This rep is not gradable: ${aspects ? `we could not reliably measure ${aspects}.` : 'there were not enough reliable measurements.'} No overall score was issued. Please re-film your rep with your whole body and feet clearly visible throughout the route, in even lighting, with the camera held still.`
}