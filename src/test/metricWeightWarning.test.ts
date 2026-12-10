import { describe, expect, it } from 'vitest'
import { computeCategories, computeScore } from '@/features/athlete-lab/components/NodeReadinessBar'
import type { KeyMetric, TrainingNode } from '@/features/athlete-lab/types'

const metric = (weight: number): KeyMetric => ({
  name: 'Test metric',
  description: 'Test measurement',
  eliteTarget: '1',
  unit: 'boolean',
  weight,
  tolerance: 1,
  active: true,
  depends_on_metric_id: null,
  requires_catch: false,
  keypoint_mapping: { calculation_type: 'catch_made', keypoint_indices: [], phase_id: 'catch', side_rule: 'fixed' },
} as unknown as KeyMetric)

const nodeWithWeights = (weights: number[]): TrainingNode => ({
  key_metrics: weights.map(metric),
  elite_videos: [],
  reference_calibrations: [],
  llm_prompt_template: '{{mastery_score}} {{metric_results}}',
  camera_guidelines: {},
  form_checkpoints: [],
  segmentation_method: 'proportional',
  phase_breakdown: [
    { id: 'release', name: 'Release', proportion_weight: 25 },
    { id: 'stem', name: 'Stem', proportion_weight: 25 },
    { id: 'break', name: 'Break', proportion_weight: 25 },
    { id: 'catch', name: 'Catch Window', proportion_weight: 25 },
  ],
} as unknown as TrainingNode)

describe('Active metric weight total', () => {
  it('warns at 105 without lowering readiness or blocking Set Live', () => {
    const at100 = computeCategories(nodeWithWeights([25, 25, 25, 25]))
    const at105 = computeCategories(nodeWithWeights([25, 25, 25, 30]))
    const weightCheck = at105.find((category) => category.name === 'Metrics & Keypoints')?.checks
      .find((check) => check.label.startsWith('Active weights sum'))
    expect(weightCheck).toMatchObject({ pass: false, warning: true })
    expect(weightCheck?.label).not.toContain('must')
    expect(computeScore(at105)).toBe(computeScore(at100))
  })
})
