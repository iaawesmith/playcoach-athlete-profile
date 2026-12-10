export const PLAYCOACH_PHASE_KEYS = ['release', 'stem', 'break', 'catch'] as const

export type PlaycoachPhaseKey = typeof PLAYCOACH_PHASE_KEYS[number]

export interface PlaycoachSubmissionContextInput {
  athleteHeightInches: number
  cameraAngle: string
  routeDirection?: string
  catchStatus?: string
  peopleInVideo?: string
  athleteLevel?: string
  routeDepthYards?: number | null
  breakDepthYards?: number | null
  startSeconds: number
  endSeconds: number
}

export interface PlaycoachResultRow {
  aggregate_score: unknown
  canonical_phase_scores: unknown
  strengths: unknown
  improvements: unknown
  drills: unknown
  coach_message: unknown
  confidence_flags: unknown
  result_data: unknown
}

export function normalizeRouteName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase()
}

/** Constant-time comparison for the server-to-server shared secret. */
export function playcoachSecretMatches(supplied: string | null, expected: string): boolean {
  if (!supplied || !expected) return false
  const left = new TextEncoder().encode(supplied)
  const right = new TextEncoder().encode(expected)
  let difference = left.length ^ right.length
  const length = Math.max(left.length, right.length)
  for (let index = 0; index < length; index += 1) {
    difference |= (left[index % left.length] ?? 0) ^ (right[index % right.length] ?? 0)
  }
  return difference === 0
}

export function buildPlaycoachAnalysisContext(input: PlaycoachSubmissionContextInput): Record<string, unknown> {
  const catchStatus = input.catchStatus?.trim().toLowerCase() || undefined
  const context: Record<string, unknown> = {
    athlete_height: { value: input.athleteHeightInches, unit: 'inches' },
    athlete_height_unit: 'inches',
    camera_angle: input.cameraAngle,
    route_direction: input.routeDirection?.trim() || 'unknown',
    people_in_video: input.peopleInVideo?.trim() || 'unknown',
    athlete_level: input.athleteLevel?.trim() || 'unknown',
    catch_included: catchStatus ? catchStatus !== 'no' : false,
    start_seconds: input.startSeconds,
    end_seconds: input.endSeconds,
    route_depth_yards: input.routeDepthYards ?? null,
    break_depth_yards: input.breakDepthYards ?? null,
  }
  if (catchStatus) context.catch_status = catchStatus
  if (input.routeDepthYards != null || input.breakDepthYards != null) {
    context.ground_truth = {
      expected_route_depth_yards: input.routeDepthYards ?? null,
      break_depth_yards: input.breakDepthYards ?? null,
    }
  }
  return context
}

export function playcoachFailureMessage(status: 'failed' | 'cancelled', internalMessage: unknown): string {
  if (status === 'cancelled') return 'This video analysis was stopped. Please submit the video again.'
  const message = typeof internalMessage === 'string' ? internalMessage.toLowerCase() : ''
  if (message.includes('clip duration')) {
    return 'The video is too short to grade. Please film one full route from just before the start through the catch.'
  }
  if (message.includes('video') || message.includes('http') || message.includes('url') || message.includes('cloud run')) {
    return 'We could not open this video. Please upload it again with a new shareable video link.'
  }
  return 'We could not finish grading this video. Please try uploading it again.'
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, 3)
}

function publicPhaseScores(value: unknown): Partial<Record<PlaycoachPhaseKey, number>> {
  const source = record(value)
  const scores: Partial<Record<PlaycoachPhaseKey, number>> = {}
  for (const key of PLAYCOACH_PHASE_KEYS) {
    const score = source[key]
    if (typeof score === 'number' && Number.isFinite(score)) scores[key] = score
  }
  return scores
}

interface FilmQuality {
  ok: boolean
  message: string | null
}

function durationAdvice(actual: unknown): string {
  const seconds = typeof actual === 'string' ? Number.parseFloat(actual) : Number.NaN
  if (Number.isFinite(seconds) && seconds > 10) {
    return 'The video is longer than needed. Trim it to one full route, from just before the start through the catch.'
  }
  return 'The video is too short to grade well. Film one full route from just before the start through the catch.'
}

function filmingAdvice(issue: string): string {
  if (issue.includes('too small') || issue.includes('too far')) {
    return 'The camera was too far away — try filming from about 10 yards to the side, with the whole body and feet visible.'
  }
  if (issue.includes('no person')) {
    return 'We could not see the athlete clearly. Film one athlete at a time, with their whole body and feet visible.'
  }
  if (issue.includes('blur')) {
    return 'The video was too blurry to follow the movement. Film in good light and hold the camera still.'
  }
  return 'We could not see the whole body clearly throughout the route. Keep the head and feet in view, hold the camera still, and film from the side.'
}

export function playcoachFilmQuality(row: PlaycoachResultRow): FilmQuality {
  const resultData = record(row.result_data)
  const logData = record(resultData.log_data)
  const preflight = record(logData.preflight)
  const checks = Array.isArray(preflight.checks) ? preflight.checks : []
  const durationWarning = checks.find((check) => {
    const item = record(check)
    return item.name === 'Clip duration' && (item.result === 'WARN' || item.result === 'FAIL')
  })
  if (durationWarning) return { ok: false, message: durationAdvice(record(durationWarning).actual) }

  const poseLog = record(logData.rtmlib)
  const issue = typeof poseLog.most_common_issue === 'string' ? poseLog.most_common_issue.toLowerCase() : ''
  const hasConfidenceFlags = Array.isArray(row.confidence_flags) && row.confidence_flags.length > 0
  const noGrade = typeof row.aggregate_score !== 'number' || !Number.isFinite(row.aggregate_score)
  if (hasConfidenceFlags || noGrade) return { ok: false, message: filmingAdvice(issue) }
  return { ok: true, message: null }
}

/** Explicit allow-list: no metric, calibration, keypoint, UUID-phase or log fields can leak. */
export function mapPlaycoachResult(row: PlaycoachResultRow) {
  const aggregate = row.aggregate_score
  return {
    status: 'complete' as const,
    grade: typeof aggregate === 'number' && Number.isFinite(aggregate) ? Math.round(aggregate) : null,
    scores: publicPhaseScores(row.canonical_phase_scores),
    strengths: stringList(row.strengths),
    improvements: stringList(row.improvements),
    drills: stringList(row.drills),
    coachMessage: typeof row.coach_message === 'string' ? row.coach_message : '',
    filmQuality: playcoachFilmQuality(row),
  }
}
