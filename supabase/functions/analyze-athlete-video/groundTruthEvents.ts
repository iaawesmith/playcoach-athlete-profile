import type { RouteEvent, RouteEvents } from './segmentation.ts'

/** Hand-labelled, zero-based frame indices into the stored 30 fps library clip. */
export type GroundTruthEventFrames = {
  snap: number
  breaks: number[]
  catch: number | null
}

const frameIsValid = (value: unknown, totalFrames: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < totalFrames

/** Invalid or out-of-range labels are never partially applied. */
export function parseGroundTruthEvents(value: unknown, totalFrames: number): GroundTruthEventFrames | null {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !Number.isInteger(totalFrames) || totalFrames <= 0) return null
  const candidate = value as Record<string, unknown>
  const snapFrame = candidate.snap
  if (!frameIsValid(snapFrame, totalFrames) || !Array.isArray(candidate.breaks)) return null
  if (!candidate.breaks.every((frame, index) => frameIsValid(frame, totalFrames) && (index === 0 || frame > (candidate.breaks[index - 1] as number)))) return null
  const catchFrame = candidate.catch
  const parsedCatch = catchFrame === null ? null : frameIsValid(catchFrame, totalFrames) ? catchFrame : undefined
  if (parsedCatch === undefined) return null
  return { snap: snapFrame, breaks: [...candidate.breaks] as number[], catch: parsedCatch }
}

function labelledEvent(frame: number, breakIndex?: number): RouteEvent {
  return {
    detected: true,
    frame,
    start: frame,
    end: frame,
    confidence: 1,
    detail: {
      method: 'hand_labelled',
      source: 'ground_truth_events',
      frame_index_basis: 'zero_based_stored_clip_30fps',
      ...(breakIndex === undefined ? {} : { break_index: breakIndex }),
    },
  }
}

/**
 * Library-only replacement of the events used by phase windows and metric math.
 * The existing single break phase and route-depth ruler use the last ordered
 * break; every labelled break remains available on `breaks` for diagnostics and
 * future multi-break phase mappings. The detector result is retained separately.
 */
export function applyGroundTruthEvents(
  labels: GroundTruthEventFrames,
  detected: RouteEvents,
  routeHasBreak: boolean,
  catchIncluded: boolean,
): RouteEvents {
  const breakEvents = routeHasBreak ? labels.breaks.map((frame, index) => labelledEvent(frame, index)) : []
  const primaryBreak = breakEvents.length ? breakEvents[breakEvents.length - 1] : routeHasBreak
    ? { detected: false as const, reason: 'no_labelled_break', detail: { method: 'hand_labelled', source: 'ground_truth_events' } }
    : null
  const catchEvent = !catchIncluded ? null : labels.catch === null
    ? { detected: false as const, reason: 'no_labelled_catch', detail: { method: 'hand_labelled', source: 'ground_truth_events' } }
    : labelledEvent(labels.catch)
  return {
    snap: labelledEvent(labels.snap),
    break: primaryBreak,
    catch: catchEvent,
    breaks: breakEvents,
  }
}

const eventFrame = (event: RouteEvent | null): number | null => event?.detected ? event.frame : null
const breakFrames = (events: RouteEvents): number[] => {
  if (events.breaks) return events.breaks.map(eventFrame).filter((frame): frame is number => frame !== null)
  const primary = eventFrame(events.break)
  return primary === null ? [] : [primary]
}

/** Detector deltas are detected minus labelled; the primary break is the last one. */
export function compareRouteEvents(
  detected: RouteEvents,
  used: RouteEvents,
  labels: GroundTruthEventFrames | null,
): Record<string, unknown> {
  const detectedBreaks = breakFrames(detected)
  const primaryDetectedBreak = detectedBreaks.length ? detectedBreaks[detectedBreaks.length - 1] : null
  const detectedSnap = eventFrame(detected.snap)
  const detectedCatch = eventFrame(detected.catch)
  const delta = (detectedFrame: number | null, labelledFrame: number | null) => ({
    detected_frame: detectedFrame,
    labelled_frame: labelledFrame,
    delta_frames: detectedFrame === null || labelledFrame === null ? null : detectedFrame - labelledFrame,
  })
  return {
    detected: { snap: detectedSnap, breaks: detectedBreaks, catch: detectedCatch },
    labelled: labels ? { snap: labels.snap, breaks: labels.breaks, catch: labels.catch } : null,
    used: { snap: eventFrame(used.snap), breaks: breakFrames(used), catch: eventFrame(used.catch) },
    deltas: labels ? {
      snap: delta(detectedSnap, labels.snap),
      breaks: labels.breaks.map((labelledFrame, index) => ({
        break_index: index,
        ...delta(index === labels.breaks.length - 1 ? primaryDetectedBreak : null, labelledFrame),
      })),
      catch: delta(detectedCatch, labels.catch),
    } : null,
    delta_definition: 'detected_frame - labelled_frame; the primary detector break is compared with the last labelled break',
  }
}
