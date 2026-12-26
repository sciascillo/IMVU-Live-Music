import assert from "node:assert/strict";
import test from "node:test";
import {
  decodeShareState,
  encodeShareState,
  formatDuration,
  generateLuaScript,
  parseDuration,
  parseSpotifyUrl,
  parseYouTubeUrl,
} from "../lib.js";

test("riconosce i link YouTube", () => {
  assert.equal(parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ").videoId, "dQw4w9WgXcQ");
  assert.equal(parseYouTubeUrl("https://youtu.be/dQw4w9WgXcQ?t=4").videoId, "dQw4w9WgXcQ");
  assert.equal(
    parseYouTubeUrl("https://www.youtube.com/playlist?list=PL123456789").playlistId,
    "PL123456789",
  );
  assert.equal(parseYouTubeUrl("https://example.com/watch?v=dQw4w9WgXcQ"), null);
});

test("riconosce i link Spotify", () => {
  const parsed = parseSpotifyUrl("https://open.spotify.com/intl-it/playlist/37i9dQZF1DXcBWIGoYBM5M?si=abc");
  assert.equal(parsed.type, "playlist");
  assert.equal(parsed.id, "37i9dQZF1DXcBWIGoYBM5M");
  assert.match(parsed.embedUrl, /open\.spotify\.com\/embed\/playlist/);
});

test("gestisce le durate", () => {
  assert.equal(parseDuration("3:30"), 210);
  assert.equal(parseDuration("1:02:03"), 3723);
  assert.equal(formatDuration(210), "3:30");
  assert.equal(formatDuration(0), "--:--");
});

test("genera uno script Lua con coda e comandi", () => {
  const script = generateLuaScript(
    {
      screenPid: 123,
      authorizedCids: [111, 222],
      requestsEnabled: true,
      loop: true,
    },
    [
      {
        title: 'Brano "prova"',
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        duration: 213,
      },
    ],
  );
  assert.match(script, /screenPid = 123/);
  assert.match(script, /authorizedCids = \{ 111, 222 \}/);
  assert.match(script, /Brano \\"prova\\"/);
  assert.match(script, /imvu\.control_media\("play_media"/);
  assert.match(script, /!request/);
  assert.match(script, /return script/);
});

test("condivide lo stato tramite URL", () => {
  const state = { queue: [{ title: "Città vuota", url: "https://youtu.be/dQw4w9WgXcQ" }] };
  assert.deepEqual(decodeShareState(encodeShareState(state)), state);
});
