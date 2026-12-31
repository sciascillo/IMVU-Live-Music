# IMVU-Live-Music

**Lingue:** **Italiano** · [English](README.en.md)

[![Apri la console](https://img.shields.io/badge/Apri_la_console-IMVU--Live--Music-ff315f?style=for-the-badge)](https://sciascillo.github.io/IMVU-Live-Music/)

Console gratuita e open source per portare musica nelle stanze IMVU dal browser. Interfaccia, messaggi e script Lua generato sono disponibili in **italiano e inglese**: usa il selettore IT/EN oppure apri la console con `?lang=it` / `?lang=en`.

È il **primo di tre progetti separati**:

1. **IMVU-Live-Music** — musica nelle stanze.
2. Controllo chat — progetto separato, da costruire successivamente.
3. Controllo persone — progetto separato, limitato alle proprie stanze e a regole trasparenti.

## Cosa fa

### 1. YouTube in una Live Room

- Crea una coda di video YouTube dal browser.
- Recupera automaticamente il titolo dei video.
- Importa una playlist YouTube usando una chiave YouTube Data API facoltativa.
- Condivide la scaletta tramite link, JSON o salvataggio locale.
- Genera uno script Lua per il sistema ufficiale di scripting delle Live Room IMVU.
- Lo script supporta:
  - `!play`
  - `!pause`
  - `!next`
  - `!stop`
  - `!queue`
  - `!volume 0-100`
  - `!request <link YouTube>`
- Host e moderatori autorizzati tramite CID controllano la riproduzione.
- La coda può ripetersi e passare automaticamente al brano successivo usando la durata impostata.

La musica viene riprodotta dal player YouTube incorporato nello schermo della stanza. Il progetto **non scarica, estrae o ritrasmette** audio YouTube.

### 2. Playlist Spotify collegata

- Mostra playlist, album e brani Spotify nel player ufficiale incorporato.
- Usa Spotify come scaletta di riferimento.
- Aiuta a cercare su YouTube il brano corrispondente da aggiungere alla coda della room.

Spotify non consente di usare la sua piattaforma per broadcasting verso più ascoltatori e non espone l’audio grezzo al browser. Per questo motivo IMVU-Live-Music **non cattura e non ritrasmette audio Spotify** e non aggira DRM o condizioni d’uso.

### 3. Radio diretta per IMVU

- Prova un URL audio diretto HTTPS e copialo nella funzione **Radio Streaming** di IMVU.
- Carica file audio locali e crea una playlist nel browser.
- Trasmetti file locali e microfono tramite il relay incluso in `server/`.
- Il relay converte l’audio del browser in uno stream MP3 continuo:
  - `https://tuo-relay.example/radio.mp3`
- Quel link può essere incollato in IMVU da host o moderatori.

GitHub Pages ospita gratuitamente la console statica, ma non può eseguire il relay. Il relay va avviato sul proprio computer, su un VPS o su un altro host controllato dall’utente ed esposto tramite HTTPS.

## Uso rapido: YouTube in Live Room

1. Apri la [console](https://sciascillo.github.io/IMVU-Live-Music/).
2. Aggiungi i video YouTube alla coda e controlla le durate.
3. Nella sezione IMVU configura schermo, posizione e CID dei moderatori.
4. Copia o scarica lo script Lua generato.
5. In IMVU Web apri la Live Room in modalità decorazione.
6. Premi il pulsante `</>`, crea un nuovo room script e incolla il codice.
7. Salva, avvia lo script e scrivi `!play` nella chat della stanza.

Lo scripting delle Live Room è una funzione IMVU in alpha e richiede accesso idoneo/VIP. Se non vedi il pulsante `</>`, il tuo account o la stanza potrebbero non essere abilitati.

## Uso rapido: Radio Streaming

1. Prepara un URL audio diretto HTTPS, per esempio il `/radio.mp3` del relay.
2. Entra nella stanza IMVU come host o moderatore.
3. Apri **Media** e attiva **Radio Streaming**.
4. Incolla l’URL e premi **Load**.
5. Se lo stream risulta Off Air, premi **Play**.

In IMVU Classic usa invece il pulsante **Radio**. Per Classic è consigliato uno stream MP3.

## Avviare il relay

Requisiti:

- Node.js 20 o successivo
- FFmpeg installato e disponibile nel `PATH`

```bash
cd server
npm install
BROADCAST_TOKEN="scegli-un-token-lungo-e-segreto" npm start
```

Il relay ascolta sulla porta `8080`:

- `GET /health` — stato del relay
- `GET /radio.mp3` — stream MP3 da usare in IMVU
- `WS /broadcast` — connessione del browser DJ

Per usarlo da IMVU deve essere raggiungibile tramite un indirizzo pubblico HTTPS, per esempio tramite reverse proxy o tunnel. Non pubblicare il token e non inserirlo nel repository.

Con Docker:

```bash
cd server
docker build -t imvu-live-music-relay .
docker run --rm -p 8080:8080 \
  -e BROADCAST_TOKEN="scegli-un-token-lungo-e-segreto" \
  imvu-live-music-relay
```

## Sviluppo locale

La console non richiede build:

```bash
python3 -m http.server 8000
```

Poi apri `http://localhost:8000`.

Test delle funzioni principali:

```bash
node --test tests/*.test.mjs
node --check app.js
node --check i18n.js
node --check lib.js
node --check server/relay.mjs
```

## Struttura

```text
.
├── index.html          # Console web
├── styles.css          # Interfaccia
├── app.js              # Logica browser
├── i18n.js             # Traduzioni interfaccia italiano/inglese
├── lib.js              # Parser e generatore Lua
├── README.md           # Documentazione italiana
├── README.en.md        # Documentazione inglese
├── server/
│   ├── relay.mjs       # Relay WebSocket -> MP3
│   ├── package.json
│   └── Dockerfile
├── tests/
│   └── lib.test.mjs
└── docs/
    ├── GUIDA-IMVU.md
    └── GUIDE-IMVU.en.md
```

## Limiti e responsabilità

- IMVU-Live-Music è un progetto indipendente e non è affiliato a IMVU, YouTube o Spotify.
- Alcuni video YouTube non consentono l’incorporamento o possono essere bloccati per licenza, area geografica o dispositivo.
- La durata dei brani deve essere corretta perché lo script possa avanzare automaticamente.
- Trasmetti tramite radio soltanto musica tua, libera o coperta da una licenza valida per la trasmissione pubblica.
- Non usare il progetto per spam, molestie, sorveglianza o aggiramento delle regole delle piattaforme.

## Licenza

MIT. Vedi [LICENSE](LICENSE).

[![🥟 Buy me a Panzerotto](https://img.shields.io/badge/%F0%9F%A5%9F_Buy_me_a_Panzerotto-ff315f?style=for-the-badge)](https://buymeacoffee.com/sciascillo)
