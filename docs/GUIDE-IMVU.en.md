# IMVU-Live-Music Guide

**Languages:** [Italiano](GUIDA-IMVU.md) · **English**

## Choose a mode

| Mode | When to use it | Server required? |
| --- | --- | --- |
| YouTube in a Live Room | You want a queue, requests, and chat commands | No |
| Linked Spotify playlist | You want Spotify as a reference setlist | No |
| Radio Streaming | You have an HTTPS stream or want to DJ with your own files | Only for your own relay |

## Language

Use the **IT / EN** selector at the top of the console. You can also open it directly in Italian with `?lang=it` or English with `?lang=en`. The generated Lua script uses the selected language for its chat announcements.

## YouTube in a Live Room

1. Build the queue in the console.
2. Check each video's title and duration.
3. Configure the screen PID, label, and position.
4. Enter the CIDs of moderators who may use playback controls.
5. Copy the Lua script.
6. In IMVU Web, open the Live Room in decoration mode and click `</>`.
7. Create a new room script, paste the code, save, and start it.
8. Type `!play` in chat.

### Commands

| Command | Who can use it | Effect |
| --- | --- | --- |
| `!music` | Everyone | Show help |
| `!queue` | Everyone | Show the queue |
| `!request <YouTube link>` | Everyone, if enabled | Add a request |
| `!play` | Host and authorized CIDs | Start or resume |
| `!pause` | Host and authorized CIDs | Pause |
| `!next` | Host and authorized CIDs | Next track |
| `!stop` | Host and authorized CIDs | Stop the music |
| `!volume 0-100` | Host and authorized CIDs | Change volume |

### If the screen does not appear

- Make sure the room is a Live Room.
- Make sure your account has scripting access: look for `</>` in decoration mode.
- Check the PID, node, and coordinates.
- If the screen is already in the room, set PID to `0` and use its label in the console.
- Some videos cannot be embedded: try another video.

## Spotify as a setlist

1. Paste a playlist, album, or track link in the Spotify section.
2. Browse the official player in the console.
3. Enter the artist and title in the matching field.
4. Search for the track on YouTube.
5. Copy the chosen video link and add it to the queue.

Spotify audio is not sent to IMVU: it stays in the browser's Spotify player.

## Radio Streaming

1. Prepare a direct HTTPS audio link.
2. Test it in the console.
3. In IMVU, open **Media → Radio Streaming**.
4. Paste the link and click **Load**.
5. Click **Play** if needed.

Only hosts and moderators can start, stop, or change the station.

## Personal relay

The relay receives local files and microphone audio from the browser, converts them with FFmpeg, and produces `/radio.mp3`.

It does not capture system audio and does not rebroadcast YouTube or Spotify. Use it only with content for which you hold the necessary rights.
