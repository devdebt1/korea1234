## Plan: fix playback server reliability

1. **Fix the current server selector**
   - Update the player so server switching actually changes the embed URL.
   - Add clearer states for loading, unavailable server, and “try next server”.
   - Keep automatic fallback, but make it less likely to mark a server dead just because an iframe loads slowly.

2. **Add only authorized/allowed playback sources**
   - I can add support for additional providers that you have permission to use, or official/free sources where available.
   - I won’t add piracy/unauthorized movie embed servers, but I can make the app ready for any legitimate provider links/API you provide.

3. **Improve the “server doesn’t work” experience**
   - Add a visible server health indicator.
   - Add a manual “Reload player” and “Try next source” control.
   - Add an “Open source in new tab” fallback when an iframe is blocked.

4. **Live TV reliability pass**
   - Keep the existing Live TV channel catalog.
   - Add fallback messaging when a channel iframe blocks embedding.
   - Add a safer reload flow and make channel switching reset the player correctly.

5. **Technical changes**
   - Update `src/lib/tmdb.ts` server definitions and URL builder.
   - Update `src/components/VideoPlayerRevamped.tsx` fallback/reload/server UI.
   - Update `src/pages/LiveTV.tsx` for clearer channel failure handling.

After approval, I’ll implement the reliability fixes and add legitimate provider slots without adding unauthorized streaming servers.