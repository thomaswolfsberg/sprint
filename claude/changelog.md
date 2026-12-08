# Changelog

## 0.1.2 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Så vidt jeg kan se sker der ikke noget når jeg trykker på start under solo med kameraet tændt."
- "Ja, lav version 0.1.2" til spørgsmålet "Skal jeg flytte kamerabilledet ned under knapperne og beskederne?". Aftalt: Kun kamerabilledet flyttes. Intet andet ændres.

**Fundet:** Start virkede, men appens beskeder (status og røde fejltekster, fx "Distance skal være større end 0." og "Vælg en starttype.") stod under kamerabilledet og dermed under skærmkanten. Genskabt i Chrome med Android-visning (Pixel 7); ikke set på Thomas' egen telefon.

**Ændret i koden (ud fra diff'en):**
- `index.html`: kamerabilledet (`div.kamera`) flyttet fra over knapperne til under `#solo-fejl`. Version 0.1.2.
- `sw.js`: cache `sprint-0.1.2`.
- `test/e2e.js`: ny test af rækkefølgen (knapper, status, resultat, fejltekster, kamerabillede) og nyt cache-navn.

**Ikke bestilt:** (tom)

**Test:** 27 af 27 logiktest og 19 af 19 browsertest bestået (Chrome med falsk kamera). Uafhængig kontrol: Mangler: ingen. Ikke bestilt: ingen. Fejl: ingen. Ikke testet på en rigtig telefon.

## 0.1.1 (2026-12-07)

**Bestilt (Thomas' valg):**
- "Fjern den under Solo" (Flyvende start). Aftalt: Under Solo kan kun blokstart, trepunktsstart og stående start vælges. Under Indtast er alle fire der stadig.
- "Ja, hold skærmen tændt". Aftalt: skærmen holdes tændt fra Start, til tiden er stoppet eller afbrudt.
- "Ja, lyd trods lydløs". Aftalt: startsignalet afspilles som medielyd (iOS 17+).

**Ændret i koden (ud fra diff'en):**
- `logik.js`: ny liste `SOLO_STARTTYPER` uden flyvende start.
- `app.js`: Solo-feltet bruger `SOLO_STARTTYPER`. Skærmen holdes tændt ved Start og slippes ved målpassage, Afbryd og fejl ved start af lyd; hentes igen, hvis appen vises igen, mens tiden kører. Lydtypen sættes til medielyd (`playback`), før lyden oprettes.
- `index.html`: version 0.1.1. `sw.js`: cache `sprint-0.1.1`.
- `test/`: test af de tre rettelser og nyt cache-navn.

**Ikke bestilt:** (tom)

**Test:** 27 af 27 logiktest og 18 af 18 browsertest bestået (Chrome med falsk kamera). Skærmlås og lydløs kan ikke prøves i Chrome; der er testet, at appen beder om det. Virkningen på en rigtig iPhone/Android er ikke testet.

## 0.1.0 (2026-12-07)

**Bestilt (Thomas' ord og aftalt):**
- "Til at starte med skal jeg bruge, teste og udvikle appen [...] Appen skal kunne ligge lokalt på min telefon."
- "Desuden er vi nødt til at finde en løsning til at man kan bruge det solo med en telefon."
- Aftalt: iPhone og Android; webapp på hjemmeskærmen via GitHub Pages; pr. løb distance, samlet tid og mellemtider, hastighed i m/s, starttype (blokstart, trepunktsstart, stående start, flyvende start), pause før løbet; enkel liste over passets løb gemt på telefonen; solotidtagning: telefonen ved mål giver startsignal med lyd og stopper tiden med kameraet; solo kun samlet tid, mellemtider indtastes manuelt.

**Ændret i koden (alle filer er nye):**
- `index.html`: tre faner (Solo, Indtast, Passet), version 0.1.0.
- `logik.js`: hastighed, pause, kontrol af indtastning, lagring på telefonen (localStorage, nøgle `sprint.data`), registrering af målpassage.
- `app.js`: solotidtagning (kamera, klartone 3 s før start, høj starttone, tiden stopper ved målpassage, Afbryd), manuel indtastning med mellemtider, passets liste, Nyt pas, offline.
- `style.css`, `manifest.webmanifest`, `sw.js` (cache `sprint-0.1.0`), `icon-192.png`, `icon-512.png`.
- `test/`: logiktest, browsertest med falsk kamera, testvideo-generator.

Nødvendigt for at kravene kan virke (ikke bestilt hver for sig, vurderet nødvendige af den uafhængige kontrol): "Tid til at komme på plads", klartone 3 s før start, Afbryd, Nyt pas, spærretid på 1 s efter start.

**Ikke bestilt:** (tom)

**Test:** 26 af 26 logiktest og 14 af 14 browsertest bestået (Chrome med falsk kamera). Ikke testet på en rigtig telefon og ikke på rigtige data (der findes ingen endnu). Præcisionen af solotidtagningen er ikke målt.
