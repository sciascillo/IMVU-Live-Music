const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const SPOTIFY_TYPES = new Set(["track", "album", "playlist", "artist", "episode", "show"]);

export function parseYouTubeUrl(input) {
  const raw = String(input || "").trim();
  if (!raw) return null;
  if (YOUTUBE_ID_RE.test(raw)) {
    return {
      videoId: raw,
      playlistId: "",
      url: `https://www.youtube.com/watch?v=${raw}`,
    };
  }

  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
  let videoId = "";
  let playlistId = url.searchParams.get("list") || "";

  if (host === "youtu.be") {
    videoId = url.pathname.split("/").filter(Boolean)[0] || "";
  } else if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "watch") videoId = url.searchParams.get("v") || "";
    if (["shorts", "live", "embed", "v"].includes(parts[0])) videoId = parts[1] || "";
    if (parts[0] === "playlist") playlistId = url.searchParams.get("list") || playlistId;
  } else {
    return null;
  }

  if (videoId && !YOUTUBE_ID_RE.test(videoId)) videoId = "";
  if (!videoId && !playlistId) return null;

  return {
    videoId,
    playlistId,
    url: videoId
      ? `https://www.youtube.com/watch?v=${videoId}`
      : `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`,
  };
}

export function parseSpotifyUrl(input) {
  const raw = String(input || "").trim();
  if (!raw) return null;

  const uriMatch = raw.match(/^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]{22})$/);
  if (uriMatch) {
    const [, type, id] = uriMatch;
    return {
      type,
      id,
      url: `https://open.spotify.com/${type}/${id}`,
      embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator`,
    };
  }

  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.hostname !== "open.spotify.com") return null;
  const parts = url.pathname.split("/").filter(Boolean);
  const offset = parts[0]?.startsWith("intl-") ? 1 : 0;
  const type = parts[offset];
  const id = parts[offset + 1] || "";
  if (!SPOTIFY_TYPES.has(type) || !/^[A-Za-z0-9]{22}$/.test(id)) return null;
  return {
    type,
    id,
    url: `https://open.spotify.com/${type}/${id}`,
    embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator`,
  };
}

export function parseDuration(input) {
  if (typeof input === "number" && Number.isFinite(input)) return Math.max(0, Math.round(input));
  const raw = String(input || "").trim();
  if (!raw) return 0;
  if (/^\d+$/.test(raw)) return Number(raw);
  const parts = raw.split(":").map((part) => Number(part));
  if (parts.some((part) => !Number.isFinite(part) || part < 0)) return 0;
  if (parts.length === 2) return Math.round(parts[0] * 60 + parts[1]);
  if (parts.length === 3) return Math.round(parts[0] * 3600 + parts[1] * 60 + parts[2]);
  return 0;
}

export function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (!seconds) return "--:--";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  if (hours) return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function escapeLuaString(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n");
}

function luaString(value) {
  return `"${escapeLuaString(value)}"`;
}

function cleanNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function normalizeQueue(queue) {
  if (!Array.isArray(queue)) return [];
  return queue
    .map((item) => {
      const parsed = parseYouTubeUrl(item?.url || item?.videoId || "");
      if (!parsed?.videoId) return null;
      return {
        id: String(item.id || parsed.videoId),
        videoId: parsed.videoId,
        url: parsed.url,
        title: String(item.title || "Video YouTube").slice(0, 180),
        duration: parseDuration(item.duration),
        source: String(item.source || "youtube"),
      };
    })
    .filter(Boolean);
}

export function generateLuaScript(config = {}, queue = []) {
  const items = normalizeQueue(queue);
  const authorized = Array.isArray(config.authorizedCids)
    ? config.authorizedCids.map((cid) => Number(cid)).filter((cid) => Number.isInteger(cid) && cid > 0)
    : [];
  const screenPid = Math.max(0, Math.round(cleanNumber(config.screenPid, 52977230)));
  const volume = Math.min(100, Math.max(0, Math.round(cleanNumber(config.volume, 80))));
  const requestDuration = Math.max(30, Math.round(cleanNumber(config.requestDuration, 240)));
  const queueLua = items
    .map(
      (item) =>
        `  { title = ${luaString(item.title)}, url = ${luaString(item.url)}, duration = ${item.duration || 0} },`,
    )
    .join("\n");
  const authorizedLua = authorized.length ? authorized.join(", ") : "";

  return `-- IMVU-Live-Music
-- Script generato dalla console web. Incollalo nell'editor scripting della Live Room.
-- Comandi: !music, !play, !pause, !next, !stop, !queue, !volume 0-100, !request <link YouTube>

local script = {}

local CONFIG = {
  screenPid = ${screenPid},
  screenLabel = ${luaString(config.screenLabel || "screen")},
  targetName = ${luaString(config.targetName || "material1")},
  node = ${luaString(config.node || "furniture.Floor.300")},
  x = ${cleanNumber(config.x, -0.11)},
  y = ${cleanNumber(config.y, 0)},
  z = ${cleanNumber(config.z, -5.36)},
  yaw = ${cleanNumber(config.yaw, 1.7)},
  volume = ${volume},
  loop = ${config.loop ? "true" : "false"},
  autoplay = ${config.autoplay ? "true" : "false"},
  requestsEnabled = ${config.requestsEnabled === false ? "false" : "true"},
  requestDuration = ${requestDuration},
  authorizedCids = { ${authorizedLua} },
}

local queue = {
${queueLua}
}

local currentIndex = 1
local playing = false
local paused = false
local now = 0
local startedAt = 0
local pausedElapsed = 0
local pendingPlayAt = nil
local screenPlaced = false

local function announce(message)
  imvu.message_audience(message)
end

local function reply(context, user, message)
  if context == "audience_whisper" or context == "scene_whisper" then
    imvu.whisper_audience_member(user.cid, message)
  else
    announce(message)
  end
end

local function isAuthorized(user)
  if user.cid == imvu.get_owner_cid() then
    return true
  end
  for _, cid in ipairs(CONFIG.authorizedCids) do
    if cid == user.cid then
      return true
    end
  end
  return false
end

local function currentItem()
  return queue[currentIndex]
end

local function mediaParams(item, timestamp)
  return {
    media_title = item.title,
    media_url = item.url,
    media_timestamp = timestamp or 0,
    media_volume = CONFIG.volume,
    label = CONFIG.screenLabel,
    target_name = CONFIG.targetName,
    provider = "youtube",
    format = "recording",
  }
end

local function playCurrent(timestamp, silent)
  local item = currentItem()
  if not item then
    announce("IMVU-Live-Music: la coda e vuota.")
    playing = false
    paused = false
    return
  end
  imvu.control_media("play_media", mediaParams(item, timestamp or 0))
  playing = true
  paused = false
  startedAt = now - (timestamp or 0)
  pausedElapsed = 0
  if not silent then
    announce("Ora suona: " .. item.title)
  end
end

local function nextTrack()
  if #queue == 0 then
    announce("IMVU-Live-Music: la coda e vuota.")
    return
  end
  currentIndex = currentIndex + 1
  if currentIndex > #queue then
    if CONFIG.loop then
      currentIndex = 1
    else
      currentIndex = #queue
      playing = false
      paused = false
      imvu.control_media("stop_media", mediaParams(queue[currentIndex], 0))
      announce("IMVU-Live-Music: fine della coda.")
      return
    end
  end
  playCurrent(0, false)
end

local function placeScreen()
  if screenPlaced or CONFIG.screenPid <= 0 then
    return
  end
  imvu.place_furniture({
    pid = CONFIG.screenPid,
    label = CONFIG.screenLabel,
    node = CONFIG.node,
    x = CONFIG.x,
    y = CONFIG.y,
    z = CONFIG.z,
    yaw = CONFIG.yaw,
  })
  screenPlaced = true
end

local function queueSummary()
  if #queue == 0 then
    return "Coda vuota."
  end
  local lines = {}
  local last = math.min(#queue, currentIndex + 4)
  for index = currentIndex, last do
    local marker = index == currentIndex and "> " or "- "
    table.insert(lines, marker .. index .. ". " .. queue[index].title)
  end
  return table.concat(lines, " | ")
end

local function extractYouTubeUrl(message)
  local url = string.match(message, "https?://[^%s]+")
  if not url then
    return nil
  end
  url = string.gsub(url, "[%)%],%.]+$", "")
  local lower = string.lower(url)
  if string.find(lower, "youtube%.com/watch", 1, false) or string.find(lower, "youtu%.be/", 1, false) then
    return url
  end
  return nil
end

function script.event_start()
  placeScreen()
  imvu.debug("IMVU-Live-Music avviato con " .. #queue .. " brani in coda.")
  if CONFIG.autoplay and #queue > 0 then
    pendingPlayAt = now + 3
  end
end

function script.event_begin_iteration(iteration, steady_clock)
  now = steady_clock or now
  if pendingPlayAt and now >= pendingPlayAt then
    pendingPlayAt = nil
    playCurrent(0, false)
    return
  end
  if playing and not paused then
    local item = currentItem()
    if item and item.duration and item.duration > 0 and now - startedAt >= item.duration + 2 then
      nextTrack()
    end
  end
end

function script.event_message_received(context, user, message)
  local lower = string.lower(message or "")

  if lower == "!music" or lower == "!help" then
    reply(context, user, "Comandi musica: !play, !pause, !next, !stop, !queue, !volume 0-100, !request <link YouTube>")
    return
  end

  if lower == "!queue" then
    reply(context, user, queueSummary())
    return
  end

  if string.sub(lower, 1, 9) == "!request " then
    if not CONFIG.requestsEnabled then
      reply(context, user, "Le richieste musicali sono chiuse.")
      return
    end
    local url = extractYouTubeUrl(message)
    if not url then
      reply(context, user, "Mandami un link YouTube valido: !request https://www.youtube.com/watch?v=...")
      return
    end
    table.insert(queue, {
      title = "Richiesta di " .. user.name,
      url = url,
      duration = CONFIG.requestDuration,
    })
    announce(user.name .. " ha aggiunto una richiesta alla coda (posizione " .. #queue .. ").")
    if not playing and not paused then
      currentIndex = #queue
      playCurrent(0, false)
    end
    return
  end

  local isControl = lower == "!play" or lower == "!pause" or lower == "!next" or lower == "!stop" or string.sub(lower, 1, 8) == "!volume "
  if not isControl then
    return
  end
  if not isAuthorized(user) then
    reply(context, user, "Solo host e moderatori autorizzati possono controllare la musica.")
    return
  end

  if lower == "!play" then
    if paused then
      playCurrent(pausedElapsed, false)
    else
      playCurrent(0, false)
    end
  elseif lower == "!pause" then
    local item = currentItem()
    if item and playing then
      pausedElapsed = math.max(0, now - startedAt)
      imvu.control_media("pause_media", mediaParams(item, pausedElapsed))
      paused = true
      announce("Musica in pausa.")
    end
  elseif lower == "!next" then
    nextTrack()
  elseif lower == "!stop" then
    local item = currentItem()
    if item then
      imvu.control_media("stop_media", mediaParams(item, 0))
    end
    playing = false
    paused = false
    announce("Musica fermata.")
  elseif string.sub(lower, 1, 8) == "!volume " then
    local value = tonumber(string.sub(lower, 9))
    if value then
      CONFIG.volume = math.max(0, math.min(100, math.floor(value)))
      local item = currentItem()
      if item then
        imvu.control_media("set_volume", mediaParams(item, math.max(0, now - startedAt)))
      end
      announce("Volume musica: " .. CONFIG.volume .. "%")
    end
  end
end

function script.event_stop()
  imvu.debug("IMVU-Live-Music fermato.")
end

return script
`;
}

export function encodeShareState(state) {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeShareState(value) {
  const normalized = String(value || "").replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}
