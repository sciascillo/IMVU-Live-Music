import {
  decodeShareState,
  encodeShareState,
  formatDuration,
  generateLuaScript,
  normalizeQueue,
  parseDuration,
  parseSpotifyUrl,
  parseYouTubeUrl,
} from "./lib.js";

const STORAGE_KEY = "imvu-live-music-v1";
const $ = (selector) => document.querySelector(selector);

const els = {
  addVideoForm: $("#add-video-form"),
  videoUrl: $("#video-url"),
  videoTitle: $("#video-title"),
  videoDuration: $("#video-duration"),
  playlistForm: $("#playlist-form"),
  playlistUrl: $("#playlist-url"),
  youtubeApiKey: $("#youtube-api-key"),
  queueList: $("#queue-list"),
  emptyQueue: $("#empty-queue"),
  queueCount: $("#queue-count"),
  queueStatus: $("#queue-status"),
  nowPlayingTitle: $("#now-playing-title"),
  shareQueue: $("#share-queue"),
  exportQueue: $("#export-queue"),
  importQueue: $("#import-queue"),
  clearQueue: $("#clear-queue"),
  previewPrev: $("#preview-prev"),
  previewPlay: $("#preview-play"),
  previewPause: $("#preview-pause"),
  previewNext: $("#preview-next"),
  spotifyForm: $("#spotify-form"),
  spotifyUrl: $("#spotify-url"),
  spotifyTitle: $("#spotify-title"),
  spotifyEmbed: $("#spotify-embed"),
  spotifyStatus: $("#spotify-status"),
  spotifyMatchQuery: $("#spotify-match-query"),
  spotifySearchYoutube: $("#spotify-search-youtube"),
  spotifyUseTitle: $("#spotify-use-title"),
  roomUrl: $("#room-url"),
  screenPid: $("#screen-pid"),
  screenLabel: $("#screen-label"),
  targetName: $("#target-name"),
  screenNode: $("#screen-node"),
  screenX: $("#screen-x"),
  screenY: $("#screen-y"),
  screenZ: $("#screen-z"),
  screenYaw: $("#screen-yaw"),
  authorizedCids: $("#authorized-cids"),
  scriptVolume: $("#script-volume"),
  requestDuration: $("#request-duration"),
  scriptLoop: $("#script-loop"),
  scriptAutoplay: $("#script-autoplay"),
  scriptRequests: $("#script-requests"),
  luaOutput: $("#lua-output"),
  luaStatus: $("#lua-status"),
  scriptTrackCount: $("#script-track-count"),
  copyLua: $("#copy-lua"),
  downloadLua: $("#download-lua"),
  refreshLua: $("#refresh-lua"),
  radioStreamUrl: $("#radio-stream-url"),
  radioTestPlayer: $("#radio-test-player"),
  testRadio: $("#test-radio"),
  copyRadioUrl: $("#copy-radio-url"),
  localFiles: $("#local-files"),
  localDropZone: $("#local-drop-zone"),
  localPlayer: $("#local-player"),
  localQueue: $("#local-queue"),
  relayUrl: $("#relay-url"),
  relayToken: $("#relay-token"),
  broadcastLocal: $("#broadcast-local"),
  broadcastMic: $("#broadcast-mic"),
  monitorLocal: $("#monitor-local"),
  startBroadcast: $("#start-broadcast"),
  stopBroadcast: $("#stop-broadcast"),
  broadcastStatus: $("#broadcast-status"),
  relayRadioUrl: $("#relay-radio-url"),
  copyRelayRadio: $("#copy-relay-radio"),
};

const state = {
  queue: [],
  currentIndex: 0,
  spotify: null,
  localFiles: [],
  localIndex: 0,
};

let youtubePlayer = null;
let youtubeApiPromise = null;
let playerReady = false;

function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("error", isError);
}

async function copyText(text, statusElement, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    setStatus(statusElement, successMessage);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    setStatus(statusElement, successMessage);
  }
}

