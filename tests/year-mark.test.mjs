import assert from "node:assert/strict";
import test from "node:test";
import { sortByTimelineYear, TIMELINE_YEARS, timelineMarker, timelineYear } from "../lib/year-mark.ts";

test("the timeline covers every year from 1998 through 2026 including the century boundary", () => {
  assert.equal(TIMELINE_YEARS.length, 29);
  assert.deepEqual(TIMELINE_YEARS.slice(0, 3).map((year) => String(year).slice(-2)), ["98", "99", "00"]);
  assert.equal(TIMELINE_YEARS.at(-1), 2026);
  assert.ok(TIMELINE_YEARS.slice(1).every((year, index) => year === TIMELINE_YEARS[index] + 1));
});

test("project covers follow chronological order and keep Are.na order within a year", () => {
  const timeline = sortByTimelineYear([
    { year: "2026" },
    { year: "", name: "First undated cover" },
    { year: "1998" },
    { year: "", name: "Second undated cover" },
  ]);
  assert.deepEqual(timeline.map(({ year }) => timelineYear(year)), [1998, 2000, 2000, 2026]);
  assert.equal(timeline[1].name, "First undated cover");
});

test("project labels anchor to the year center or to the nearest timeline edge", () => {
  assert.equal(timelineMarker(1998), 0.5 / 29 * 100);
  assert.equal(timelineMarker(2000), 2.5 / 29 * 100);
  assert.equal(timelineMarker(2026), 28.5 / 29 * 100);
  assert.equal(timelineMarker(1997), 0);
  assert.equal(timelineMarker(2027), 100);
});
