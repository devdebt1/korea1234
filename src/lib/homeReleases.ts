import type { Movie } from "./tmdb";

export type ReleaseWindow = "recent" | "upcoming";

export function releaseBounds(window: ReleaseWindow, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const start = new Date(`${today}T00:00:00Z`);
  const end = new Date(start);
  if (window === "recent") {
    start.setUTCFullYear(start.getUTCFullYear() - 1);
  } else {
    start.setUTCDate(start.getUTCDate() + 1);
    end.setUTCDate(end.getUTCDate() + 180);
  }
  return { from: start.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) };
}

export function releaseDate(title: Movie) {
  return title.media_type === "tv" ? title.first_air_date || title.release_date : title.release_date;
}

export function selectHomeReleases(titles: Movie[], window: ReleaseWindow, now = new Date()) {
  const { from, to } = releaseBounds(window, now);
  const seen = new Set<number>();
  return titles.filter((title) => {
    const date = releaseDate(title);
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || date < from || date > to || seen.has(title.id)) return false;
    seen.add(title.id);
    return true;
  });
}

export function daysUntilRelease(date: string, now = new Date()) {
  const target = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(target)) return null;
  const today = Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`);
  return Math.max(0, Math.round((target - today) / 86_400_000));
}