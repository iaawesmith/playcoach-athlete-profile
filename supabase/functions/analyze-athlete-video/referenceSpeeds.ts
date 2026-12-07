// Coach-measured reference speeds for calibration-library clips.
// Validation diagnostics only: nothing here feeds scoring. Pure, unit-tested.

export type ReferenceSpeeds = {
  unit: 'mph'
  source: string | null
  coachRangeMph: { min: number; max: number } | null
  speeds: Record<string, number>
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

export function parseReferenceSpeeds(raw: unknown): ReferenceSpeeds | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  if (r.unit !== 'mph' || !r.speeds || typeof r.speeds !== 'object' || Array.isArray(r.speeds)) return null
  const speeds: Record<string, number> = {}
  for (const [k, v] of Object.entries(r.speeds as Record<string, unknown>)) if (isNum(v)) speeds[k] = v
  if (Object.keys(speeds).length === 0) return null
  const range = r.coach_range_mph as Record<string, unknown> | undefined
  return {
    unit: 'mph',
    source: typeof r.source === 'string' ? r.source : null,
    coachRangeMph: range && isNum(range.min) && isNum(range.max) ? { min: range.min, max: range.max } : null,
    speeds,
  }
}

/** Which coach reference a metric is compared to, by metric name. Null = no reference. */
export function referenceKeyForMetric(metricName: string, available: Record<string, number>): string | null {
  const has = (k: string) => k in available
  if (/top speed/i.test(metricName)) return has('top') ? 'top' : null
  if (/release speed/i.test(metricName)) return has('release') ? 'release' : null
  if (/speed retention/i.test(metricName)) return has('after_turn') ? 'after_turn' : has('out_of_break') ? 'out_of_break' : null
  return null
}

type MetricLike = { name?: unknown; unit?: unknown; value?: unknown; status?: unknown; reason?: unknown; detail?: unknown }

export function buildReferenceSpeedCheck(metrics: MetricLike[], refs: ReferenceSpeeds) {
  const used = new Set<string>()
  const rows = metrics
    .filter((m) => typeof m.unit === 'string' && m.unit.trim().toLowerCase() === 'mph' && typeof m.name === 'string')
    .map((m) => {
      const name = m.name as string
      const key = referenceKeyForMetric(name, refs.speeds)
      if (key) used.add(key)
      const value = isNum(m.value) ? m.value : null
      const reference = key ? refs.speeds[key] : null
      const detail = (m.detail && typeof m.detail === 'object' ? m.detail : {}) as Record<string, unknown>
      return {
        metric: name,
        status: typeof m.status === 'string' ? m.status : null,
        reason: typeof m.reason === 'string' ? m.reason : null,
        measured_mph: value,
        net_displacement_mph: isNum(detail.netDisplacementMph) ? detail.netDisplacementMph : null,
        reference_key: key,
        reference_mph: reference,
        delta_mph: value !== null && reference !== null ? Math.round((value - reference) * 100) / 100 : null,
        within_coach_range: value !== null && refs.coachRangeMph ? value >= refs.coachRangeMph.min && value <= refs.coachRangeMph.max : null,
      }
    })
  return {
    used_for_scoring: false,
    unit: 'mph',
    source: refs.source,
    coach_range_mph: refs.coachRangeMph,
    references: refs.speeds,
    metrics: rows,
    unmatched_references: Object.keys(refs.speeds).filter((k) => !used.has(k)),
  }
}
