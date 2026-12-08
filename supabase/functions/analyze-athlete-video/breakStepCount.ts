// Break Step Count (pure, unit-tested from src/test). Counts the discrete foot
// contacts an athlete takes through the break: short "gather" contacts walked
// backward from the plant, plus the plant step. Strides are compared with the
// athlete's own stem stride in pixels, so no pixels-per-yard is needed and no
// velocity is used.
export type Contact = { frame: number; foot: 'left' | 'right'; point: [number, number] }

export const SHORT_STRIDE_FRACTION = 0.75 // stride below this × stem median counts as a short contact
export const MIN_STEM_CONTACTS = 3
export const PLANT_MERGE_FRAMES = 2 // a detected contact this close to the plant frame is the plant

const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const dist = (a: Contact, b: Contact) => Math.hypot(b.point[0] - a.point[0], b.point[1] - a.point[1])
const r2 = (n: number) => Math.round(n * 100) / 100

export function breakStepCount(
  contacts: Contact[],
  plant: Contact,
  stem: { start: number; end: number },
) {
  const sorted = [...contacts].sort((a, b) => a.frame - b.frame)
  const stemContacts = sorted.filter(c => c.frame >= stem.start && c.frame <= stem.end && c.frame < plant.frame - PLANT_MERGE_FRAMES)
  const stemStrides = stemContacts.slice(1).map((c, i) => dist(stemContacts[i], c))
  const base = { stemWindow: stem, stemContactFrames: stemContacts.map(c => c.frame), stemStridesPx: stemStrides.map(r2), plantFrame: plant.frame, plantFoot: plant.foot }
  if (stemContacts.length < MIN_STEM_CONTACTS) {
    return { ok: false as const, reason: 'insufficient_stem_contacts', detail: base }
  }
  const stemMedian = median(stemStrides)
  const floor = stemMedian * SHORT_STRIDE_FRACTION
  const sequence = [...sorted.filter(c => c.frame < plant.frame - PLANT_MERGE_FRAMES), plant]
  const walk: Array<{ frame: number; foot: string; strideInPx: number; fraction: number; short: boolean }> = []
  let short = 0
  let stopReason = 'reached_first_contact'
  for (let j = sequence.length - 2; j >= 1; j--) {
    const stride = dist(sequence[j - 1], sequence[j])
    const isShort = stride < floor
    walk.push({ frame: sequence[j].frame, foot: sequence[j].foot, strideInPx: r2(stride), fraction: r2(stride / stemMedian), short: isShort })
    if (!isShort) { stopReason = 'stride_returned_to_stem_length'; break }
    short++
  }
  return {
    ok: true as const,
    steps: short + 1,
    detail: { ...base, stemMedianStridePx: r2(stemMedian), shortStrideFloorPx: r2(floor), shortStrideFraction: SHORT_STRIDE_FRACTION, shortContacts: short, walk, stopReason },
  }
}
