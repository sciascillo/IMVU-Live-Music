import { spawn } from "node:child_process";
import { timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { WebSocketServer } from "ws";

const port = Number(process.env.PORT || 8080);
const broadcastToken = process.env.BROADCAST_TOKEN || "";
const ffmpegPath = process.env.FFMPEG_PATH || "ffmpeg";
const bitrate = process.env.AUDIO_BITRATE || "128k";

let broadcaster = null;
let encoder = null;
const listeners = new Set();

function tokenMatches(candidate) {
  if (!broadcastToken || typeof candidate !== "string") return false;
  const expected = Buffer.from(broadcastToken);
  const actual = Buffer.from(candidate);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function sendJson(response, status, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "cache-control": "no-store",
  });
  response.end(body);
}

const server = createServer((request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);

  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, OPTIONS",
      "access-control-allow-headers": "content-type",
    });
    response.end();
    return;
  }

  if (url.pathname === "/health") {
    sendJson(response, 200, {
      ok: true,
      service: "IMVU-Live-Music relay",
      configured: Boolean(broadcastToken),
      live: Boolean(broadcaster),
      listeners: listeners.size,
    });
    return;
  }

  if (url.pathname === "/radio.mp3") {
    if (!broadcaster || !encoder) {
      sendJson(response, 503, { ok: false, error: "Nessuna trasmissione in corso." });
      return;
    }
    response.writeHead(200, {
      "content-type": "audio/mpeg",
      "access-control-allow-origin": "*",
      "cache-control": "no-store, no-cache, must-revalidate",
      connection: "keep-alive",
      "icy-name": "IMVU-Live-Music",
      "icy-description": "Live music relay",
    });
    listeners.add(response);
    request.on("close", () => listeners.delete(response));
    return;
  }

  if (url.pathname === "/") {
    response.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    response.end(
      [
        "IMVU-Live-Music relay",
        "",
        "Health: /health",
        "Stream MP3 da incollare in IMVU: /radio.mp3",
        "WebSocket di trasmissione: /broadcast",
        "",
        broadcaster ? "Stato: IN ONDA" : "Stato: offline",
      ].join("\n"),
    );
    return;
  }

  sendJson(response, 404, { ok: false, error: "Non trovato." });
});

const websocketServer = new WebSocketServer({ noServer: true, maxPayload: 1024 * 1024 });

server.on("upgrade", (request, socket, head) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
  if (url.pathname !== "/broadcast") {
    socket.destroy();
    return;
  }
  websocketServer.handleUpgrade(request, socket, head, (websocket) => {
    websocketServer.emit("connection", websocket, request);
  });
});

function stopEncoder() {
  if (!encoder) return;
  const current = encoder;
  encoder = null;
  try {
    current.stdin.end();
  } catch {}
  setTimeout(() => {
    try {
      current.kill("SIGTERM");
    } catch {}
  }, 500).unref();
}

function startEncoder(websocket) {
  const child = spawn(
    ffmpegPath,
    [
      "-hide_banner",
      "-loglevel",
      "warning",
      "-i",
      "pipe:0",
      "-vn",
      "-codec:a",
      "libmp3lame",
      "-b:a",
      bitrate,
      "-ar",
      "44100",
      "-ac",
      "2",
      "-f",
      "mp3",
      "pipe:1",
    ],
    { stdio: ["pipe", "pipe", "pipe"] },
  );
  encoder = child;

  child.stdout.on("data", (chunk) => {
    for (const listener of listeners) {
      if (listener.writableEnded) {
        listeners.delete(listener);
        continue;
      }
      if (listener.writableLength > 1024 * 1024) {
        listener.destroy();
        listeners.delete(listener);
        continue;
      }
      listener.write(chunk);
    }
  });
  child.stderr.on("data", (chunk) => {
    process.stderr.write(`[ffmpeg] ${chunk}`);
  });
  child.on("error", (error) => {
    console.error("Impossibile avviare ffmpeg:", error.message);
    if (websocket.readyState === websocket.OPEN) {
      websocket.send(JSON.stringify({ type: "error", message: "ffmpeg non è disponibile sul relay." }));
      websocket.close(1011, "ffmpeg unavailable");
    }
  });
  child.on("close", () => {
    if (encoder === child) encoder = null;
  });
  child.stdin.on("error", () => {});
  return child;
}

websocketServer.on("connection", (websocket) => {
  let authenticated = false;
  const authTimeout = setTimeout(() => {
    if (!authenticated) websocket.close(4001, "Authentication timeout");
  }, 10000);

  websocket.on("message", (data, isBinary) => {
    if (!authenticated) {
      if (isBinary) {
        websocket.close(4001, "Authentication required");
        return;
      }
      let message;
      try {
        message = JSON.parse(data.toString());
      } catch {
        websocket.close(4001, "Invalid authentication");
        return;
      }
      if (message.type !== "auth" || !tokenMatches(message.token)) {
        websocket.send(JSON.stringify({ type: "error", message: "Token di trasmissione non valido." }));
        websocket.close(4001, "Invalid token");
        return;
      }
      if (broadcaster) {
        websocket.send(JSON.stringify({ type: "error", message: "C’è già una trasmissione in corso." }));
        websocket.close(4002, "Already live");
        return;
      }
      authenticated = true;
      broadcaster = websocket;
      clearTimeout(authTimeout);
      startEncoder(websocket);
      websocket.send(JSON.stringify({ type: "ready", streamPath: "/radio.mp3" }));
      console.log("Trasmissione avviata.");
      return;
    }

    if (isBinary && encoder?.stdin.writable) {
      encoder.stdin.write(data);
    }
  });

  websocket.on("close", () => {
    clearTimeout(authTimeout);
    if (broadcaster === websocket) {
      broadcaster = null;
      stopEncoder();
      for (const listener of listeners) listener.end();
      listeners.clear();
      console.log("Trasmissione terminata.");
    }
  });

  websocket.on("error", (error) => {
    console.error("Errore WebSocket:", error.message);
  });
});

server.listen(port, () => {
  console.log(`IMVU-Live-Music relay in ascolto sulla porta ${port}`);
  if (!broadcastToken) {
    console.warn("ATTENZIONE: BROADCAST_TOKEN non impostato; le trasmissioni sono disabilitate.");
  }
});
