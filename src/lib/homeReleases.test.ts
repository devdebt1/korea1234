import { describe, expect, test } from "bun:test";
import type { Movie } from "./tmdb";
import { daysUntilRelease, releaseBounds, selectHomeReleases } from "./homeReleases";

const now = new Date("2026-10-29T13:18:00Z");
const title = (id: number, date: string, tv = true): Movie => ({
  id, title: `Title ${id}`, overview: "", poster_path: null, backdrop_path: null,
  release_date: date, first_air_date: tv ? date : undefined, media_type: tv ? "tv" : "movie",
  vote_average: 0, vote_count: 0, genre_ids: [], popularity: 0, adult: false, original_language: "ko",
});

describe("homepage release rules", () => {
  test("2017 series are never recent recommendations", () => {
    expect(selectHomeReleases([title(1, "2017-10-29"), title(2, "2026-10-01")], "recent", now).map(t => t.id)).toEqual([2]);
  });
  test("recent movies and series are limited to the past year, excluding future and undated releases", () => {
    expect(releaseBounds("recent", now)).toEqual({ from: "2025-10-29", to: "2026-10-29" });
    expect(selectHomeReleases([title(1, "2025-10-28", false), title(2, "2025-10-29", false), title(3, "2026-10-30"), title(4, "")], "recent", now).map(t => t.id)).toEqual([2]);
  });
  test("upcoming only includes future dated releases within 180 days", () => {
    expect(selectHomeReleases([title(1, "2026-10-29"), title(2, "2026-10-30"), title(3, "2027-12-01"), title(4, "")], "upcoming", now).map(t => t.id)).toEqual([2]);
  });
  test("release countdown counts calendar days and reaches premiere day without claiming availability", () => {
    expect(daysUntilRelease("2026-10-30", now)).toBe(1);
    expect(daysUntilRelease("2026-10-29", now)).toBe(0);
    expect(daysUntilRelease("", now)).toBeNull();
  });
});