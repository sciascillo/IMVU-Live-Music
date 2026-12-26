# IMVU-Live-Music

**Languages:** [Italiano](README.md) · **English**

[![Open the console](https://img.shields.io/badge/Open_the_console-IMVU--Live--Music-ff315f?style=for-the-badge)](https://sciascillo.github.io/IMVU-Live-Music/?lang=en)

Free, open-source console for bringing music into IMVU rooms from your browser. The interface, status messages, and generated Lua script are available in **Italian and English**. Use the IT/EN selector or open the console with `?lang=it` / `?lang=en`.

This is the **first of three separate projects**:

1. **IMVU-Live-Music** — music in rooms.
2. Chat control — a separate project to be built next.
3. People control — a separate project, limited to your own rooms and transparent rules.

## Features

### 1. YouTube in a Live Room

- Build a YouTube queue in the browser.
- Fetch video titles automatically.
- Import a YouTube playlist with an optional YouTube Data API key.
- Share the setlist by link, JSON, or local storage.
- Generate a Lua script for IMVU's official Live Room scripting system.
- Supported commands:
  - `!play`
  - `!pause`
  - `!next`
  - `!stop`
  - `!queue`
  - `!volume 0-100`
  - `!request <YouTube link>`
- The host and moderator CIDs you authorize control playback.
- The queue can repeat and advance automatically using the configured durations.

Music is played by the YouTube player embedded in the room screen. This project **does not download, extract, or rebroadcast** YouTube audio.

### 2. Linked Spotify playlist

- Display Spotify playlists, albums, and tracks in the official embedded player.
- Use Spotify as a reference setlist.
- Search YouTube for the matching track to add to the room queue.

Spotify does not allow its platform to be used for broadcasting to multiple listeners and does not expose raw audio to the browser. IMVU-Live-Music therefore **does not capture or rebroadcast Spotify audio** and does not bypass DRM or terms of use.

### 3. Direct radio for IMVU

- Test a direct HTTPS audio URL and copy it into IMVU **Radio Streaming**.
- Load local audio files and build a browser playlist.
- Broadcast local files and microphone through the included relay in `server/`.
- The relay converts browser audio into a continuous MP3 stream:
  - `https://your-relay.example/radio.mp3`
- Hosts and moderators can paste that link into IMVU.

GitHub Pages hosts the static console for free, but cannot run the relay. Run the relay on your own computer, a VPS, or another host you control and expose it over HTTPS.

## Quick start: YouTube in a Live Room

1. Open the [console](https://sciascillo.github.io/IMVU-Live-Music/?lang=en).
2. Add YouTube videos to the queue and check their durations.
3. In the IMVU section, configure the screen, position, and moderator CIDs.
4. Copy or download the generated Lua script.
5. In IMVU Web, open the Live Room in decoration mode.
6. Click `</>`, create a new room script, and paste the code.
7. Save, start the script, and type `!play` in room chat.

Live Room scripting is an IMVU alpha feature and requires eligible/VIP access. If you do not see the `</>` button, your account or room may not be enabled yet.

## Quick start: Radio Streaming

1. Prepare a direct HTTPS audio URL, such as the relay's `/radio.mp3`.
2. Join the IMVU room as host or moderator.
3. Open **Media** and enable **Radio Streaming**.
4. Paste the URL and click **Load**.
5. Click **Play** if the stream appears Off Air.

In IMVU Classic, use the **Radio** button instead. An MP3 stream is recommended for Classic.

## Running the relay

Requirements:

- Node.js 20 or newer
- FFmpeg installed and available in `PATH`

```bash
cd server
npm install
BROADCAST_TOKEN="choose-a-long-secret-token" npm start
```

The relay listens on port `8080`:

- `GET /health` — relay status
- `GET /radio.mp3` — MP3 stream for IMVU
- `WS /broadcast` — browser DJ connection

For IMVU, it must be reachable through a public HTTPS address, for example through a reverse proxy or tunnel. Do not publish the token or commit it to the repository.

With Docker:

```bash
cd server
docker build -t imvu-live-music-relay .
docker run --rm -p 8080:8080 \
  -e BROADCAST_TOKEN="choose-a-long-secret-token" \
  imvu-live-music-relay
```

## Local development

The console requires no build step:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/?lang=en` or `http://localhost:8000/?lang=it`.

Run the core tests:

```bash
node --test tests/*.test.mjs
node --check app.js
node --check i18n.js
node --check lib.js
node --check server/relay.mjs
```

## Project structure

```text
.
├── index.html          # Web console
├── styles.css          # Interface
├── app.js              # Browser logic
├── i18n.js             # Italian/English interface translations
├── lib.js              # Parsers and Lua generator
├── README.md           # Italian documentation
├── README.en.md        # English documentation
├── server/
│   ├── relay.mjs       # WebSocket -> MP3 relay
│   ├── package.json
│   └── Dockerfile
├── tests/
│   └── lib.test.mjs
└── docs/
    ├── GUIDA-IMVU.md
    └── GUIDE-IMVU.en.md
```

## Limitations and responsibility

- IMVU-Live-Music is an independent project and is not affiliated with IMVU, YouTube, or Spotify.
- Some YouTube videos do not allow embedding or may be blocked by licensing, region, or device restrictions.
- Track durations must be accurate for the script to advance automatically.
- Broadcast through radio only music you own, royalty-free music, or music covered by a valid public broadcast license.
- Do not use this project for spam, harassment, surveillance, or bypassing platform rules.

## License

MIT. See [LICENSE](LICENSE).
