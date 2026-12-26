export const SUPPORTED_LANGUAGES = ["it", "en"];

let currentLanguage = "it";
const originalText = new WeakMap();
const originalAttributes = new WeakMap();

export const staticTranslations = {
  "Coda": "Queue",
  "Radio live": "Live radio",
  "Progetto 1 di 3 · Musica nelle stanze": "Project 1 of 3 · Music in rooms",
  "La tua room, la tua colonna sonora.": "Your room, your soundtrack.",
  "Prepara una coda YouTube dal browser, genera lo script ufficiale per la Live Room oppure collega una radio diretta alla funzione Radio Streaming di IMVU.":
    "Build a YouTube queue in your browser, generate the official Live Room script, or connect a direct radio stream to IMVU Radio Streaming.",
  "Crea la coda": "Build the queue",
  "Genera lo script IMVU": "Generate the IMVU script",
  "Prima la diagnosi, poi la festa": "Diagnosis first, party second",
  "la musica viene riprodotta dal player YouTube dentro IMVU, non scaricata né ritrasmessa.":
    "music is played by the YouTube player inside IMVU; it is not downloaded or rebroadcast.",
  "playlist e brani possono essere collegati come riferimento; l’audio Spotify non può essere catturato o ritrasmesso.":
    "playlists and tracks can be linked as a reference; Spotify audio cannot be captured or rebroadcast.",
  "per file tuoi o con licenza puoi trasmettere dal browser tramite il relay incluso.":
    "for your own or licensed files, you can broadcast from the browser through the included relay.",
  "YouTube in Live Room": "YouTube in a Live Room",
  "Modalità gratuita consigliata. La console crea uno script Lua con coda, richieste e comandi chat.":
    "Recommended free mode. The console creates a Lua script with a queue, requests, and chat commands.",
  "Prepara lo script": "Prepare the script",
  "Playlist Spotify collegata": "Linked Spotify playlist",
  "Apri la playlist nella console, usala come scaletta e abbina i brani a video YouTube riproducibili.":
    "Open the playlist in the console, use it as your setlist, and match tracks to playable YouTube videos.",
  "Collega Spotify": "Link Spotify",
  "Radio diretta": "Direct radio",
  "Usa uno stream HTTPS esistente oppure trasmetti microfono e file locali con il relay open source.":
    "Use an existing HTTPS stream or broadcast your microphone and local files with the open-source relay.",
  "Configura la radio": "Set up radio",
  "Console DJ": "DJ console",
  "Coda YouTube": "YouTube queue",
  "Aggiungi video singoli o importa una playlist. La durata serve allo script per passare al brano successivo.":
    "Add individual videos or import a playlist. Duration lets the script move to the next track.",
  "Aggiungi un video": "Add a video",
  "Link YouTube": "YouTube link",
  "Titolo": "Title",
  "facoltativo": "optional",
  "Durata": "Duration",
  "Aggiungi alla coda": "Add to queue",
  "Se non conosci la durata, riproduci l’anteprima: la console la leggerà dal player.":
    "If you do not know the duration, play the preview: the console will read it from the player.",
  "Importa una playlist YouTube": "Import a YouTube playlist",
  "Link playlist": "Playlist link",
  "Chiave YouTube Data API": "YouTube Data API key",
  "facoltativa, resta nel browser": "optional, stays in your browser",
  "Importa playlist": "Import playlist",
  "Senza chiave puoi aggiungere i video uno alla volta. La chiave non viene inviata a questo sito: GitHub Pages è statico.":
    "Without a key, you can add videos one at a time. The key is not sent to this site: GitHub Pages is static.",
  "Condividi o salva la scaletta": "Share or save the setlist",
  "Copia link scaletta": "Copy setlist link",
  "Esporta JSON": "Export JSON",
  "Importa JSON": "Import JSON",
  "Svuota": "Clear",
  "Anteprima locale": "Local preview",
  "Nessun brano selezionato": "No track selected",
  "0 brani": "0 tracks",
  "Aggiungi un video per vedere l’anteprima.": "Add a video to see the preview.",
  "Precedente": "Previous",
  "Riproduci": "Play",
  "Pausa": "Pause",
  "Successivo": "Next",
  "L’anteprima suona solo nel tuo browser. In IMVU sarà lo script a comandare lo schermo della stanza.":
    "The preview plays only in your browser. In IMVU, the script will control the room screen.",
  "Scaletta": "Setlist",
  "La coda è vuota. Un silenzio molto elegante, ma poco ballabile.":
    "The queue is empty. Very elegant silence, but not much to dance to.",
  "Scaletta di riferimento": "Reference setlist",
  "Collega una playlist Spotify": "Link a Spotify playlist",
  "Spotify resta dentro il suo player ufficiale. Da qui puoi consultare la playlist e cercare su YouTube il brano da mettere in coda.":
    "Spotify stays inside its official player. From here, you can browse the playlist and search YouTube for the track to queue.",
  "Link Spotify": "Spotify link",
  "Playlist, album o brano": "Playlist, album, or track",
  "Mostra nella console": "Show in console",
  "Perché non si ritrasmette?": "Why is it not rebroadcast?",
  "Spotify vieta il broadcasting verso più ascoltatori e non espone l’audio grezzo al browser. Questo strumento non aggira DRM o condizioni d’uso.":
    "Spotify prohibits broadcasting to multiple listeners and does not expose raw audio to the browser. This tool does not bypass DRM or terms of use.",
  "Brano da abbinare": "Track to match",
  "Cerca su YouTube": "Search YouTube",
  "Usa titolo playlist": "Use playlist title",
  "Apri il risultato giusto, copia il link YouTube e aggiungilo alla coda qui sopra.":
    "Open the right result, copy the YouTube link, and add it to the queue above.",
  "Nessuna playlist collegata": "No playlist linked",
  "Incolla un link Spotify per vedere qui il player ufficiale.":
    "Paste a Spotify link to see the official player here.",
  "Live Room scripting": "Live Room scripting",
  "Genera lo script per IMVU": "Generate the IMVU script",
  "Script Lua": "Lua script",
  "Radio Streaming IMVU": "IMVU Radio Streaming",
  "Serve una Live Room con accesso allo scripting. In modalità decorazione sul Web cerca il pulsante":
    "You need a Live Room with scripting access. In Web decoration mode, look for the",
  "Configurazione stanza": "Room settings",
  "Link della room": "Room link",
  "solo promemoria locale": "local reminder only",
  "PID schermo YouTube": "YouTube screen PID",
  "Etichetta schermo": "Screen label",
  "Materiale / target": "Material / target",
  "Nodo pavimento": "Floor node",
  "Rotazione": "Rotation",
  "CID moderatori autorizzati": "Authorized moderator CIDs",
  "separati da virgola": "comma-separated",
  "Volume iniziale": "Starting volume",
  "Durata richieste": "Request duration",
  "Ripeti la coda": "Repeat queue",
  "Avvia automaticamente": "Start automatically",
  "Accetta": "Accept",
  "PID e posizione sono valori di esempio dalla documentazione IMVU: adattali alla tua stanza. Metti PID 0 se lo schermo è già presente con la stessa etichetta.":
    "PID and position are example values from the IMVU documentation: adapt them to your room. Set PID to 0 if the screen is already present with the same label.",
  "Pronto da incollare in IMVU": "Ready to paste into IMVU",
  "Copia script": "Copy script",
  "Scarica .lua": "Download .lua",
  "Rigenera": "Regenerate",
  "Apri la Live Room in IMVU Web e entra in modalità decorazione.":
    "Open the Live Room in IMVU Web and enter decoration mode.",
  "Premi": "Click",
  ", crea un nuovo room script e incolla il codice.": ", create a new room script, and paste the code.",
  "Salva, avvia lo script e in chat scrivi": "Save, start the script, and type in chat",
  "Gli ospiti possono usare": "Guests can use",
  "e, se attivo,": "and, if enabled,",
  "Stream diretto e DJ dal browser": "Direct stream and browser DJ",
  "IMVU accetta un link audio diretto HTTPS. Host e moderatori lo inseriscono da Media → Radio Streaming.":
    "IMVU accepts a direct HTTPS audio link. Hosts and moderators enter it under Media → Radio Streaming.",
  "Prova uno stream esistente": "Test an existing stream",
  "URL diretto HTTPS": "Direct HTTPS URL",
  "Carica e prova": "Load and test",
  "Copia per IMVU": "Copy for IMVU",
  "Il link deve riprodurre audio da solo nel browser. La pagina web di una radio, di solito, non basta.":
    "The link must play audio by itself in the browser. A radio station web page is usually not enough.",
  "File locali": "Local files",
  "Scegli o trascina file audio": "Choose or drop audio files",
  "MP3, WAV, OGG, M4A e altri formati supportati dal browser":
    "MP3, WAV, OGG, M4A, and other browser-supported formats",
  "Usa soltanto musica tua, libera o per cui hai i diritti di trasmissione pubblica.":
    "Use only your own music, royalty-free music, or music you have public broadcast rights for.",
  "Trasmetti con il relay incluso": "Broadcast with the included relay",
  "GitHub Pages ospita gratis questa console, ma non può fare da server radio. Avvia il relay del repository sul tuo computer o su un host tuo, esponilo in HTTPS e collega qui il browser.":
    "GitHub Pages hosts this console for free, but cannot act as a radio server. Run the repository relay on your computer or your own host, expose it over HTTPS, and connect the browser here.",
  "Indirizzo relay": "Relay address",
  "Token di trasmissione": "Broadcast token",
  "Includi file locali": "Include local files",
  "Includi microfono": "Include microphone",
  "Ascolta i file in locale": "Monitor local files",
  "Vai in onda": "Go live",
  "Ferma": "Stop",
  "Relay non collegato.": "Relay not connected.",
  "Link da incollare in IMVU": "Link to paste into IMVU",
  "Copia link radio": "Copy radio link",
  "La console non cattura audio di sistema, schede YouTube o Spotify. È una scelta precisa: niente scorciatoie contro DRM e condizioni d’uso.":
    "The console does not capture system audio, YouTube tabs, or Spotify. That is deliberate: no shortcuts around DRM or terms of use.",
  "Tre progetti separati": "Three separate projects",
  "Questo è il primo: musica.": "This is the first one: music.",
  "Coda, richieste, YouTube, Spotify come riferimento e radio diretta.":
    "Queue, requests, YouTube, Spotify as a reference, and direct radio.",
  "2 · Controllo chat": "2 · Chat control",
  "Progetto separato, da costruire dopo.": "Separate project, to be built next.",
  "3 · Controllo persone": "3 · People control",
  "Progetto separato, limitato alle tue stanze e a regole trasparenti.":
    "Separate project, limited to your rooms and transparent rules.",
  "IMVU-Live-Music è un progetto indipendente e non è affiliato a IMVU, YouTube o Spotify.":
    "IMVU-Live-Music is an independent project and is not affiliated with IMVU, YouTube, or Spotify.",
  "Usa musica e stream soltanto se ne hai i diritti o una licenza valida.":
    "Use music and streams only if you own the rights or hold a valid license.",
  "Console gratuita per portare musica YouTube, playlist di riferimento Spotify e radio diretta nelle stanze IMVU.":
    "Free console for bringing YouTube music, reference Spotify playlists, and direct radio into IMVU rooms.",
  "Navigazione principale": "Main navigation",
  "Limiti importanti": "Important limitations",
  "Modalità disponibili": "Available modes",
  "Lo recupero da YouTube se lo lasci vuoto": "I will fetch it from YouTube if you leave it blank",
  "Necessaria per leggere tutti i video della playlist": "Required to read every video in the playlist",
  "Artista - Titolo": "Artist - Title",
  "Script Lua generato": "Generated Lua script",
  "https://esempio.com/radio.mp3": "https://example.com/radio.mp3",
  "https://radio.tuodominio.it": "https://radio.yourdomain.com",
  "Lo stesso BROADCAST_TOKEN del relay": "The same BROADCAST_TOKEN as the relay",
  "https://radio.tuodominio.it/radio.mp3": "https://radio.yourdomain.com/radio.mp3",
};

