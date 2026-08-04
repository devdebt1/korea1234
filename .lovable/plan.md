# Only show titles that actually play

Goal: a title (movie, show, or single episode) should only appear in the catalog if a playback source responds for it. If someone reaches an unplayable title directly (link, search, bookmark), show a clear "not available — source failed" state instead of a dead player.

## How it works

A small availability service checks each title against the configured playback providers and caches the result. The UI reads that cache.

```text
TMDB list  ->  availability cache  ->  filtered rows/grids
                     ^
                     |
            availability checker (edge function)
            probes provider URL per title/episode
            caches ok / failed + timestamp
```

- Cache lives in a new `content_availability` table keyed by `content_type` + `tmdb_id` + optional `season`/`episode`, storing status (`available`, `unavailable`, `unknown`), which provider answered, and when it was last checked.
- Results expire after ~24h so titles that come back online reappear automatically.
- Checks are batched: a list page asks for availability of the ~20 IDs it just fetched, in one call.

## Behaviour

1. **Home rows, hubs, Western, K-Drama, search results, downloads**: titles with a cached `unavailable` status are dropped. `unknown` titles stay visible (optimistic) and get checked in the background; once marked unavailable they disappear on the next load. This avoids empty pages on first visit while the cache warms.
2. **Movie / TV detail page**: if the title is `unavailable`, the player area is replaced by a message — "This title isn't available right now: the playback source failed for it" — plus the existing "Official Watch Options" link and a Retry button that forces a fresh check.
3. **Episode list on a show**: episodes that fail their check are marked with a muted "unavailable" tag and are not clickable.
4. **Runtime failures still count**: when the player itself fails all sources (existing 10s fallback + `useServerHealth`), the client reports it, which flips that title/episode to `unavailable` so other users stop seeing it.

## Honest limitations

Providers block cross-origin inspection of their embeds, so a check can only confirm the provider returns a real page for that ID — not that the video plays end to end. Combined with the runtime failure reports (point 4), the false-positive rate drops quickly as people use the site, but day-one filtering will not be perfect.

## Technical work

- Migration: `content_availability` table with GRANTs (`select` for anon/authenticated, writes only via service role / edge function) and an index on the lookup key.
- New edge function `check-availability`: accepts a batch of `{content_type, tmdb_id, season?, episode?}`, probes each provider template in `EMBED_SERVERS` order (short timeout, status + response-shape check), upserts results, returns the map. Validates input with Zod; rate-limited by batch size.
- New edge function endpoint (same function, `report_failure` action) for client-reported playback failures, requiring an authenticated user.
- New hook `src/hooks/useAvailability.ts`: batch lookup with React Query caching, plus `filterAvailable(items)` helper.
- Wire the filter into `MovieCarousel` consumers (`Index`, `KDrama`, `Western`, `Hubs`, `Trending`, `Search`, `Movies`, `GenreDetail`) via a shared helper so behaviour is identical everywhere.
- `MovieDetail.tsx` / `TVDetail.tsx`: unavailable state + retry; episode-level tagging in the TV episode picker.
- `VideoPlayerRevamped.tsx`: on exhausting all sources, call the report endpoint once.
