## Goal

Replace the current Le Mans Discontinued page and bring the full app back online as a K-Drama streaming hub inspired by **kisskh.do** (dark, content-dense, landscape cards, server switchers in the player) crossed with **Kocowa+** (clean modern editorial feel, soft accent color, premium-looking rows). Add a separate **Western** section for movies/TV that aren't featured on the front page, and a **Live TV** tab with mixed international channels.

## Routing changes (`src/App.tsx`)

Wire the existing pages back in and drop the catch-all to `Discontinued`:

```
/              -> Index (K-Drama home)
/kdrama        -> KDrama
/western       -> NEW: Western movies & TV (general TMDB)
/live-tv       -> NEW: Mixed live TV channels
/genres        -> Genres
/genre/:id     -> GenreDetail
/movies        -> Movies
/trending      -> Trending
/coming-soon   -> ComingSoon
/search        -> Search
/movie/:id     -> MovieDetail
/tv/:id        -> TVDetail
/profile, /auth, /admin, legal pages, etc. (re-enable existing routes)
*              -> NotFound
```

`Discontinued.tsx` is deleted. `AuthGuard` / `BanCheckWrapper` are re-enabled the way they were before the Le Mans takeover.

## Front page (`/` — K-Drama focused)

Rebuilt `Index.tsx` shows **only K-content** on the home page (Western lives in its own tab):

- Hero banner: trending K-dramas (large landscape, autoplay backdrop)
- Continue Watching (existing logic)
- Trending K-Dramas (kisskh "Hot" feel)
- Latest K-Drama Episodes (first_air_date.desc)
- Kocowa-style "Originals & Exclusives" rail (top-rated KR with year >= 2023)
- Romance K-Drama
- Thriller & Mystery K-Drama
- Comedy K-Drama
- Korean Movies
- Variety & Reality (TMDB genre 10764 + KR)
- Top Rated K-Drama (all time)

No Western/Hollywood rows on `/`. Anime stays on its existing genre page, not on home.

## Western tab (`/western`, new page)

General TMDB content that does NOT appear on the K-Drama home:

- Hero: trending all (non-KR filter)
- Trending Movies
- Trending TV
- Popular Movies
- Top Rated Movies
- Now Playing
- Upcoming
- Action / Comedy / Horror / Sci-Fi / Drama rows
- Link out to `/genres` for the full grid

Implementation: reuse existing `discoverMovies` / `discoverTV` with `withoutGenres` or `with_original_language=!ko` filter where applicable. Add a small `fetchWestern*` helper in `src/lib/tmdb.ts`.

Navbar gets two top-level tabs: **K-Drama** (default, `/`) and **Western** (`/western`), plus **Live TV** and the existing **Genres / Search / Profile**.

## Live TV tab (`/live-tv`, new page)

Mixed international lineup, kisskh-style player shell with a server/channel switcher and reload button. Channels (all iframe embeds with "Open in new tab" fallback):

Korean
- KBS World (YouTube live)
- Arirang TV (YouTube live)
- MBC / SBS (dlhd.pk mirror)
- tvN Asia (dlhd.pk mirror)

English
- BBC One, Sky News (dlhd.pk mirrors)
- CNN International (YouTube live)

Dutch
- NPO 1, RTL 4, Ziggo Sport (dlhd.pk mirrors)

State: `channelIdx`, `reloadKey`. Iframe uses `allow="autoplay; fullscreen; encrypted-media; picture-in-picture"`, `referrerPolicy="no-referrer"`, `sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"`. Each entry has a `note` field. No race countdown — this is a permanent channel grid.

## TMDB API key — secured

Store the pasted key as the `TMDB_API_KEY` secret used by the existing `supabase/functions/tmdb-proxy/index.ts`. The frontend keeps calling `tmdb-proxy` via `supabase.functions.invoke`, so the key never ships to the browser. After the secret is set, redeploy the proxy. (Will be requested via `add_secret` in build mode — please paste the key into the secure prompt rather than chat so it isn't logged.)

## Visual direction (kisskh.do × Kocowa+)

- Background: charcoal `#1c1c1c` (existing core rule) — kept
- Primary accent: amber/gold `hsl(35 90% 55%)` (existing) — kept; Kocowa-style soft hover glow on cards
- Cards: 16:9 landscape, rounded-md, subtle border, hover lifts + shows title/episode count overlay (kisskh)
- Row headers: small uppercase eyebrow + bold title (Kocowa editorial)
- Player page: dark chrome, server switcher chips under the iframe (kisskh)
- Typography: keep existing fonts; no font swap needed

## Files to touch

- `src/App.tsx` — restore full route table, remove Discontinued catch-all
- `src/pages/Index.tsx` — rewrite as K-Drama-only home
- `src/pages/Western.tsx` — new
- `src/pages/LiveTV.tsx` — new (port channel-switcher pattern from current `Discontinued.tsx`, drop the countdown)
- `src/components/Navbar.tsx` — add K-Drama / Western / Live TV tabs
- `src/lib/tmdb.ts` — add `fetchWesternMovies`, `fetchWesternTV` helpers (`with_original_language=!ko`)
- Delete `src/pages/Discontinued.tsx`
- Set `TMDB_API_KEY` secret via `add_secret`

## Out of scope (call out)

- No anime/Bollywood/CDrama rows (you picked Western only). Easy to add later.
- Live TV iframes depend on third-party embed availability; broken streams will show the "Open in new tab" fallback.
- No DB schema changes.
