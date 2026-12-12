# Læs først: Sprint

App til sprinttræning: tidtagning, træningsplanlægning og logbog, bygget i trin. Første trin er tidtagning. Appen er en webapp, der lægges på hjemmeskærmen (iPhone og Android) og ligger på GitHub Pages i det offentlige repository "sprint". Data gemmes lokalt på telefonen (localStorage, nøgle `sprint.data`). Backup: ikke aftalt endnu.

## De vigtigste regler
(Se skill'en "kontrolleret-aendring".)
- Ét spørgsmål ad gangen til Thomas.
- Versionen står i `index.html` og i cache-navnet i `sw.js`.

## Filer (den fulde liste – lige nu 15 filer)
- `index.html` – siden med fanerne (Solo, Indtast, Passet, Indstillinger, Program).
- `style.css` – udseende.
- `logik.js` – beregninger, kontrol, lagring, målpassage og forslag til sprintprogram.
- `app.js` – brugerflade, kamera, lyd og tidtagning.
- `manifest.webmanifest` – gør det muligt at lægge appen på hjemmeskærmen.
- `sw.js` – offline-cache.
- `icon-192.png`, `icon-512.png` – ikoner (binære; SHA-256 i changelog/aflevering).
- `test/logik.test.js` – logiktest.
- `test/e2e.js` – browsertest med falsk kamera.
- `test/lav-testvideo.py` – laver testvideoen til browsertesten.
- `test/opdatering.js` – test af, at en ny version gemmer de nye filer (server med Cache-Control: max-age=600 som GitHub Pages).
- `claude/LÆS-FØRST.md` – denne fil.
- `claude/rettelser.md` – ventende og senest lavede rettelser.
- `claude/changelog.md` – changelog.
Kommer der en fil til eller fra, opdateres listen i samme omgang.

## Test
1. `node test/logik.test.js`
2. `python3 test/lav-testvideo.py /tmp/testvideo.y4m`, start en lokal webserver i mappen, og kør `node test/e2e.js http://localhost:<port>/ /tmp/testvideo.y4m` (kræver Playwright og Chrome).
3. `node test/opdatering.js` (kræver Playwright).

## Upload (Thomas' trin)
Ikke aftalt endnu.

## Datamodel i korte træk
Løb (nøgle `sprint.data`): `{ version: 1, pas: [ { id, start, loeb: [ { id, tidspunkt, distance, tid, mellemtider: [ { distance, tid } ], starttype, pauseSek, tilloeb?, sprinttype } ] } ] }`
- `tilloeb` (m) kun ved flyvende start (fra 0.2.0).
- `sprinttype` (fra 0.2.0): `{ type, ... }`, hvor type er almindelig, bakke, nedad, slaede, modstand, assisteret, vest eller kurve. Felter: `haeldning` (grader, negativ ved nedad), `kg`, `underlag`, `kropsvaegt`, `hjaelpemiddel`, `bane`, `radius`, `retning`. Løb fra før 0.2.0 har ingen sprinttype og vises som Almindelig.

Indstillinger (nøgle `sprint.indstillinger`, fra 0.2.0): `{ sprinttype }` – gælder for alle nye løb, til den ændres.

Programforslag (nøgle `sprint.program`, fra 0.4.0): `{ valg: { niveau, fokus, periode, dage, udstyr: { slaede, bakke, blok, bane }, konkurrencedato? }, lavet: 'ÅÅÅÅ-MM-DD', uger: [ { nr, overskrift, let, pas: [ { dag, type: haard|tempo|teknik, titel, opvarmning?, dele: [ { oevelse, distance, gentagelser, serier?, tilloeb?, pause?, seriePause?, intensitet?, starttype?, belastning?, fokus? } ] } ] } ] }` – det seneste forslag; erstattes, når der laves et nyt.
