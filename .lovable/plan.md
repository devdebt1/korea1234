
## 1. Streaming reliability

**Movies & episodes — VidLink.pro only**
- Rewrite `src/lib/videoSources.ts` so the provider list is just VidLink, with proper URL builders:
  - Movie: `https://vidlink.pro/movie/{tmdbId}`
  - Episode: `https://vidlink.pro/tv/{tmdbId}/{season}/{episode}`
  - Pass theming params (`primaryColor`, `iconColor`, `autoplay=false`) for brand match.
- Remove dead providers (VidFast, VidSrc.me/.to, 2embed) from the picker. Keep a single "Open in new tab" fallback link.
- Wire the 10s auto-fallback hook to surface a friendly "Stream unavailable" card with retry instead of cycling broken hosts.

**Live TV — dlhd.pk**
- Replace the current Le Mans-style hardcoded list in `src/pages/LiveTV.tsx` with a curated dlhd.pk channel catalog grouped by region (Korean, English/US, Dutch, Sports, News, Movies).
- Embed pattern: `https://dlhd.pk/stream/stream-{id}.php` inside a sandboxed iframe with referrer policy + "Open in new tab" fallback per channel.
- Channel definitions live in `src/data/dlhdChannels.ts` (id, name, logo, category, language) so they're easy to extend.

## 2. Profile redesign (`/profile`)

New `src/pages/Profile.tsx` built from focused sections, each a component under `src/components/profile/`:

- **Customization header** — avatar upload (existing `avatars` bucket), banner image, bio, display name, accent color picker stored on `profiles`.
- **Stats dashboard** — watch time, titles completed, episodes watched, top genres, current streak, favorite actor. Pulled from `user_statistics` + aggregated from `user_favorites`/continue-watching.
- **Level & XP** — animated XP bar, current level, next-level threshold, recent XP gains, daily quest progress.
- **Achievements grid** — locked/unlocked states with unlock dates and rarity tint; toast on new unlock via realtime.
- **Social** — followers/following counts, follow/unfollow, recent activity feed (reviews, reactions, completions), public profile share link.

All sections use the Kocowa editorial dark theme (magenta accent, Sora display, vertical posters where applicable).

## 3. Interactivity systems

**Continue Watching + Up Next**
- New `watch_progress` table: `user_id, tmdb_id, media_type, season, episode, progress_seconds, duration_seconds, updated_at`.
- VidLink `postMessage` listener in the player wrapper writes progress every 15s.
- "Continue Watching" row on `/home` and `/profile`; "Up Next" suggests next episode for TV.

**Reactions & comments**
- Extend existing `comments` with a `reactions` table (`comment_id, user_id, emoji`).
- New `TitleComments` component on movie/TV detail pages: emoji reactions, threaded replies, sort by top/new.

**Watch parties revamp**
- Polish `WatchParty.tsx`: presence avatars, typing indicator, emoji reactions overlay on the player, host playback sync via realtime broadcast (play/pause/seek events on a `watch_parties` channel), invite link with party code.

**Daily quests**
- `daily_quests` table (template) + `user_daily_quests` (per-user progress, resets at UTC midnight).
- Seed quests: "Watch 1 episode", "Leave a reaction", "Add 1 favorite", "Visit Live TV". Each grants XP via the existing leveling hook.
- Quests panel on profile + home sidebar widget.

## 4. Database changes (single migration)

- `watch_progress` table + RLS (owner-only) + grants.
- `comment_reactions` table + RLS + grants.
- `daily_quests` (admin-managed, public read) and `user_daily_quests` (owner-only) + grants.
- Add `accent_color`, `banner_url` columns to `profiles`.
- Enable realtime on `watch_party_messages`, `watch_party_participants`, `user_achievements`, `user_xp`.

## 5. Dependency vulnerabilities (visible in scan)

Bump `@supabase/supabase-js`, `react-router-dom`, and `recharts` to current versions to clear the high/medium advisories shown in the side panel.

## Out of scope

- No new third-party streaming providers beyond VidLink + dlhd.pk.
- No real-file movie downloads (still requires Real-Debrid — not part of this plan).

## Technical notes

- VidLink progress events: `window.addEventListener('message', e => e.origin === 'https://vidlink.pro' && e.data?.type === 'MEDIA_DATA' …)`.
- dlhd.pk iframes need `referrerPolicy="no-referrer"` and `allow="autoplay; encrypted-media; fullscreen"`; some channels may still block embedding — the per-channel "Open in new tab" link is the documented fallback.
- Daily quest reset handled by a `pg_cron` job hitting a new `reset-daily-quests` edge function at 00:00 UTC.
- XP awards funnel through the existing `useAchievementChecker` hook so leveling stays consistent.
