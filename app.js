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
import { getLanguage, normalizeLanguage, setLanguage, t } from "./i18n.js";

const STORAGE_KEY = "imvu-live-music-v1";
const LANGUAGE_KEY = "imvu-live-music-language";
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
    language: getLanguage(),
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
    language: getLanguage(),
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

  const urlLanguage = new URLSearchParams(location.search).get("lang");
  const savedLanguage = localStorage.getItem(LANGUAGE_KEY);
  const browserLanguage = navigator.language?.toLowerCase().startsWith("it") ? "it" : "en";
  setLanguage(normalizeLanguage(urlLanguage || source?.settings?.language || source?.language || savedLanguage || browserLanguage));
}

function currentItem() {
  return state.queue[state.currentIndex] || null;
}

function renderQueue() {
  els.queueList.replaceChildren();
  els.emptyQueue.hidden = state.queue.length > 0;
  els.queueCount.textContent = t(state.queue.length === 1 ? "trackSingular" : "trackPlural", { count: state.queue.length });
  els.scriptTrackCount.textContent = els.queueCount.textContent;
  els.nowPlayingTitle.textContent = currentItem()?.title || t("noTrackSelected");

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
      makeButton("▶", t("selectPlay"), () => selectTrack(index, true)),
      makeButton("↑", t("moveUp"), () => moveTrack(index, -1)),
      makeButton("↓", t("moveDown"), () => moveTrack(index, 1)),
      makeButton("×", t("remove"), () => removeTrack(index)),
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
  if (!response.ok) throw new Error(t("youtubeTitleError"));
  const data = await response.json();
  return data.title || "Video YouTube";
}

