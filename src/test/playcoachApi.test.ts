import { describe, expect, it } from 'vitest'
import {
  buildPlaycoachAnalysisContext,
  mapPlaycoachResult,
  normalizeRouteName,
  playcoachFailureMessage,
  playcoachSecretMatches,
} from '../../supabase/functions/_shared/playcoachApi'

describe('PlayCoach public API safeguards', () => {
  it('accepts only the matching shared secret', () => {
    expect(playcoachSecretMatches('correct-secret', 'correct-secret')).toBe(true)
    expect(playcoachSecretMatches('wrong-secret', 'correct-secret')).toBe(false)
    expect(playcoachSecretMatches(null, 'correct-secret')).toBe(false)
  })

  it('normalizes route case and repeated or trailing whitespace', () => {
    expect(normalizeRouteName('  slANT   ')).toBe('slant')
    expect(normalizeRouteName('Wheel  Turn')).toBe('wheel turn')
  })

  it('passes height and optional route depth into the existing analysis context', () => {
    const context = buildPlaycoachAnalysisContext({
      athleteHeightInches: 69,
      cameraAngle: 'sideline',
      routeDirection: 'left',
      catchStatus: 'caught',
      peopleInVideo: 'solo',
      athleteLevel: 'youth',
      routeDepthYards: 3,
      breakDepthYards: 3,
      startSeconds: 0,
      endSeconds: 6,
    })
    expect(context.athlete_height).toEqual({ value: 69, unit: 'inches' })
    expect(context.catch_status).toBe('caught')
    expect(context.catch_included).toBe(true)
    expect(context.ground_truth).toEqual({ expected_route_depth_yards: 3, break_depth_yards: 3 })
  })

  it('omits catch evidence instead of treating an absent status as a drop', () => {
    const context = buildPlaycoachAnalysisContext({
      athleteHeightInches: 69,
      cameraAngle: 'sideline',
      startSeconds: 0,
      endSeconds: 6,
    })
    expect(context.catch_status).toBeUndefined()
    expect(context.catch_included).toBe(false)
  })

  it('returns only child-safe fields and canonical phase names', () => {
    const response = mapPlaycoachResult({
      aggregate_score: 89,
      canonical_phase_scores: { release: 94.5, stem: 93.8, break: 89, catch: 99, unexpected: 1 },
      strengths: ['Smooth steps'],
      improvements: ['Stay low'],
      drills: ['Practice slow cuts'],
      coach_message: 'Great work. Keep practicing!',
      confidence_flags: [],
      result_data: {
        pixels_per_yard: 112.5,
        metric_results: [{ name: 'Internal metric', value: 123 }],
        log_data: { preflight: { checks: [] }, rtmlib: {} },
      },
    })
    expect(response).toEqual({
      status: 'complete',
      grade: 89,
      scores: { release: 94.5, stem: 93.8, break: 89, catch: 99 },
      strengths: ['Smooth steps'],
      improvements: ['Stay low'],
      drills: ['Practice slow cuts'],
      coachMessage: 'Great work. Keep practicing!',
      filmQuality: { ok: true, message: null },
    })
    expect(JSON.stringify(response)).not.toContain('Internal metric')
    expect(JSON.stringify(response)).not.toContain('pixels_per_yard')
  })

  it('omits missing phases and never invents a zero score for an ungradable result', () => {
    const response = mapPlaycoachResult({
      aggregate_score: null,
      canonical_phase_scores: { stem: 78.9, break: 84.1 },
      strengths: [], improvements: [], drills: [], coach_message: '',
      confidence_flags: [{ metric: 'private', reason: 'low_confidence' }],
      result_data: { log_data: { preflight: { checks: [] }, rtmlib: { most_common_issue: 'Athlete too small / too far in frame' } } },
    })
    expect(response.grade).toBeNull()
    expect(response.scores).toEqual({ stem: 78.9, break: 84.1 })
    expect(response.filmQuality.ok).toBe(false)
    expect(response.filmQuality.message).toContain('10 yards')
    expect(JSON.stringify(response)).not.toContain('low_confidence')
  })

  it('turns preflight duration warnings into plain retake advice', () => {
    const response = mapPlaycoachResult({
      aggregate_score: 90,
      canonical_phase_scores: {}, strengths: [], improvements: [], drills: [], coach_message: '', confidence_flags: [],
      result_data: { log_data: { preflight: { checks: [{ name: 'Clip duration', actual: '14s', result: 'WARN' }] } } },
    })
    expect(response.filmQuality).toEqual({ ok: false, message: 'The video is longer than needed. Trim it to one full route, from just before the start through the catch.' })
  })

  it('never exposes internal failure details', () => {
    const message = playcoachFailureMessage('failed', 'Cloud Run pipeline error 500: HTTP Error 400 with private URL')
    expect(message).toBe('We could not open this video. Please upload it again with a new shareable video link.')
    expect(message).not.toContain('500')
    expect(message).not.toContain('private URL')
  })
})