function settingsFromForm() {
  return {
    roomUrl: els.roomUrl.value.trim(),
    screenPid: Number(els.screenPid.value || 0),
    screenLabel: els.screenLabel.value.trim() || "screen",
    targetName: els.targetName.value.trim() || "material1",
    node: els.screenNode.value.trim() || "furniture.Floor.300",
    x: Number(els.screenX.value || 0),
    y: Number(els.screenY.value || 0),
    z: Number(els.screenZ.value || 0),
    yaw: Number(els.screenYaw.value || 0),
    authorizedCids: els.authorizedCids.value
      .split(/[\s,;]+/)
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value) && value > 0),
    volume: Number(els.scriptVolume.value || 80),
    requestDuration: parseDuration(els.requestDuration.value) || 240,
    loop: els.scriptLoop.checked,
    autoplay: els.scriptAutoplay.checked,
    requestsEnabled: els.scriptRequests.checked,
  };
}

function applySettings(settings = {}) {
  if (settings.roomUrl) els.roomUrl.value = settings.roomUrl;
  if (settings.screenPid !== undefined) els.screenPid.value = settings.screenPid;
  if (settings.screenLabel) els.screenLabel.value = settings.screenLabel;
  if (settings.targetName) els.targetName.value = settings.targetName;
  if (settings.node) els.screenNode.value = settings.node;
  if (settings.x !== undefined) els.screenX.value = settings.x;
  if (settings.y !== undefined) els.screenY.value = settings.y;
  if (settings.z !== undefined) els.screenZ.value = settings.z;
  if (settings.yaw !== undefined) els.screenYaw.value = settings.yaw;
  if (Array.isArray(settings.authorizedCids)) els.authorizedCids.value = settings.authorizedCids.join(", ");
  if (settings.volume !== undefined) els.scriptVolume.value = settings.volume;
  if (settings.requestDuration) els.requestDuration.value = formatDuration(settings.requestDuration);
  if (settings.loop !== undefined) els.scriptLoop.checked = Boolean(settings.loop);
  if (settings.autoplay !== undefined) els.scriptAutoplay.checked = Boolean(settings.autoplay);
  if (settings.requestsEnabled !== undefined) els.scriptRequests.checked = Boolean(settings.requestsEnabled);
}

function persist() {
  const payload = {
    queue: state.queue,
    currentIndex: state.currentIndex,
    settings: settingsFromForm(),
    spotifyUrl: els.spotifyUrl.value.trim(),
    radioStreamUrl: els.radioStreamUrl.value.trim(),
    relayUrl: els.relayUrl.value.trim(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function restore() {
  let shared = null;
  if (location.hash.startsWith("#q=")) {
    try {
      shared = decodeShareState(location.hash.slice(3));
    } catch {
      shared = null;
    }
  }

  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    saved = null;
  }

  const source = shared || saved;
  if (source) {
    state.queue = normalizeQueue(source.queue || []);
    state.currentIndex = Math.min(Math.max(0, Number(source.currentIndex || 0)), Math.max(0, state.queue.length - 1));
    applySettings(source.settings || {});
    if (source.spotifyUrl) els.spotifyUrl.value = source.spotifyUrl;
    if (source.radioStreamUrl) els.radioStreamUrl.value = source.radioStreamUrl;
    if (source.relayUrl) els.relayUrl.value = source.relayUrl;
  }
}

function currentItem() {
  return state.queue[state.currentIndex] || null;
}

function renderQueue() {
  els.queueList.replaceChildren();
  els.emptyQueue.hidden = state.queue.length > 0;
  els.queueCount.textContent = `${state.queue.length} ${state.queue.length === 1 ? "brano" : "brani"}`;
  els.scriptTrackCount.textContent = els.queueCount.textContent;
  els.nowPlayingTitle.textContent = currentItem()?.title || "Nessun brano selezionato";

  state.queue.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = `queue-item${index === state.currentIndex ? " active" : ""}`;

    const number = document.createElement("span");
    number.className = "queue-index";
    number.textContent = String(index + 1);

    const body = document.createElement("div");
    const title = document.createElement("div");
    title.className = "queue-title";
    title.textContent = item.title;
    const meta = document.createElement("div");
    meta.className = "queue-meta";
    meta.textContent = `${formatDuration(item.duration)} · ${item.videoId}`;
    body.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "queue-actions";
    const makeButton = (label, titleText, handler) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "icon-button";
      button.textContent = label;
      button.title = titleText;
      button.setAttribute("aria-label", `${titleText}: ${item.title}`);
      button.addEventListener("click", handler);
      return button;
    };
    actions.append(
      makeButton("▶", "Seleziona e riproduci", () => selectTrack(index, true)),
      makeButton("↑", "Sposta su", () => moveTrack(index, -1)),
      makeButton("↓", "Sposta giù", () => moveTrack(index, 1)),
      makeButton("×", "Rimuovi", () => removeTrack(index)),
    );

    li.append(number, body, actions);
    els.queueList.append(li);
  });

  refreshLua(false);
  persist();
}

