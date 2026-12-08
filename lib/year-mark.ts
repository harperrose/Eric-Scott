const YEAR_MARK = /\{(\d{4})\}/

// A visual placeholder until dates are filled out in Are.na.
export const PLACEHOLDER_YEAR = "2000"

/** Pull a `{1992}` year out of an Are.na description and return the remaining text. */
export function markedYear(
  source: string,
  { preserveLineBreaks = false } = {},
): { year: string; text: string } {
  const match = source.match(YEAR_MARK)
  const text = source.replace(/\{\d{4}\}/g, " ")
  return {
    year: match?.[1] ?? "",
    text: (preserveLineBreaks ? text : text.replace(/\s+/g, " ")).trim(),
  }
}

export function centerIndex(rows: { top: number; bottom: number }[], viewportMid: number) {
  let best = 0
  let bestDist = Number.POSITIVE_INFINITY
  for (const [index, { top, bottom }] of rows.entries()) {
    // Measure to the row's edge so taller rows stay focused as they pass the center.
    const distance = Math.max(top - viewportMid, viewportMid - bottom, 0)
    if (distance < bestDist) {
      bestDist = distance
      best = index
    }
    if (distance === 0) break
  }
  return best
}
