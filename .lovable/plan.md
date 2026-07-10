# What's New Update Popup

A dialog that appears once when there's a new update to show, dismissible per-user via localStorage. Sources from the existing `pending_changelogs` table so it stays in sync with the Changelog page.

## How it decides what to show

The popup fetches the most recent site-visible changelog entry. Two ways it triggers:

1. **Auto (new version)** — If the newest `site_visible` entry has an id the user hasn't seen, show it.
2. **Admin announce** — If an entry is flagged as an announcement, it takes priority and shows even if the user already dismissed a newer one, until they dismiss the announcement itself.

Both share the same popup UI. Dismissal is stored in localStorage under `hallyu.whatsnew.seen` (an array of changelog ids), so it works for signed-in and signed-out users.

## What changes

### Database
- Add `is_announcement boolean default false` to `pending_changelogs`. Admins toggle this on the entries they want to force-broadcast.

### New component
- `src/components/WhatsNewDialog.tsx` — Fetches the latest visible entry + any announcement entry, picks which to show (announcement wins), renders a branded dialog with the entry's type icon, version badge, and bullet list of changes. "Got it" button dismisses and stores the id.

### App wiring
- Mount `<WhatsNewDialog />` in `src/App.tsx` next to `<InstallAppBanner />` so it's global across all routes.
- Delay first render ~1.5s after mount so it doesn't fight with the splash / install banner.

### Admin controls
- In `ChangelogPoster.tsx`, add a third button per pending entry: "Announce" (megaphone icon). Toggles `is_announcement`. When on, the button shows "Announcing" in the accent color.
- Also clear announcements: same button toggles off.

## UX details

- Popup uses the existing `Dialog` component, matches Hallyu+ dark editorial theme (magenta primary, Sora headings).
- Shows: type icon + label, version badge, date, bullet list of changes, "View full changelog" link to `/changelog`, and a primary "Got it" dismiss button.
- Never shows in an iframe (preview safety), never shows more than once per entry, never shows if the entry is older than 30 days.

## Files touched

- `supabase/migrations/…` — add `is_announcement` column
- `src/components/WhatsNewDialog.tsx` — new
- `src/App.tsx` — mount the dialog
- `src/components/admin/ChangelogPoster.tsx` — add Announce toggle button