function moveTrack(index, delta) {
  const target = index + delta;
  if (target < 0 || target >= state.queue.length) return;
  const [item] = state.queue.splice(index, 1);
  state.queue.splice(target, 0, item);
  if (state.currentIndex === index) state.currentIndex = target;
  else if (state.currentIndex === target) state.currentIndex = index;
  renderQueue();
}

function removeTrack(index) {
  state.queue.splice(index, 1);
  state.currentIndex = Math.min(state.currentIndex, Math.max(0, state.queue.length - 1));
  renderQueue();
  if (currentItem()) cueCurrent(false);
}

async function fetchYouTubeTitle(url) {
  const response = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`);
  if (!response.ok) throw new Error("YouTube non ha restituito il titolo");
  const data = await response.json();
  return data.title || "Video YouTube";
}

async function addVideo(rawUrl, rawTitle = "", rawDuration = "") {
  const parsed = parseYouTubeUrl(rawUrl);
  if (!parsed?.videoId) throw new Error("Serve un link a un singolo video YouTube.");
  let title = rawTitle.trim();
  if (!title) {
    try {
      title = await fetchYouTubeTitle(parsed.url);
    } catch {
      title = "Video YouTube";
    }
  }
  const item = {
    id: `${parsed.videoId}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    videoId: parsed.videoId,
    url: parsed.url,
    title,
    duration: parseDuration(rawDuration),
    source: "youtube",
  };
  state.queue.push(item);
  if (state.queue.length === 1) state.currentIndex = 0;
  renderQueue();
  return item;
}

els.addVideoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = els.addVideoForm.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    const item = await addVideo(els.videoUrl.value, els.videoTitle.value, els.videoDuration.value);
    els.videoUrl.value = "";
    els.videoTitle.value = "";
    els.videoDuration.value = "";
    setStatus(els.queueStatus, `Aggiunto: ${item.title}`);
    if (state.queue.length === 1) await cueCurrent(false);
  } catch (error) {
    setStatus(els.queueStatus, error.message, true);
  } finally {
    button.disabled = false;
  }
});

async function importYouTubePlaylist(playlistId, apiKey) {
  const imported = [];
  let pageToken = "";
  do {
    const params = new URLSearchParams({
      part: "snippet,contentDetails",
      playlistId,
      maxResults: "50",
      key: apiKey,
    });
    if (pageToken) params.set("pageToken", pageToken);
    const response = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?${params}`);
    if (!response.ok) throw new Error("Importazione playlist non riuscita. Controlla chiave API e privacy della playlist.");
    const data = await response.json();
    const ids = (data.items || [])
      .map((item) => item.contentDetails?.videoId)
      .filter(Boolean);
    const titles = new Map(
      (data.items || []).map((item) => [item.contentDetails?.videoId, item.snippet?.title || "Video YouTube"]),
    );

    if (ids.length) {
      const detailParams = new URLSearchParams({
        part: "contentDetails",
        id: ids.join(","),
        key: apiKey,
      });
      const detailResponse = await fetch(`https://www.googleapis.com/youtube/v3/videos?${detailParams}`);
      const details = detailResponse.ok ? await detailResponse.json() : { items: [] };
      const durations = new Map(
        (details.items || []).map((item) => [item.id, isoDurationToSeconds(item.contentDetails?.duration)]),
      );
      ids.forEach((videoId) => {
        imported.push({
          id: `${videoId}-${Date.now()}-${imported.length}`,
          videoId,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          title: titles.get(videoId) || "Video YouTube",
          duration: durations.get(videoId) || 0,
          source: "youtube-playlist",
        });
      });
    }
    pageToken = data.nextPageToken || "";
  } while (pageToken && imported.length < 500);
  return imported;
}

