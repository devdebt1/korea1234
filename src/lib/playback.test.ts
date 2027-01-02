/// <reference types="node" />
import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readPlaybackEvent, resumeUrl, continueWatching } from "./playback";
const identity = { contentId: 123, contentType: "tv" as const, season: 2, episode: 3 };
const event = { type: "PLAYER_EVENT", data: { event: "pause", mtmdbId: 123, mediaType: "tv", season: 2, episode: 3, currentTime: 481.8, duration: 1800 } };
test("save the actual player timeline, not elapsed page time", () => assert.deepEqual(readPlaybackEvent(event, identity), { seconds: 481, duration: 1800, event: "pause" }));
test("never save another title or episode as current playback", () => { assert.equal(readPlaybackEvent(event, { ...identity, episode: 4 }), null); assert.equal(readPlaybackEvent(event, { ...identity, contentId: 99 }), null); });
test("reject invalid timestamps", () => { assert.equal(readPlaybackEvent({ ...event, data: { ...event.data, currentTime: Infinity } }, identity), null); assert.equal(readPlaybackEvent({ ...event, data: { ...event.data, duration: 0 } }, identity), null); });
test("restore saved seconds only on the supported player", () => { assert.equal(new URL(resumeUrl('https://vidlink.pro/tv/123/2/3', 481)).searchParams.get('startAt'), '481'); assert.equal(resumeUrl('https://example.org/movie/1', 481), 'https://example.org/movie/1'); });
test("continue watching shows only latest unfinished episode per title", () => { const base = { tmdb_id: 123, media_type: 'tv', duration_seconds: 100 }; assert.deepEqual(continueWatching([{ ...base, progress_seconds: 96 }, { ...base, progress_seconds: 25 }]), []); assert.equal(continueWatching([{ ...base, progress_seconds: 25 }, { ...base, progress_seconds: 15 }]).length, 1); });
