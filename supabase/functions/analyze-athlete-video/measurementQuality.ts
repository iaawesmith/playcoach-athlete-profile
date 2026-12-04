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

export function measurementCoverage(metrics: QualityMetric[], threshold: number, renormalizeOnSkip = true) {
  const active = metrics.filter(metric => metric.active !== false)
  const weight = (metric: QualityMetric) => typeof metric.weight === 'number' && Number.isFinite(metric.weight) && metric.weight > 0 ? metric.weight : 0
  const successful = active.filter(metric => metric.status === 'scored' && typeof metric.score === 'number' && Number.isFinite(metric.score))
  const activeWeight = active.reduce((sum, metric) => sum + weight(metric), 0)
  const scoredWeight = successful.reduce((sum, metric) => sum + weight(metric), 0)
  const scoredWeightPercent = activeWeight > 0 ? scoredWeight / activeWeight * 100 : 0
  const failedMetrics = active.filter(metric => !successful.includes(metric)).map(metric => ({
    name: metric.name, reason: metric.reason ?? metric.status ?? 'measurement_unavailable', weight: weight(metric),
  }))
  const gradable = scoredWeight > 0 && scoredWeightPercent >= threshold
  // Below threshold: no aggregate at all. Above it, a failed measurement never costs points
  // when the node renormalizes over the weight that actually scored.
  const denominator = renormalizeOnSkip ? scoredWeight : activeWeight
  const aggregateScore = gradable
    ? Math.round(successful.reduce((sum, metric) => sum + Number(metric.score) * weight(metric), 0) / denominator)
    : null
  return { activeWeight, scoredWeight, scoredWeightPercent, failedMetrics, aggregateScore, resultStatus: gradable ? 'gradable' as const : 'not_gradable' as const }
}

export function notGradableFeedback(failed: Array<{ name: string; reason: string }>): string {
  const aspects = Array.from(new Set(failed.map(metric => metric.name))).join(', ')
  return `This rep is not gradable: ${aspects ? `we could not reliably measure ${aspects}.` : 'there were not enough reliable measurements.'} No overall score was issued. Please re-film your rep with your whole body and feet clearly visible throughout the route, in even lighting, with the camera held still.`
}