function isoDurationToSeconds(value) {
  const match = String(value || "").match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;
  return Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0);
}

els.playlistForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const parsed = parseYouTubeUrl(els.playlistUrl.value);
  const apiKey = els.youtubeApiKey.value.trim();
  if (!parsed?.playlistId) {
    setStatus(els.queueStatus, "Non ho trovato l’ID della playlist nel link.", true);
    return;
  }
  if (!apiKey) {
    setStatus(
      els.queueStatus,
      "Per importare automaticamente tutti i video serve una chiave YouTube Data API. In alternativa aggiungi i video uno alla volta.",
      true,
    );
    return;
  }
  const button = els.playlistForm.querySelector("button[type=submit]");
  button.disabled = true;
  setStatus(els.queueStatus, "Importo la playlist…");
  try {
    const imported = await importYouTubePlaylist(parsed.playlistId, apiKey);
    if (!imported.length) throw new Error("La playlist non contiene video accessibili.");
    state.queue.push(...imported);
    renderQueue();
    setStatus(els.queueStatus, `Importati ${imported.length} video dalla playlist.`);
  } catch (error) {
    setStatus(els.queueStatus, error.message, true);
  } finally {
    button.disabled = false;
  }
});

els.clearQueue.addEventListener("click", () => {
  state.queue = [];
  state.currentIndex = 0;
  renderQueue();
  setStatus(els.queueStatus, "Coda svuotata.");
});

els.shareQueue.addEventListener("click", async () => {
  const encoded = encodeShareState({
    queue: state.queue,
    currentIndex: state.currentIndex,
    settings: settingsFromForm(),
  });
  const url = `${location.origin}${location.pathname}#q=${encoded}`;
  history.replaceState(null, "", `#q=${encoded}`);
  await copyText(url, els.queueStatus, "Link della scaletta copiato.");
});

els.exportQueue.addEventListener("click", () => {
  const payload = JSON.stringify({ queue: state.queue, settings: settingsFromForm() }, null, 2);
  downloadText(payload, "imvu-live-music-scaletta.json", "application/json");
  setStatus(els.queueStatus, "Scaletta esportata in JSON.");
});

els.importQueue.addEventListener("change", async () => {
  const file = els.importQueue.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    state.queue = normalizeQueue(data.queue || data);
    state.currentIndex = 0;
    if (data.settings) applySettings(data.settings);
    renderQueue();
    setStatus(els.queueStatus, `Importati ${state.queue.length} brani.`);
  } catch {
    setStatus(els.queueStatus, "File JSON non valido.", true);
  } finally {
    els.importQueue.value = "";
  }
});

function downloadText(text, filename, type = "text/plain") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;
  youtubeApiPromise = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => reject(new Error("Impossibile caricare il player YouTube."));
    document.head.append(script);
  });
  return youtubeApiPromise;
}

