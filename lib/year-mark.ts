const YEAR_MARK = /\{(\d{4})\}/

// A visual placeholder until dates are filled out in Are.na.
export const PLACEHOLDER_YEAR = "2000"
export const TIMELINE_YEARS = Array.from({ length: 2026 - 1998 + 1 }, (_, index) => 1998 + index)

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

export function sortByTimelineYear<T extends { year: string }>(projects: readonly T[]) {
  return [...projects].sort((a, b) => timelineYear(a.year) - timelineYear(b.year))
}

export function timelineYear(year: string) {
  return Number(year || PLACEHOLDER_YEAR)
}

export function timelineMarker(year: number) {
  const index = TIMELINE_YEARS.indexOf(year)
  // Keep the title on-screen even when a project is dated outside the visible range.
  if (index < 0) return year < TIMELINE_YEARS[0] ? 0 : 100
  return (index + 0.5) / TIMELINE_YEARS.length * 100
}
