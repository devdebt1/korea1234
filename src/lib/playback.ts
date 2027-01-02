export type PlaybackIdentity = { contentId: number; contentType: "movie" | "tv"; season?: number; episode?: number };
export function readPlaybackEvent(raw: unknown, identity: PlaybackIdentity) {
  if (!raw || typeof raw !== "object") return null;
  const envelope = raw as { type?: string; data?: Record<string, unknown> };
  const d = envelope.data;
  if (envelope.type !== "PLAYER_EVENT" || !d || !["play", "pause", "seeked", "ended", "timeupdate"].includes(String(d.event))) return null;
  if (Number(d.mtmdbId ?? d.tmdbId) !== identity.contentId || d.mediaType !== identity.contentType) return null;
  if (identity.contentType === "tv" && (Number(d.season) !== identity.season || Number(d.episode) !== identity.episode)) return null;
  if (typeof d.currentTime !== "number" || typeof d.duration !== "number" || !Number.isFinite(d.currentTime) || !Number.isFinite(d.duration) || d.duration <= 0 || d.currentTime < 0 || d.currentTime > d.duration + 2) return null;
  return { seconds: Math.floor(Math.min(d.currentTime, d.duration)), duration: Math.floor(d.duration), event: String(d.event) };
}
export function resumeUrl(url: string, seconds: number) {
  const parsed = new URL(url);
  if (parsed.origin === "https://vidlink.pro" && Number.isFinite(seconds) && seconds > 0) parsed.searchParams.set("startAt", String(Math.floor(seconds)));
  return parsed.toString();
}
export function continueWatching<T extends { tmdb_id: number; media_type: string; progress_seconds: number; duration_seconds: number }>(items: T[]) {
  const seen = new Set<string>();
  return items.filter(i => { const key = `${i.media_type}:${i.tmdb_id}`; if (seen.has(key)) return false; seen.add(key); return i.progress_seconds > 0 && (i.duration_seconds <= 0 || i.progress_seconds / i.duration_seconds < .95); });
}
