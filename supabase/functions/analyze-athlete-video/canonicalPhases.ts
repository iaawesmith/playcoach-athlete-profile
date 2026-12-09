export type CanonicalPhase = 'release' | 'stem' | 'break' | 'catch'

const names: Record<string, CanonicalPhase> = {
  Release: 'release',
  Stem: 'stem', 'Vertical Stem': 'stem', 'Shallow Stem': 'stem', 'Flat Stem': 'stem', Acceleration: 'stem',
  Break: 'break', 'Snap Back': 'break', 'Sink & Turn': 'break', Cross: 'break', 'Wheel Turn': 'break', 'Top Speed': 'break',
  'Catch Window': 'catch', Tracking: 'catch', Secure: 'catch', 'YAC (After Catch)': 'catch', 'Turn Upfield': 'catch', 'Sideline Control': 'catch',
}

/** Use names, never sequence order; absent scores contribute neither weight nor a zero. */
export function canonicalPhaseScores(
  phases: Array<{ id: string; name: string }>,
  scores: Record<string, number>,
  metrics: Array<{ active?: boolean; weight?: number; keypoint_mapping?: { phase_id?: string } }>,
): Partial<Record<CanonicalPhase, number>> {
  const totals = new Map<CanonicalPhase, { weighted: number; weight: number }>()
  for (const phase of phases) {
    const key = names[phase.name]
    const score = scores[phase.id]
    if (!key || typeof score !== 'number' || !Number.isFinite(score)) continue
    const weight = metrics.filter(m => m.active !== false && m.keypoint_mapping?.phase_id === phase.id)
      .reduce((sum, m) => sum + (typeof m.weight === 'number' && Number.isFinite(m.weight) && m.weight > 0 ? m.weight : 0), 0)
    if (weight <= 0) continue
    const total = totals.get(key) ?? { weighted: 0, weight: 0 }
    totals.set(key, { weighted: total.weighted + score * weight, weight: total.weight + weight })
  }
  return Object.fromEntries([...totals].map(([key, total]) => [key, total.weighted / total.weight]))
}