async function ensurePlayer() {
  if (youtubePlayer && playerReady) return youtubePlayer;
  const YT = await loadYouTubeApi();
  if (youtubePlayer) {
    await new Promise((resolve) => {
      const check = () => (playerReady ? resolve() : setTimeout(check, 100));
      check();
    });
    return youtubePlayer;
  }
  const placeholder = $("#youtube-player");
  placeholder.textContent = "";
  youtubePlayer = new YT.Player("youtube-player", {
    width: "100%",
    height: "100%",
    playerVars: { rel: 0, playsinline: 1 },
    events: {
      onReady: () => {
        playerReady = true;
      },
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.PLAYING) updateCurrentDurationFromPlayer();
        if (event.data === YT.PlayerState.ENDED) selectTrack(state.currentIndex + 1, true);
      },
      onError: () => {
        setStatus(els.queueStatus, "Questo video non è riproducibile nell’anteprima o non consente l’incorporamento.", true);
      },
    },
  });
  await new Promise((resolve) => {
    const check = () => (playerReady ? resolve() : setTimeout(check, 100));
    check();
  });
  return youtubePlayer;
}

function updateCurrentDurationFromPlayer() {
  const item = currentItem();
  if (!item || !youtubePlayer?.getDuration) return;
  const duration = Math.round(youtubePlayer.getDuration() || 0);
  if (duration > 0 && duration !== item.duration) {
    item.duration = duration;
    renderQueue();
  }
  const title = youtubePlayer.getVideoData?.().title;
  if (title && item.title === "Video YouTube") {
    item.title = title;
    renderQueue();
  }
}

async function cueCurrent(autoplay = false) {
  const item = currentItem();
  if (!item) return;
  try {
    const player = await ensurePlayer();
    if (autoplay) player.loadVideoById(item.videoId);
    else player.cueVideoById(item.videoId);
    els.nowPlayingTitle.textContent = item.title;
  } catch (error) {
    setStatus(els.queueStatus, error.message, true);
  }
}

async function selectTrack(index, autoplay = false) {
  if (!state.queue.length) return;
  state.currentIndex = (index + state.queue.length) % state.queue.length;
  renderQueue();
  await cueCurrent(autoplay);
}

els.previewPlay.addEventListener("click", async () => {
  if (!currentItem()) {
    setStatus(els.queueStatus, "Aggiungi prima un video alla coda.", true);
    return;
  }
  const player = await ensurePlayer();
  const loadedId = player.getVideoData?.().video_id;
  if (loadedId !== currentItem().videoId) await cueCurrent(true);
  else player.playVideo();
});
els.previewPause.addEventListener("click", () => youtubePlayer?.pauseVideo?.());
els.previewNext.addEventListener("click", () => selectTrack(state.currentIndex + 1, true));
els.previewPrev.addEventListener("click", () => selectTrack(state.currentIndex - 1, true));

async function loadSpotify(rawUrl) {
  const parsed = parseSpotifyUrl(rawUrl);
  if (!parsed) throw new Error("Link Spotify non riconosciuto.");
  state.spotify = parsed;
  els.spotifyTitle.textContent = "Carico da Spotify…";
  els.spotifyEmbed.replaceChildren();
  const iframe = document.createElement("iframe");
  iframe.src = parsed.embedUrl;
  iframe.title = "Player Spotify";
  iframe.loading = "lazy";
  iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  els.spotifyEmbed.append(iframe);

  try {
    const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(parsed.url)}`);
    if (!response.ok) throw new Error("oEmbed non disponibile");
    const data = await response.json();
    els.spotifyTitle.textContent = data.title || "Contenuto Spotify collegato";
    if (!els.spotifyMatchQuery.value.trim() && parsed.type === "track") {
      els.spotifyMatchQuery.value = data.title || "";
    }
  } catch {
    els.spotifyTitle.textContent = "Contenuto Spotify collegato";
  }
  setStatus(els.spotifyStatus, "Playlist Spotify collegata come riferimento. Ora abbina i brani a link YouTube.");
  persist();
}

els.spotifyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await loadSpotify(els.spotifyUrl.value);
  } catch (error) {
    setStatus(els.spotifyStatus, error.message, true);
  }
});

els.spotifyUseTitle.addEventListener("click", () => {
  const title = els.spotifyTitle.textContent.replace(/^Carico da Spotify…$/, "").trim();
  if (title && title !== "Nessuna playlist collegata") {
    els.spotifyMatchQuery.value = title;
  }
});

els.spotifySearchYoutube.addEventListener("click", () => {
  const query = els.spotifyMatchQuery.value.trim();
  if (!query) {
    setStatus(els.spotifyStatus, "Scrivi artista e titolo da cercare.", true);
    return;
  }
  window.open(
    `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
    "_blank",
    "noopener,noreferrer",
  );
  els.videoTitle.value = query;
  document.querySelector("#coda").scrollIntoView({ behavior: "smooth" });
  els.videoUrl.focus({ preventScroll: true });
});

