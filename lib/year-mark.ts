const YEAR_MARK = /\{(\d{4})\}/

/** Pull a `{1992}` year out of an Are.na description and return the remaining text. */
export function markedYear(source: string): { year: string; text: string } {
  const match = source.match(YEAR_MARK)
  return {
    year: match?.[1] ?? "",
    text: source.replace(/\{(\d{4})\}/g, " ").replace(/\s+/g, " ").trim(),
  }
}

export function centerIndex(mids: number[], viewportMid: number) {
  let best = 0
  let bestDist = Number.POSITIVE_INFINITY
  mids.forEach((mid, index) => {
    const distance = Math.abs(mid - viewportMid)
    if (distance < bestDist) {
      bestDist = distance
      best = index
    }
  })
  return best
}
