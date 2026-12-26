# Guida IMVU-Live-Music

**Lingue:** **Italiano** · [English](GUIDE-IMVU.en.md)

## Lingua

Usa il selettore **IT / EN** in alto nella console. Puoi anche aprirla direttamente in italiano con `?lang=it` o in inglese con `?lang=en`. Lo script Lua generato usa la lingua selezionata per gli annunci in chat.

## Scegli la modalità

| Modalità | Quando usarla | Serve un server? |
| --- | --- | --- |
| YouTube in Live Room | Vuoi coda, richieste e comandi chat | No |
| Playlist Spotify collegata | Vuoi usare Spotify come scaletta di riferimento | No |
| Radio Streaming | Hai uno stream HTTPS o vuoi fare il DJ con file tuoi | Solo per il relay personale |

## YouTube in Live Room

1. Crea la coda nella console.
2. Controlla titolo e durata di ogni video.
3. Configura PID, etichetta e posizione dello schermo.
4. Inserisci i CID dei moderatori che potranno usare i comandi di controllo.
5. Copia lo script Lua.
6. In IMVU Web, apri la Live Room in modalità decorazione e premi `</>`.
7. Crea un nuovo room script, incolla il codice, salva e avvia.
8. In chat usa `!play`.

### Comandi

| Comando | Chi può usarlo | Effetto |
| --- | --- | --- |
| `!music` | Tutti | Mostra l’aiuto |
| `!queue` | Tutti | Mostra la coda |
| `!request <link YouTube>` | Tutti, se attivo | Aggiunge una richiesta |
| `!play` | Host e CID autorizzati | Avvia o riprende |
| `!pause` | Host e CID autorizzati | Mette in pausa |
| `!next` | Host e CID autorizzati | Brano successivo |
| `!stop` | Host e CID autorizzati | Ferma la musica |
| `!volume 0-100` | Host e CID autorizzati | Cambia volume |

### Se lo schermo non compare

- Verifica che la stanza sia una Live Room.
- Verifica che il tuo account abbia accesso allo scripting: cerca `</>` in modalità decorazione.
- Controlla PID, nodo e coordinate.
- Se lo schermo è già nella stanza, imposta PID `0` e usa la sua etichetta nella console.
- Alcuni video non sono incorporabili: prova un altro video.

## Spotify come scaletta

1. Incolla il link di playlist, album o brano nella sezione Spotify.
2. Consulta il player ufficiale nella console.
3. Scrivi artista e titolo nel campo di abbinamento.
4. Cerca il brano su YouTube.
5. Copia il link del video scelto e aggiungilo alla coda.

L’audio Spotify non viene inviato a IMVU: resta nel player Spotify del browser.

## Radio Streaming

1. Prepara un link audio diretto HTTPS.
2. Provalo nella console.
3. In IMVU apri **Media → Radio Streaming**.
4. Incolla il link e premi **Load**.
5. Premi **Play** se necessario.

Solo host e moderatori possono avviare, fermare o cambiare la stazione.

## Relay personale

Il relay riceve dal browser file locali e microfono, li converte con FFmpeg e produce `/radio.mp3`.

Non cattura audio di sistema e non ritrasmette YouTube o Spotify. Usalo soltanto con contenuti per cui hai i diritti necessari.