function refreshLua(announce = true) {
  els.luaOutput.value = generateLuaScript(settingsFromForm(), state.queue);
  if (announce) setStatus(els.luaStatus, "Script rigenerato con la coda attuale.");
}

[
  els.roomUrl,
  els.screenPid,
  els.screenLabel,
  els.targetName,
  els.screenNode,
  els.screenX,
  els.screenY,
  els.screenZ,
  els.screenYaw,
  els.authorizedCids,
  els.scriptVolume,
  els.requestDuration,
  els.scriptLoop,
  els.scriptAutoplay,
  els.scriptRequests,
].forEach((element) => {
  element.addEventListener("input", () => {
    refreshLua(false);
    persist();
  });
  element.addEventListener("change", () => {
    refreshLua(false);
    persist();
  });
});

els.refreshLua.addEventListener("click", () => refreshLua(true));
els.copyLua.addEventListener("click", () =>
  copyText(els.luaOutput.value, els.luaStatus, "Script Lua copiato. Ora incollalo nella Live Room."),
);
els.downloadLua.addEventListener("click", () => {
  downloadText(els.luaOutput.value, "imvu-live-music.lua", "text/plain");
  setStatus(els.luaStatus, "Script Lua scaricato.");
});

els.testRadio.addEventListener("click", async () => {
  const url = els.radioStreamUrl.value.trim();
  if (!url.startsWith("https://")) {
    setStatus(els.broadcastStatus, "Per IMVU serve un link diretto HTTPS.", true);
    return;
  }
  els.radioTestPlayer.src = url;
  try {
    await els.radioTestPlayer.play();
    setStatus(els.broadcastStatus, "Stream caricato. Se lo senti, puoi incollarlo in IMVU Radio Streaming.");
  } catch {
    setStatus(els.broadcastStatus, "Il browser non riesce a riprodurre questo stream. Controlla che sia un link audio diretto.", true);
  }
  persist();
});

els.copyRadioUrl.addEventListener("click", () => {
  const url = els.radioStreamUrl.value.trim();
  if (!url) {
    setStatus(els.broadcastStatus, "Inserisci prima il link dello stream.", true);
    return;
  }
  copyText(url, els.broadcastStatus, "Link radio copiato per IMVU.");
});

function renderLocalQueue() {
  els.localQueue.replaceChildren();
  state.localFiles.forEach((file, index) => {
    const li = document.createElement("li");
    li.className = `queue-item${index === state.localIndex ? " active" : ""}`;
    const number = document.createElement("span");
    number.className = "queue-index";
    number.textContent = String(index + 1);
    const body = document.createElement("div");
    const title = document.createElement("div");
    title.className = "queue-title";
    title.textContent = file.name;
    const meta = document.createElement("div");
    meta.className = "queue-meta";
    meta.textContent = `${(file.size / 1024 / 1024).toFixed(1)} MB · file locale`;
    body.append(title, meta);
    li.append(number, body);
    li.addEventListener("click", () => playLocalFile(index));
    els.localQueue.append(li);
  });
}