export const messages = {
  trackSingular: { it: "{count} brano", en: "{count} track" },
  trackPlural: { it: "{count} brani", en: "{count} tracks" },
  noTrackSelected: { it: "Nessun brano selezionato", en: "No track selected" },
  selectPlay: { it: "Seleziona e riproduci", en: "Select and play" },
  moveUp: { it: "Sposta su", en: "Move up" },
  moveDown: { it: "Sposta giù", en: "Move down" },
  remove: { it: "Rimuovi", en: "Remove" },
  youtubeTitleError: { it: "YouTube non ha restituito il titolo", en: "YouTube did not return a title" },
  singleVideoError: { it: "Serve un link a un singolo video YouTube.", en: "A link to a single YouTube video is required." },
  videoFallback: { it: "Video YouTube", en: "YouTube video" },
  added: { it: "Aggiunto: {title}", en: "Added: {title}" },
  playlistImportError: {
    it: "Importazione playlist non riuscita. Controlla chiave API e privacy della playlist.",
    en: "Playlist import failed. Check the API key and playlist privacy.",
  },
  playlistIdError: { it: "Non ho trovato l’ID della playlist nel link.", en: "I could not find the playlist ID in that link." },
  playlistApiKeyNeeded: {
    it: "Per importare automaticamente tutti i video serve una chiave YouTube Data API. In alternativa aggiungi i video uno alla volta.",
    en: "A YouTube Data API key is required to import every video automatically. Alternatively, add videos one at a time.",
  },
  importingPlaylist: { it: "Importo la playlist…", en: "Importing playlist…" },
  playlistEmpty: { it: "La playlist non contiene video accessibili.", en: "The playlist contains no accessible videos." },
  importedVideos: { it: "Importati {count} video dalla playlist.", en: "Imported {count} videos from the playlist." },
  queueCleared: { it: "Coda svuotata.", en: "Queue cleared." },
  shareCopied: { it: "Link della scaletta copiato.", en: "Setlist link copied." },
  exported: { it: "Scaletta esportata in JSON.", en: "Setlist exported as JSON." },
  importedTracks: { it: "Importati {count} brani.", en: "Imported {count} tracks." },
  invalidJson: { it: "File JSON non valido.", en: "Invalid JSON file." },
  youtubePlayerLoadError: { it: "Impossibile caricare il player YouTube.", en: "Could not load the YouTube player." },
  previewError: {
    it: "Questo video non è riproducibile nell’anteprima o non consente l’incorporamento.",
    en: "This video cannot be played in the preview or does not allow embedding.",
  },
  addVideoFirst: { it: "Aggiungi prima un video alla coda.", en: "Add a video to the queue first." },
  spotifyInvalid: { it: "Link Spotify non riconosciuto.", en: "Spotify link not recognized." },
  loadingSpotify: { it: "Carico da Spotify…", en: "Loading from Spotify…" },
  spotifyPlayer: { it: "Player Spotify", en: "Spotify player" },
  spotifyConnectedFallback: { it: "Contenuto Spotify collegato", en: "Spotify content linked" },
  spotifyConnected: {
    it: "Playlist Spotify collegata come riferimento. Ora abbina i brani a link YouTube.",
    en: "Spotify playlist linked as a reference. Now match tracks to YouTube links.",
  },
  spotifySearchNeeded: { it: "Scrivi artista e titolo da cercare.", en: "Enter the artist and title to search for." },
  scriptRegenerated: { it: "Script rigenerato con la coda attuale.", en: "Script regenerated with the current queue." },
  scriptCopied: { it: "Script Lua copiato. Ora incollalo nella Live Room.", en: "Lua script copied. Now paste it into the Live Room." },
  scriptDownloaded: { it: "Script Lua scaricato.", en: "Lua script downloaded." },
  directHttpsNeeded: { it: "Per IMVU serve un link diretto HTTPS.", en: "IMVU requires a direct HTTPS link." },
  streamLoaded: {
    it: "Stream caricato. Se lo senti, puoi incollarlo in IMVU Radio Streaming.",
    en: "Stream loaded. If you can hear it, you can paste it into IMVU Radio Streaming.",
  },
  streamFailed: {
    it: "Il browser non riesce a riprodurre questo stream. Controlla che sia un link audio diretto.",
    en: "The browser cannot play this stream. Check that it is a direct audio link.",
  },
  streamUrlFirst: { it: "Inserisci prima il link dello stream.", en: "Enter the stream link first." },
  streamCopied: { it: "Link radio copiato per IMVU.", en: "Radio link copied for IMVU." },
  localFile: { it: "file locale", en: "local file" },
  noAudioFiles: { it: "Non ho trovato file audio validi.", en: "I could not find any valid audio files." },
  addedLocalFiles: { it: "Aggiunti {count} file locali.", en: "Added {count} local files." },
  relayAddressNeeded: { it: "Inserisci l’indirizzo del relay.", en: "Enter the relay address." },
  relayAddressInvalid: { it: "Indirizzo relay non valido.", en: "Invalid relay address." },
  relayProtocol: {
    it: "Il relay deve usare HTTPS/WSS, oppure HTTP/WS solo per prove locali.",
    en: "The relay must use HTTPS/WSS, or HTTP/WS only for local testing.",
  },
  relayConfigureFirst: { it: "Configura prima l’indirizzo del relay.", en: "Configure the relay address first." },
  relayRadioCopied: { it: "Link radio del relay copiato per IMVU.", en: "Relay radio link copied for IMVU." },
  relayTokenNeeded: { it: "Inserisci il token di trasmissione del relay.", en: "Enter the relay broadcast token." },
  selectSource: { it: "Seleziona almeno file locali o microfono.", en: "Select local files, microphone, or both." },
  addLocalOrMic: {
    it: "Aggiungi almeno un file locale oppure attiva il microfono.",
    en: "Add at least one local file or enable the microphone.",
  },
  mediaRecorderUnsupported: {
    it: "Questo browser non supporta MediaRecorder.",
    en: "This browser does not support MediaRecorder.",
  },
  relayNoResponse: { it: "Il relay non risponde.", en: "The relay is not responding." },
  relayConnectionFailed: { it: "Connessione al relay non riuscita.", en: "Could not connect to the relay." },
  onAir: { it: "In onda. In IMVU incolla: {url}", en: "On air. Paste this into IMVU: {url}" },
  relayError: { it: "Errore del relay.", en: "Relay error." },
  relayClosed: { it: "Connessione al relay chiusa.", en: "Relay connection closed." },
  connectingRelay: { it: "Collegamento al relay…", en: "Connecting to relay…" },
  broadcastStopped: { it: "Trasmissione fermata.", en: "Broadcast stopped." },
  relayNotConnected: { it: "Relay non collegato.", en: "Relay not connected." },
  noPlaylistLinked: { it: "Nessuna playlist collegata", en: "No playlist linked" },
};

