// Pure route-depth calibration. Coordinates are original-frame pixels, already
// inverse-mapped by the pose service when auto-zoom crops are used.
import { smoothHips, type Pt, type RouteEvent } from './segmentation.ts'

export type RouteDepthCalibration = {
  accepted: boolean
  pixelsPerYard: number | null
  reason: string
  details: Record<string, unknown>
}

export type RouteDepthResolvedCalibration = {
  pixelsPerYard: number | null
  source: 'dynamic' | 'route_depth' | 'height_based' | 'body_based' | 'static' | 'none'
  perFrame?: number[] | null
  confidence: number
  reason: string
  details: Record<string, unknown>
}

export type RouteDepthCalibrationAudit = {
  selected_source: 'dynamic' | 'route_depth' | 'height_based' | 'body_based' | 'static' | 'none'
  selected_ppy: number | null
  selected_mode: 'per_frame' | 'single' | null
  selection_rule: string
  candidates: Array<Record<string, unknown>>
  per_frame_scale: Record<string, unknown> | null
  flags: Array<Record<string, unknown>>
}

const ROUTE_SELECTION_RULE = 'first acceptable in priority order: dynamic > route_depth (sideline snap-to-break) > height_based (per_frame, then single) > body_width > static'

/** Result summary reports the selected analyzer ruler, never the raw service estimate. */
export function selectedCalibrationMetadata(audit: RouteDepthCalibrationAudit) {
  return {
    pixels_per_yard: audit.selected_ppy,
    calibration_source: audit.selected_source,
  }
}

/**
 * Sideline geometry: downfield travel projects primarily to horizontal image
 * motion. Use |breakHipX - snapHipX| / measured upfield depth. Vertical motion,
 * apparent athlete size and Euclidean path length are excluded because they
 * also contain lateral/depth movement and posture noise. The known depth is
 * the straight upfield component at the plant, not total distance travelled.
 */
export function computeRouteDepthCalibration(input: {
  hips: Array<Pt | null>
  snapEvent: RouteEvent
  breakEvent: RouteEvent | null
  expectedRouteDepthYards: number | null
  cameraAngle: string
}): RouteDepthCalibration {
  const { hips, snapEvent, breakEvent, expectedRouteDepthYards, cameraAngle } = input
  const snapFrame = snapEvent.detected ? snapEvent.frame : null
  const breakFrame = breakEvent?.detected ? breakEvent.frame : null
  const details: Record<string, unknown> = {
    method: 'sideline_horizontal_hip_displacement',
    coordinate_space: 'original_frame_pixels',
    geometry: 'absolute horizontal hip displacement / straight upfield route depth; vertical and total-path displacement excluded',
    snapFrame,
    breakFrame,
    expectedRouteDepthYards,
    cameraAngle,
  }
  const reject = (reason: string): RouteDepthCalibration => ({ accepted: false, pixelsPerYard: null, reason, details })
  if (cameraAngle !== 'sideline') return reject('unsupported_camera_angle')
  if (!breakEvent?.detected) return reject('no_break_event')
  if (expectedRouteDepthYards === null || !Number.isFinite(expectedRouteDepthYards) || expectedRouteDepthYards <= 0) return reject('no_expected_route_depth')
  if (!snapEvent.detected) return reject('no_snap_event')
  if (breakFrame === null || breakFrame <= snapEvent.frame) return reject('invalid_event_order')

  // Match break detection's centered five-frame smoothing. This can supply an
  // event-frame hip from valid neighbours; metric keypoint gaps remain intact.
  const smoothed = smoothHips(hips)
  const eventHip = (frame: number): Pt | null => {
    const existing = smoothed[frame]
    if (existing) return existing
    const neighbours = hips.slice(Math.max(0, frame - 2), Math.min(hips.length, frame + 3))
      .filter((point): point is Pt => point !== null)
    if (!neighbours.length) return null
    return [
      neighbours.reduce((sum, point) => sum + point[0], 0) / neighbours.length,
      neighbours.reduce((sum, point) => sum + point[1], 0) / neighbours.length,
    ]
  }
  const snapHip = eventHip(snapEvent.frame)
  const breakHip = eventHip(breakFrame)
  if (!snapHip || !breakHip) return reject('missing_smoothed_hip')
  const displacementPx = Math.abs(breakHip[0] - snapHip[0])
  if (!(displacementPx > 0)) return reject('zero_horizontal_displacement')
  const pixelsPerYard = displacementPx / expectedRouteDepthYards
  return {
    accepted: true,
    pixelsPerYard: Number(pixelsPerYard.toFixed(3)),
    reason: 'route_depth_snap_to_break',
    details: {
      ...details,
      snapHipX: Number(snapHip[0].toFixed(3)),
      breakHipX: Number(breakHip[0].toFixed(3)),
      horizontalDisplacementPx: Number(displacementPx.toFixed(3)),
      verticalDisplacementExcluded: true,
      totalPathLengthExcluded: true,
    },
  }
}

/** Add the candidate to every audit; select it only behind dynamic calibration. */
export function prioritizeRouteDepthCalibration<
  R extends RouteDepthResolvedCalibration,
  A extends RouteDepthCalibrationAudit,
>(resolved: R, audit: A, candidate: RouteDepthCalibration): { resolved: R; audit: A } {
  const useRoute = candidate.accepted && candidate.pixelsPerYard !== null && resolved.source !== 'dynamic'
  const remaining = audit.candidates.filter(item => item.source !== 'route_depth').map(item =>
    useRoute && item.source === 'height_based' && item.status === 'used'
      ? { ...item, status: 'computed_but_not_selected' }
      : item,
  )
  const candidateAudit = {
    source: 'route_depth',
    ppy: candidate.pixelsPerYard,
    status: candidate.accepted ? (useRoute ? 'used' : 'computed_but_not_selected') : 'rejected',
    reason: candidate.reason,
    details: candidate.details,
  }
  const nextAudit = {
    ...audit,
    selected_source: useRoute ? 'route_depth' : audit.selected_source,
    selected_ppy: useRoute ? candidate.pixelsPerYard : audit.selected_ppy,
    selected_mode: useRoute ? 'single' : audit.selected_mode,
    selection_rule: ROUTE_SELECTION_RULE,
    candidates: [candidateAudit, ...remaining],
    per_frame_scale: useRoute ? null : audit.per_frame_scale,
    flags: useRoute ? audit.flags.filter(flag => flag.flag !== 'depth_motion_present') : audit.flags,
  } as A
  if (!useRoute || candidate.pixelsPerYard === null) return { resolved, audit: nextAudit }
  const nextResolved = {
    ...resolved,
    pixelsPerYard: candidate.pixelsPerYard,
    perFrame: null,
    source: 'route_depth',
    confidence: 0.9,
    reason: candidate.reason,
    details: {
      ...candidate.details,
      fallbackSource: resolved.source,
      fallbackPixelsPerYard: resolved.pixelsPerYard,
    },
  } as R
  return { resolved: nextResolved, audit: nextAudit }
}