function addLocalFiles(fileList) {
  const files = [...fileList].filter((file) => file.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(file.name));
  if (!files.length) {
    setStatus(els.broadcastStatus, "Non ho trovato file audio validi.", true);
    return;
  }
  const firstNewIndex = state.localFiles.length;
  state.localFiles.push(...files);
  renderLocalQueue();
  if (!els.localPlayer.src) playLocalFile(firstNewIndex, false);
  setStatus(els.broadcastStatus, `Aggiunti ${files.length} file locali.`);
}

function playLocalFile(index, autoplay = true) {
  const file = state.localFiles[index];
  if (!file) return;
  state.localIndex = index;
  if (els.localPlayer.dataset.objectUrl) URL.revokeObjectURL(els.localPlayer.dataset.objectUrl);
  const url = URL.createObjectURL(file);
  els.localPlayer.dataset.objectUrl = url;
  els.localPlayer.src = url;
  renderLocalQueue();
  if (autoplay) els.localPlayer.play().catch(() => {});
}

els.localFiles.addEventListener("change", () => addLocalFiles(els.localFiles.files));
els.localPlayer.addEventListener("ended", () => {
  if (state.localIndex + 1 < state.localFiles.length) playLocalFile(state.localIndex + 1, true);
});
["dragenter", "dragover"].forEach((eventName) => {
  els.localDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    els.localDropZone.classList.add("dragging");
  });
});
["dragleave", "drop"].forEach((eventName) => {
  els.localDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    els.localDropZone.classList.remove("dragging");
  });
});
els.localDropZone.addEventListener("drop", (event) => addLocalFiles(event.dataTransfer.files));

let broadcast = null;
let persistentAudioContext = null;
let localElementSource = null;

function relayEndpoints(rawUrl) {
  const value = rawUrl.trim().replace(/\/$/, "");
  if (!value) throw new Error("Inserisci l’indirizzo del relay.");
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Indirizzo relay non valido.");
  }
  if (!["http:", "https:", "ws:", "wss:"].includes(url.protocol)) {
    throw new Error("Il relay deve usare HTTPS/WSS, oppure HTTP/WS solo per prove locali.");
  }
  const httpProtocol = url.protocol === "ws:" ? "http:" : url.protocol === "wss:" ? "https:" : url.protocol;
  const wsProtocol = httpProtocol === "https:" ? "wss:" : "ws:";
  const basePath = url.pathname.replace(/\/(broadcast|radio\.mp3)$/, "").replace(/\/$/, "");
  return {
    websocketUrl: `${wsProtocol}//${url.host}${basePath}/broadcast`,
    radioUrl: `${httpProtocol}//${url.host}${basePath}/radio.mp3`,
  };
}

function updateRelayRadioUrl() {
  try {
    els.relayRadioUrl.value = relayEndpoints(els.relayUrl.value).radioUrl;
  } catch {
    els.relayRadioUrl.value = "";
  }
  persist();
}
els.relayUrl.addEventListener("input", updateRelayRadioUrl);
els.copyRelayRadio.addEventListener("click", () => {
  if (!els.relayRadioUrl.value) {
    setStatus(els.broadcastStatus, "Configura prima l’indirizzo del relay.", true);
    return;
  }
  copyText(els.relayRadioUrl.value, els.broadcastStatus, "Link radio del relay copiato per IMVU.");
});

