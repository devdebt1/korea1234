# Architecture rules
- Keep homepage release-window and countdown calculations in a pure, tested module; apply both discovery bounds and response filtering so stale or unexpected API results cannot reintroduce old recommendations.
- Homepage release dates come from the existing TMDB proxy; date-only metadata must not imply an exact premiere time or playback availability.