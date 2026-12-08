# Ventende rettelser

## Ventende
(ingen)

## Senest lavet
- **Version 0.1.2** (2026-12-08): kamerabilledet flyttet ned under knapperne og beskederne. **Start under Solo ser ud til ikke at virke** (2026-12-08). Thomas: "Så vidt jeg kan se sker der ikke noget når jeg trykker på start under solo med kameraet tændt." Fundet: appens beskeder (status og røde fejltekster) står under kamerabilledet og havner under skærmkanten på telefonen. Thomas valgte: "Ja, lav version 0.1.2" til spørgsmålet "Skal jeg flytte kamerabilledet ned under knapperne og beskederne?". Aftalt: Kun kamerabilledet flyttes, så det står under knapperne og beskederne. Intet andet ændres.
- **Version 0.1.1** (2026-12-07): tre rettelser af solotidtagningen:
  - **Fjern "Flyvende start" under Solo** (2026-12-07). Thomas valgte: "Fjern den under Solo". Aftalt: Under Solo kan kun blokstart, trepunktsstart og stående start vælges. Under Indtast er alle fire starttyper der stadig.
  - **Hold skærmen tændt under solotidtagning** (2026-12-07). Thomas valgte: "Ja, hold skærmen tændt". Aftalt: Appen beder telefonen holde skærmen tændt fra Start, til tiden er stoppet eller afbrudt.
  - **Startsignal trods lydløs på iPhone** (2026-12-07). Thomas valgte: "Ja, lyd trods lydløs". Aftalt: Appen beder iPhonen afspille signalet som medielyd (navigator.audioSession.type = "playback", iOS 17+). Musik på telefonen kan blive sat på pause.
- **Version 0.1.0** (2026-12-07): første version af tidtagning.
  Bestilt: (2026-12-07).
  Thomas: "Til at starte med skal jeg bruge, teste og udvikle appen, men senere kan det udvikle sig til et kommercielt produkt. [...] Appen skal kunne ligge lokalt på min telefon."
  Thomas: "Alt hvad der er relevant for sprint træning skal jo være med."
  Thomas: "Desuden er vi nødt til at finde en løsning til at man kan bruge det solo med en telefon. Ellers kan jeg heller ikke teste det selv."
  Aftalt:
  - Skal virke på både iPhone og Android.
  - Webapp, der lægges på hjemmeskærmen og ligger på GitHub Pages i det offentlige repository "sprint".
  - Solotidtagning med én telefon skal med i første version.
  - Pr. løb registreres: distance, samlet tid og mellemtider, hastighed i m/s, starttype (blokstart, trepunktsstart, stående start, flyvende start) og pause før løbet.
  - En enkel liste over passets løb, gemt på telefonen.
  - Solo måler telefonen kun den samlede tid. Mellemtider kan skrives ind manuelt, når der er en træner med stopur.
  - Solometode: telefonen står ved mål, giver startsignal med lyd og stopper tiden med kameraet. Reaktionstid og lydens vej til løberen indgår i tiden.