async function addVideo(rawUrl, rawTitle = "", rawDuration = "") {
  const parsed = parseYouTubeUrl(rawUrl);
  if (!parsed?.videoId) throw new Error(t("singleVideoError"));
  let title = rawTitle.trim();
  if (!title) {
    try {
      title = await fetchYouTubeTitle(parsed.url);
    } catch {
      title = t("videoFallback");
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
    setStatus(els.queueStatus, t("added", { title: item.title }));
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
    if (!response.ok) throw new Error(t("playlistImportError"));
    const data = await response.json();
    const ids = (data.items || [])
      .map((item) => item.contentDetails?.videoId)
      .filter(Boolean);
    const titles = new Map(
      (data.items || []).map((item) => [item.contentDetails?.videoId, item.snippet?.title || t("videoFallback")]),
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
    setStatus(els.queueStatus, t("playlistIdError"), true);
    return;
  }
  if (!apiKey) {
    setStatus(
      els.queueStatus,
      t("playlistApiKeyNeeded"),
      true,
    );
    return;
  }
  const button = els.playlistForm.querySelector("button[type=submit]");
  button.disabled = true;
  setStatus(els.queueStatus, t("importingPlaylist"));
  try {
    const imported = await importYouTubePlaylist(parsed.playlistId, apiKey);
    if (!imported.length) throw new Error(t("playlistEmpty"));
    state.queue.push(...imported);
    renderQueue();
    setStatus(els.queueStatus, t("importedVideos", { count: imported.length }));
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
  setStatus(els.queueStatus, t("queueCleared"));
});

els.shareQueue.addEventListener("click", async () => {
  const encoded = encodeShareState({
    queue: state.queue,
    currentIndex: state.currentIndex,
    settings: settingsFromForm(),
  });
  const url = `${location.origin}${location.pathname}?lang=${getLanguage()}#q=${encoded}`;
  history.replaceState(null, "", `?lang=${getLanguage()}#q=${encoded}`);
  await copyText(url, els.queueStatus, t("shareCopied"));
});

els.exportQueue.addEventListener("click", () => {
  const payload = JSON.stringify({ queue: state.queue, settings: settingsFromForm() }, null, 2);
  downloadText(payload, "imvu-live-music-scaletta.json", "application/json");
  setStatus(els.queueStatus, t("exported"));
});

els.importQueue.addEventListener("change", async () => {
  const file = els.importQueue.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    state.queue = normalizeQueue(data.queue || data);
    state.currentIndex = 0;
    if (data.settings) applySettings(data.settings);
    if (data.settings?.language) switchLanguage(data.settings.language);
    renderQueue();
    setStatus(els.queueStatus, t("importedTracks", { count: state.queue.length }));
  } catch {
    setStatus(els.queueStatus, t("invalidJson"), true);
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
    script.onerror = () => reject(new Error(t("youtubePlayerLoadError")));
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
        setStatus(els.queueStatus, t("previewError"), true);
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
  if (title && ["Video YouTube", "YouTube video"].includes(item.title)) {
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
    setStatus(els.queueStatus, t("addVideoFirst"), true);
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
  if (!parsed) throw new Error(t("spotifyInvalid"));
  state.spotify = parsed;
  els.spotifyTitle.textContent = t("loadingSpotify");
  els.spotifyEmbed.replaceChildren();
  const iframe = document.createElement("iframe");
  iframe.src = parsed.embedUrl;
  iframe.title = t("spotifyPlayer");
  iframe.loading = "lazy";
  iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  els.spotifyEmbed.append(iframe);

  try {
    const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(parsed.url)}`);
    if (!response.ok) throw new Error("oEmbed non disponibile");
    const data = await response.json();
    els.spotifyTitle.textContent = data.title || t("spotifyConnectedFallback");
    if (!els.spotifyMatchQuery.value.trim() && parsed.type === "track") {
      els.spotifyMatchQuery.value = data.title || "";
    }
  } catch {
    els.spotifyTitle.textContent = t("spotifyConnectedFallback");
  }
  setStatus(els.spotifyStatus, t("spotifyConnected"));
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
  const title = els.spotifyTitle.textContent.replace(/^(Carico da Spotify…|Loading from Spotify…)$/, "").trim();
  if (title && !["Nessuna playlist collegata", "No playlist linked"].includes(title)) {
    els.spotifyMatchQuery.value = title;
  }
});

els.spotifySearchYoutube.addEventListener("click", () => {
  const query = els.spotifyMatchQuery.value.trim();
  if (!query) {
    setStatus(els.spotifyStatus, t("spotifySearchNeeded"), true);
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
  if (announce) setStatus(els.luaStatus, t("scriptRegenerated"));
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
  copyText(els.luaOutput.value, els.luaStatus, t("scriptCopied")),
);
els.downloadLua.addEventListener("click", () => {
  downloadText(els.luaOutput.value, "imvu-live-music.lua", "text/plain");
  setStatus(els.luaStatus, t("scriptDownloaded"));
});

els.testRadio.addEventListener("click", async () => {
  const url = els.radioStreamUrl.value.trim();
  if (!url.startsWith("https://")) {
    setStatus(els.broadcastStatus, t("directHttpsNeeded"), true);
    return;
  }
  els.radioTestPlayer.src = url;
  try {
    await els.radioTestPlayer.play();
    setStatus(els.broadcastStatus, t("streamLoaded"));
  } catch {
    setStatus(els.broadcastStatus, t("streamFailed"), true);
  }
  persist();
});

els.copyRadioUrl.addEventListener("click", () => {
  const url = els.radioStreamUrl.value.trim();
  if (!url) {
    setStatus(els.broadcastStatus, t("streamUrlFirst"), true);
    return;
  }
  copyText(url, els.broadcastStatus, t("streamCopied"));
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
    meta.textContent = `${(file.size / 1024 / 1024).toFixed(1)} MB · ${t("localFile")}`;
    body.append(title, meta);
    li.append(number, body);
    li.addEventListener("click", () => playLocalFile(index));
    els.localQueue.append(li);
  });
}

function addLocalFiles(fileList) {
  const files = [...fileList].filter((file) => file.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(file.name));
  if (!files.length) {
    setStatus(els.broadcastStatus, t("noAudioFiles"), true);
    return;
  }
  const firstNewIndex = state.localFiles.length;
  state.localFiles.push(...files);
  renderLocalQueue();
  if (!els.localPlayer.src) playLocalFile(firstNewIndex, false);
  setStatus(els.broadcastStatus, t("addedLocalFiles", { count: files.length }));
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
  if (!value) throw new Error(t("relayAddressNeeded"));
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(t("relayAddressInvalid"));
  }
  if (!["http:", "https:", "ws:", "wss:"].includes(url.protocol)) {
    throw new Error(t("relayProtocol"));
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
    setStatus(els.broadcastStatus, t("relayConfigureFirst"), true);
    return;
  }
  copyText(els.relayRadioUrl.value, els.broadcastStatus, t("relayRadioCopied"));
});

function translateRelayMessage(message) {
  if (!message) return t("relayError");
  if (getLanguage() === "it") return message;
  const translations = {
    "Token di trasmissione non valido.": "Invalid broadcast token.",
    "C’è già una trasmissione in corso.": "A broadcast is already live.",
    "ffmpeg non è disponibile sul relay.": "ffmpeg is not available on the relay.",
  };
  return translations[message] || message;
}

async function startBroadcast() {
  if (broadcast) return;
  const endpoints = relayEndpoints(els.relayUrl.value);
  const token = els.relayToken.value.trim();
  if (!token) throw new Error(t("relayTokenNeeded"));
  if (!els.broadcastLocal.checked && !els.broadcastMic.checked) {
    throw new Error(t("selectSource"));
  }
  if (els.broadcastLocal.checked && !state.localFiles.length) {
    throw new Error(t("addLocalOrMic"));
  }
  if (!window.MediaRecorder) throw new Error(t("mediaRecorderUnsupported"));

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
    const timeout = setTimeout(() => reject(new Error(t("relayNoResponse"))), 10000);
    websocket.addEventListener("open", () => {
      clearTimeout(timeout);
      resolve();
    }, { once: true });
    websocket.addEventListener("error", () => {
      clearTimeout(timeout);
      reject(new Error(t("relayConnectionFailed")));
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
        setStatus(els.broadcastStatus, t("onAir", { url: endpoints.radioUrl }));
      }
      if (message.type === "error") {
        setStatus(els.broadcastStatus, translateRelayMessage(message.message), true);
      }
    } catch {
      // Messaggi non JSON ignorati.
    }
  });
  websocket.addEventListener("close", () => {
    if (broadcast?.websocket === websocket) {
      stopBroadcast(false);
      setStatus(els.broadcastStatus, t("relayClosed"), true);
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
  setStatus(els.broadcastStatus, t("connectingRelay"));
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
  if (announce) setStatus(els.broadcastStatus, t("broadcastStopped"));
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

function switchLanguage(language) {
  const previousSpotifyTitle = els.spotifyTitle.textContent;
  const previousBroadcastStatus = els.broadcastStatus.textContent;
  setLanguage(normalizeLanguage(language));
  localStorage.setItem(LANGUAGE_KEY, getLanguage());
  const url = new URL(location.href);
  url.searchParams.set("lang", getLanguage());
  history.replaceState(null, "", url);

  if (["Nessuna playlist collegata", "No playlist linked"].includes(previousSpotifyTitle)) {
    els.spotifyTitle.textContent = t("noPlaylistLinked");
  } else if (["Carico da Spotify…", "Loading from Spotify…"].includes(previousSpotifyTitle)) {
    els.spotifyTitle.textContent = t("loadingSpotify");
  } else if (["Contenuto Spotify collegato", "Spotify content linked"].includes(previousSpotifyTitle)) {
    els.spotifyTitle.textContent = t("spotifyConnectedFallback");
  }
  if (!broadcast && ["Relay non collegato.", "Relay not connected.", ""].includes(previousBroadcastStatus)) {
    setStatus(els.broadcastStatus, t("relayNotConnected"));
  }

  renderQueue();
  renderLocalQueue();
  refreshLua(false);
  persist();
}

document.querySelectorAll("[data-language]").forEach((button) => {
  button.addEventListener("click", () => switchLanguage(button.dataset.language));
});

restore();
setLanguage(getLanguage());
if (["Nessuna playlist collegata", "No playlist linked"].includes(els.spotifyTitle.textContent)) {
  els.spotifyTitle.textContent = t("noPlaylistLinked");
}
setStatus(els.broadcastStatus, t("relayNotConnected"));
renderQueue();
renderLocalQueue();
updateRelayRadioUrl();
if (els.spotifyUrl.value.trim()) {
  loadSpotify(els.spotifyUrl.value).catch(() => {});
}
if (currentItem()) {
  cueCurrent(false);
}
