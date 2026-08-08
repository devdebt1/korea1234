# Streaming Service Credits Tab

Add a tab on every movie and series detail page showing which streaming services the title comes from, purely as attribution — no outbound links, no playback changes.

## What the user sees

- On a series page: a new "Where to Watch" tab next to Cast / Seasons / Reviews.
- On a movie page: the same section, added as a tab group alongside the existing Cast and Reviews blocks.
- Inside the tab: service logos with names (Netflix, Kocowa, Viki, Disney+, etc.), grouped by how the service offers the title (Subscription, Rent, Buy, Free with ads).
- A region selector so the user can check credits for their own country (defaults to US, with a handful of common regions).
- Small attribution line: "Availability data provided by JustWatch via TMDB."
- Empty state when TMDB has no provider data for that title: "No service credits available for this title."

## Data source

TMDB's watch-providers data, fetched through the existing TMDB proxy function. No new backend tables, no new secrets, no scraping.

## Technical notes

- `src/lib/tmdb.ts`: add a `WatchProvider` / `WatchProvidersResponse` type and a `fetchWatchProviders(mediaType, id)` helper that calls `tmdbFetch('/movie/{id}/watch/providers')` or `/tv/{id}/watch/providers`. The response is keyed by country code, so the helper returns the full map and the component picks the region.
- New component `src/components/WatchProvidersPanel.tsx`: takes `contentId` and `contentType`, uses `useQuery` (key `["watch-providers", type, id]`), renders logo grid via existing `getImageUrl(logo_path, "w200")`, region `Select` from shadcn, and the grouped sections (`flatrate`, `free`, `ads`, `rent`, `buy`).
- `src/pages/TVDetail.tsx`: add a `TabsTrigger`/`TabsContent` pair with value `providers`, matching the existing trigger styling.
- `src/pages/MovieDetail.tsx`: this page has no Tabs yet — wrap the Cast, Reviews and new Services sections in a `Tabs` block using the same styling as TVDetail so both pages look consistent.
- Styling stays on existing tokens (`bg-card/50`, `border-border/30`, primary accent for active tab). No hardcoded colors.
- Logos render inside rounded containers on a neutral surface so light-on-light brand marks stay legible.