export function normalizeLanguage(language) {
  return SUPPORTED_LANGUAGES.includes(language) ? language : "it";
}

export function getLanguage() {
  return currentLanguage;
}

export function t(key, variables = {}) {
  const template = messages[key]?.[currentLanguage] || messages[key]?.it || key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(variables[name] ?? ""));
}

function normalized(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function shouldSkipTextNode(node) {
  const parent = node.parentElement;
  return !parent || parent.closest("script, style, textarea, [data-no-translate]");
}

export function applyStaticTranslations(root = document) {
  const walker = document.createTreeWalker(root.body || root, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes.forEach((node) => {
    if (shouldSkipTextNode(node)) return;
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);
    const original = originalText.get(node);
    if (currentLanguage === "it") {
      node.nodeValue = original;
      return;
    }
    const key = normalized(original);
    const translated = staticTranslations[key];
    if (!translated) return;
    const leading = original.match(/^\s*/)?.[0] || "";
    const trailing = original.match(/\s*$/)?.[0] || "";
    node.nodeValue = `${leading}${translated}${trailing}`;
  });

  root.querySelectorAll("[placeholder], [title], [aria-label], meta[name='description']").forEach((element) => {
    if (element.closest("[data-no-translate]")) return;
    if (!originalAttributes.has(element)) originalAttributes.set(element, new Map());
    const stored = originalAttributes.get(element);
    ["placeholder", "title", "aria-label", "content"].forEach((attribute) => {
      if (!element.hasAttribute(attribute)) return;
      if (!stored.has(attribute)) stored.set(attribute, element.getAttribute(attribute));
      const original = stored.get(attribute);
      if (currentLanguage === "it") {
        element.setAttribute(attribute, original);
        return;
      }
      const translated = staticTranslations[normalized(original)];
      if (translated) element.setAttribute(attribute, translated);
    });
  });
}

export function setLanguage(language) {
  currentLanguage = normalizeLanguage(language);
  document.documentElement.lang = currentLanguage;
  document.title = "IMVU-Live-Music";
  applyStaticTranslations();
  document.querySelectorAll("[data-language]").forEach((button) => {
    const active = button.dataset.language === currentLanguage;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  return currentLanguage;
}