async function startBroadcast() {
  if (broadcast) return;
  const endpoints = relayEndpoints(els.relayUrl.value);
  const token = els.relayToken.value.trim();
  if (!token) throw new Error("Inserisci il token di trasmissione del relay.");
  if (!els.broadcastLocal.checked && !els.broadcastMic.checked) {
    throw new Error("Seleziona almeno file locali o microfono.");
  }
  if (els.broadcastLocal.checked && !state.localFiles.length) {
    throw new Error("Aggiungi almeno un file locale oppure attiva il microfono.");
  }
  if (!window.MediaRecorder) throw new Error("Questo browser non supporta MediaRecorder.");

  const audioContext = persistentAudioContext || new AudioContext();
  persistentAudioContext = audioContext;
  await audioContext.resume();
  const streamDestination = audioContext.createMediaStreamDestination();
  const sources = [];
  let micStream = null;

  if (els.broadcastLocal.checked) {
    if (!localElementSource) {
      localElementSource = audioContext.createMediaElementSource(els.localPlayer);
    }
    const source = localElementSource;
    source.connect(streamDestination);
    if (els.monitorLocal.checked) source.connect(audioContext.destination);
    sources.push(source);
  }
  if (els.broadcastMic.checked) {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    const source = audioContext.createMediaStreamSource(micStream);
    source.connect(streamDestination);
    sources.push(source);
  }

  const websocket = new WebSocket(endpoints.websocketUrl);
  websocket.binaryType = "arraybuffer";
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Il relay non risponde.")), 10000);
    websocket.addEventListener("open", () => {
      clearTimeout(timeout);
      resolve();
    }, { once: true });
    websocket.addEventListener("error", () => {
      clearTimeout(timeout);
      reject(new Error("Connessione al relay non riuscita."));
    }, { once: true });
  });
  websocket.send(JSON.stringify({ type: "auth", token }));

  const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
    ? "audio/webm;codecs=opus"
    : "audio/webm";
  const recorder = new MediaRecorder(streamDestination.stream, {
    mimeType,
    audioBitsPerSecond: 128000,
  });
  recorder.addEventListener("dataavailable", async (event) => {
    if (event.data.size && websocket.readyState === WebSocket.OPEN) {
      websocket.send(await event.data.arrayBuffer());
    }
  });
  websocket.addEventListener("message", (event) => {
    try {
      const message = JSON.parse(event.data);
      if (message.type === "ready") {
        setStatus(els.broadcastStatus, `In onda. In IMVU incolla: ${endpoints.radioUrl}`);
      }
      if (message.type === "error") {
        setStatus(els.broadcastStatus, message.message || "Errore del relay.", true);
      }
    } catch {
      // Messaggi non JSON ignorati.
    }
  });
  websocket.addEventListener("close", () => {
    if (broadcast?.websocket === websocket) {
      stopBroadcast(false);
      setStatus(els.broadcastStatus, "Connessione al relay chiusa.", true);
    }
  });

  broadcast = { audioContext, streamDestination, websocket, recorder, sources, micStream };
  recorder.start(250);
  if (els.broadcastLocal.checked && els.localPlayer.paused) {
    await els.localPlayer.play().catch(() => {});
  }
  els.startBroadcast.disabled = true;
  els.stopBroadcast.disabled = false;
  els.relayRadioUrl.value = endpoints.radioUrl;
  setStatus(els.broadcastStatus, "Collegamento al relay…");
}

function stopBroadcast(announce = true) {
  if (!broadcast) return;
  const current = broadcast;
  broadcast = null;
  try {
    if (current.recorder.state !== "inactive") current.recorder.stop();
  } catch {}
  try {
    current.websocket.close();
  } catch {}
  current.micStream?.getTracks().forEach((track) => track.stop());
  current.sources.forEach((source) => {
    try { source.disconnect(current.streamDestination); } catch {}
    try { source.disconnect(current.audioContext.destination); } catch {}
  });
  els.startBroadcast.disabled = false;
  els.stopBroadcast.disabled = true;
  if (announce) setStatus(els.broadcastStatus, "Trasmissione fermata.");
}

els.startBroadcast.addEventListener("click", async () => {
  els.startBroadcast.disabled = true;
  try {
    await startBroadcast();
  } catch (error) {
    stopBroadcast(false);
    els.startBroadcast.disabled = false;
    setStatus(els.broadcastStatus, error.message, true);
  }
});
els.stopBroadcast.addEventListener("click", () => stopBroadcast(true));
window.addEventListener("beforeunload", () => stopBroadcast(false));

restore();
renderQueue();
updateRelayRadioUrl();
if (els.spotifyUrl.value.trim()) {
  loadSpotify(els.spotifyUrl.value).catch(() => {});
}
if (currentItem()) {
  cueCurrent(false);
}
