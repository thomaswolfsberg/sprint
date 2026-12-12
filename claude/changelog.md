# Changelog

## 0.4.0 (2026-12-12)

**Bestilt (Thomas' ord og valg):**
- "Kunne man tilføje en funktion der forslår et sprint træning program?" / "Jeg mener at anbefalinger skal bygge på evidens." (ingen kilder i appen) / "Lad os starte med den funktion".
- "Ja, alle 12" (principperne), "Ja, som foreslået" (fem oplysninger og plan for 4 uger).
- Om Nordic hamstring: "Det virker underligt at have en styrke øvelse med lige pludselig". "Jeg kunne godt tænke mig det kun var reel sprint træning i appen. Det vil f.eks. give mere mening hvis der var sprint tekniktræning."
- "Skal vi bygge det vi allerede har gennem gået først?"

**Ændret i koden (ud fra diff'en):**
- `index.html`: ny fane "Program" med niveau, fokus, periode, konkurrencedato (kun ved nedtrapning), træningsdage pr. uge, udstyr (slæde, bakke, startblok, bane eller anden lang, flad strækning), knappen "Lav forslag", fejlliste og plan. Version 0.4.0.
- `logik.js`: tal for de tre niveauer, ugeplan for 2-6 dage (2 eller 3 hårde pas, mindst 48 t imellem), hårde pas efter fokus, tempo- og teknikpas på de lette dage (skifter fra uge til uge), teknikøvelser med ydre fokuspunkt, kontrol af valgene, uge 1-3 med stigende volumen inden for intervallerne, let uge 4 (30-50 % mindre end uge 3, mål 40 %), nedtrapning fra i dag til konkurrencedagen (højst 3 uger, 40-60 % mindre end uge 3, kun pas før konkurrencedagen, med dato), intet over 60 m uden bane, modstand kun i forberedelse og kun med slæde/bakke, lagring under nøglen `sprint.program`.
- `app.js`: fanen Program: udfylder valg, laver og viser planen, gemmer den og viser det gemte forslag ved start. Besked, hvis der ingen træningsdage er før konkurrencen.
- `style.css`: nye klasser til afkrydsning og planens kort. `sw.js`: cache `sprint-0.4.0`.
- `test/logik.test.js`: 18 nye test af programmet. `test/e2e.js`: fem faner, test af fanen Program, cache 0.4.0.
- `claude/LÆS-FØRST.md`: fanerne og datamodellen for `sprint.program`.

**Ikke bestilt:** (tom)

**Test:** logik 63 bestået, ende-til-ende 113 OK, opdatering bestået. Ikke testet på Thomas' egne data (ingen backup; funktionen bruger en ny nøgle og rører ikke løb og indstillinger).

**Uafhængig kontrol (3 runder):** 1. runde fandt: volumen over intervallerne ved afrunding, elite flyvende 30 + 40 m uden bane, nedtrapning uden for 40-60 %, pas på/efter konkurrencedagen, "15-30 %" ikke bestilt, kropsrettede fokuspunkter, teknik uden intensitet. 2. runde fandt: volumen steg ikke hver uge, teknik uden % af topfart, tom uge ved nedtrapning. 3. runde: Mangler ingen, Ikke bestilt ingen, Fejl ingen; bemærkning om at felterne blev sat tilbage ved faneskift (rettet: det gemte forslag vises kun ved start). Alt rettet.

**Kendte begrænsninger:** I få kombinationer står volumen stille en uge, fordi der kun er 1-2 mulige antal i intervallet (fx elite tempo med bane 6 × 300 m alle tre uger). Begynder specifik hastighedsudholdenhed (2-3 gentagelser) kan ikke ramme 40-60 % ved nedtrapning.

## 0.3.4 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Lav et lignende ikon". Claudes eget forslag: "Nej, der skal rettes".
- "Brug det vedhæftede" / "Det er fordi jeg har købt det. Kom videre."

**Ændret i koden (ud fra diff'en):**
- `icon-192.png`, `icon-512.png`: Thomas' billede nedskaleret (PIL, LANCZOS), uden beskæring. SHA-256: icon-192 c186b6e7…, icon-512 72594473…; kildebillede 0504aa31….
- `index.html`: version 0.3.4. `sw.js`: cache `sprint-0.3.4`. `test/e2e.js`: cachetesten tjekker 0.3.4.

**Ikke bestilt:** (tom)

**Test:** logik 45 bestået, ende-til-ende 106 OK, opdatering bestået.

**Uafhængig kontrol:** Ikonerne er rene nedskaleringer (pixelforskel 0,0 mod egen nedskalering af kilden); filnavne uændrede. Fundet: rettelser.md og changelog manglede 0.3.4 (rettet). Ikke bestilt: ingen. Fejl i appen: ingen.

## 0.3.3 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Når jeg er på solo siden kan jeg scrolle lidt op og ned i appen fordi den lige præcis er større end skærmen. Det virker unødvendigt."
- "Ja, byg 0.3.3" til de tre punkter:
  1. De tre knapper står altid på én række og er lige brede. Er en tekst for lang, deler den sig på to linjer inde i knappen.
  2. Kamerabilledet fylder den plads, der er tilbage, så Solo-siden aldrig bliver højere end skærmen. Billedet bliver derfor lidt lavere end nu. Det har stadig fuld bredde, og den røde streg står midt i.
  3. De andre sider er uændrede.

**Ændret i koden (ud fra diff'en):**
- `index.html`: felterne over kameraet på Solo er samlet i `<div class="solo-top">` (så afstandene er uændrede). Version 0.3.3.
- `style.css`: når Solo er åben, fylder siden præcis skærmhøjden, og kamerabilledet tager resten af højden (reglerne gælder kun, når Solo er åben). Solo-knapperne står på én række, lige brede, med mindre vandret polstring (.4rem), så teksten højst deler sig på to linjer.
- `sw.js`: cache `sprint-0.3.3`.
- `app.js`: uændret.
- `test/e2e.js`: test af sidehøjde, knaprække og kamerahøjde ved 411x914, 411x870 og 393x851; versionen i cachetesten er 0.3.3.

**Ikke bestilt:** (tom)

**Målt kamerahøjde (før 284 px):** 411x914: 267 px. 411x870: 223 px. 393x851: 169 px (før 271).

**Test:** logik 45 bestået, ende-til-ende 106 OK, opdatering bestået.

**Uafhængig kontrol:** 1. runde: mindstehøjde 120 px på kameraet var ikke bestilt (fjernet); uden `:has()` mistede kameraet sit 4:3-forhold (rettet). 2. runde: felterne over kameraet rykkede fra hinanden (rettet med `solo-top`). 3. runde: Mangler: ingen. Ikke bestilt: ingen. Fejl: ingen.

## 0.3.2 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Knappen hvor man fastlåser målingen skal også følge tallenes retning. Ellers er den svær at ramme."
- "Ja, byg 0.3.2" til de fem punkter:
  1. "Brug" flyttes fra rækken ved "Mål hældning" og står i stedet lige til højre for tallet, langs den grønne stang.
  2. Knappen er drejet på samme måde som tallet, så du kan læse den fra telefonens højre side.
  3. Knappen er lige så lang som stangen, så den er nem at ramme.
  4. Den vises kun, mens du måler, og kan først trykkes, når den første måling er kommet. Når du trykker på den, gemmes hældningen som nu, og stangen, tallet og knappen forsvinder.
  5. "Mål hældning" bliver stående, hvor den står nu. Resten er uændret.

**Ændret i koden (ud fra diff'en):**
- `index.html`: "Brug" fjernet fra knaprækken og lagt i vaterpasset lige efter tallet (ny boks `vp-side`). Version 0.3.2.
- `style.css`: `vp-side` holder tal og knap til højre for røret; tallet står samme sted som før. `vp-brug` er 300 px høj og drejet som tallet.
- `sw.js`: cache `sprint-0.3.2`.
- `app.js`: uændret.
- `test/e2e.js`: 7 nye test af knappens plads, længde, drejning og låsning; versionen i cachetesten er 0.3.2.

**Ikke bestilt:** (tom)

**Test:** logik 45 bestået, ende-til-ende 94 OK, opdatering bestået.

**Uafhængig kontrol:** Mangler: ingen. Ikke bestilt: ingen. Fejl: ingen. Knappen kan være på en 360 px bred skærm (højre kant ca. x = 295).

## 0.3.1 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Jeg mener at jeg lægger jo telefon ned på siden, men det jeg skal aflæse står den vej."
- "Du har ret. Sådan her ser det ud. Tallene kunne følge den grønne."
- "Byg, jeg står ved højre side" til de tre punkter:
  1. Mens du måler, står "Hældning: 5,1° (8,9 %)" lige ved siden af den grønne stang og ikke under den.
  2. Teksten er drejet 90° og løber langs stangen, så du kan læse den lige på, når du står ved siden af telefonen (højre side).
  3. Boblen og stangen er uændrede. Når du trykker "Brug", forsvinder begge dele som nu. Beskeder som "Telefonen giver ingen målinger …" står vandret som nu.

**Ændret i koden (ud fra diff'en):**
- `index.html`: nyt felt `vp-tal` ved siden af røret inde i vaterpasset. Version 0.3.1.
- `app.js`: hældningstallet og "Måler …" skrives i `vp-tal` i stedet for under røret; feltet under røret tømmes ved start. Fejlbeskeder skrives som før.
- `style.css`: `vp-tal` står til højre for røret, drejet, så det læses nedefra og op; røret står stadig midt på skærmen.
- `sw.js`: cache `sprint-0.3.1`.
- `test/e2e.js`: test af tallets plads, drejning og rørets midte; versionen i cachetesten er 0.3.1.

**Ikke bestilt:** (tom)

**Test:** logik 45 bestået, ende-til-ende 87 OK, opdatering bestået.

**Uafhængig kontrol:** Første kontrol fandt, at røret var rykket ca. 40 px fra midten (rettet). Genkontrol: Mangler: ingen. Ikke bestilt: ingen. Fejl: ingen.

## 0.3.0 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Kunne man give vaterpas funktionen en udvidelse så man kan se hældning grafisk som et vaterpas?"
- "Ja, byg 0.3.0" til de fem punkter:
  1. Når du trykker "Mål hældning", vises et vaterpas lige under knapperne: et aflangt rør med en boble, som flytter sig, når hældningen ændrer sig. Gradtallet og procenten står under røret, som nu.
  2. Røret står på langs af skærmen (fra top til bund), fordi telefonen skal ligge med den lange side i løberetningen. Så flytter boblen sig i samme retning som hældningen, ligesom på et rigtigt vaterpas.
  3. Boblen søger mod den højeste ende, som på et rigtigt vaterpas. Ligger telefonen fladt, står boblen i midten mellem to streger.
  4. Røret har en mærkestreg for hver 5° og går op til 20° i hver retning. Er hældningen større, bliver boblen stående i enden.
  5. Med "Brug" gemmes hældningen som nu, og vaterpasset forsvinder igen. Resten er uændret.

**Ændret i koden (ud fra diff'en):**
- `index.html`: vaterpas (rør og boble) lige under knapperne "Mål hældning" og "Brug", over gradtallet. Skjult, indtil der måles. Version 0.3.0.
- `app.js`: mærkestreger for ±5, 10, 15 og 20° og to streger om midten tegnes ved start. Hver måling flytter boblen efter gennemsnittet af de seneste 10 målinger med fortegn (toppen af telefonen højest = boblen mod toppen). Boblen holdes ved ±20°. Vaterpasset vises ved "Mål hældning" (boblen først ved første måling) og skjules, når målingen stopper (Brug, ingen målinger efter 3 s, fanen skiftes, anden sprinttype).
- `style.css`: udseende for rør, streger og boble.
- `sw.js`: cache `sprint-0.3.0`.
- `test/e2e.js`: 11 nye test af vaterpasset; versionen i cachetesten er 0.3.0.

**Ikke bestilt:** (tom)

**Test:** logik 45 bestået, ende-til-ende 83 OK, opdatering bestået.

**Uafhængig kontrol:** Mangler: ingen. Ikke bestilt: ingen. Fejl: ingen.

## 0.2.0 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Jeg kunne godt tænke mig en mulighed for at bakke sprint. Måske kunne man bygge en lever funktion til at måle graden af incline."
- "Vi skal også overveje om der er andre sprint typer vi skal have med."
- "Jeg tænker alle. Men jeg tænker det skal være i en slags indstillinger. Sådan at man ikke skal vælge det hver gang."
- "Ja, byg 0.2.0" til de syv punkter i rettelser.md.

**Ændret i koden (ud fra diff'en):**
- `index.html`: ny fane "Indstillinger" med sprinttype, felter pr. type og vaterpas. Linje med sprinttypen under Solo og Indtast. Felt til tilløbsdistance under Indtast. Version 0.2.0.
- `logik.js`: sprinttyper, kontrol og kort beskrivelse af sprinttypen, omregning fra grader til procent, indstillinger gemt under nøglen `sprint.indstillinger`. Hvert løb gemmer sprinttype og evt. tilløb. Flyvende start kræver tilløbsdistance.
- `app.js`: Indstillinger-fanen (viser kun felterne til den valgte type, gemmer), vaterpas (bevægelsessensor, tilladelse på iPhone, Brug gemmer), linjen med sprinttypen, tilløb under Indtast, kolonnen Type og tilløb under Passet.
- `style.css`: mindre sidepolstring i navigationen, så fire faner kan være der; stil til linjen med sprinttypen.
- `sw.js`: cache `sprint-0.2.0`.
- `test/`: 18 nye logiktest og test af Indstillinger, vaterpas, Indtast med tilløb og Passet.
- `claude/LÆS-FØRST.md`: datamodellen.

**Valg, der ikke stod i kravene:** hældning skal være mellem 0 og 45 grader; bane skal være et helt tal; vaterpasset viser gennemsnittet af de seneste 10 målinger; tilløbsdistance skal udfyldes ved flyvende start; tilløbet vises i Passet som "Flyvende start (20 m tilløb)"; mindre sidepolstring i navigationen.

**Ikke bestilt:** (tom ud over valgene ovenfor)

**Test:** 45 af 45 logiktest, 72 af 72 browsertest og 4 af 4 opdateringstest bestået. Gamle løb uden sprinttype vises som "Almindelig". Uafhængig kontrol (to runder): første runde fandt, at Brug ikke gemte, at der stod "stigning" ved nedadbakke, og at linjen havde en ramme, der ikke var bestilt. Alt er rettet. Anden runde: Mangler: ingen. Ikke bestilt: kun valgene ovenfor. Fejl: ingen. Vaterpasset er ikke afprøvet på en rigtig telefon eller mod en kendt hældning.

## 0.1.7 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Det virker fint. Jeg kunne godt tænke mig at tænd kamera knappen bliver til en sluk kamera knap når kameraet er tændt. Og popup beskeden skal have et bedre grafisk udtryk og en ok knap til at rydde den."
- "Ja, byg 0.1.7" til de seks punkter i rettelser.md.

**Ændret i koden (ud fra diff'en):**
- `app.js`: kameraknappen hedder "Sluk kamera", når kameraet er tændt, og slukker det ved tryk (Start låses med "Tænd kameraet først"). Kameraknappen er låst, mens tiden kører. Vinduet har overskrift ("Resultat", "Afbrudt", "Fejl"), farvet stribe og lukkes kun med OK. Resultatet viser tiden stort, m/s under og "Løbet er gemt i passet.".
- `index.html`: vinduet har overskrift, indhold og OK-knap. Version 0.1.7.
- `style.css`: nyt udseende på vinduet (mørkere baggrund, gråt kort med runde hjørner, grøn/grå/rød stribe, stor tid).
- `sw.js`: cache `sprint-0.1.7`.
- `test/e2e.js`: test af kameraknappen, låsning under løb, vinduets overskrift, farve, skriftstørrelser og at kun OK lukker det.

**Bemærkning:** Teksten i "Afbrudt"-vinduet er uændret ("Afbrudt. Løbet er ikke gemt."), så ordet "Afbrudt" står både i overskriften og i teksten.

**Ikke bestilt:** (tom)

**Test:** 27 af 27 logiktest, 52 af 52 browsertest og 4 af 4 opdateringstest bestået. Uafhængig kontrol: Mangler: ingen. Ikke bestilt: ingen. Fejl: ingen. Ikke testet på en rigtig telefon.

## 0.1.6 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Jeg kan ikke lide løsningen med dropdown menuen som den er nu. Lad os arbejde på en anden løsning til fejlbeskeder"
- "Så er det som et krav om udfyldelse før man kan trykke start, i stedet for fejl beskeder."
- "Ja beskeder og rullegardin skal fjernes. [...] Jeg forslår beskeden kameraet er tændt fjernes da man kan se at kameraet er tændt. Resultatet bliver til en popup besked midt på skærmen man skal trykke væk."
- "Ja, byg 0.1.6" til de seks punkter i rettelser.md.

**Ændret i koden (ud fra diff'en):**
- `app.js`: Start er låst, til alt er i orden, og knappen viser det første, der mangler ("Tænd kameraet først", "Udfyld distance", "Vælg starttype", "Ret pausen", "Ret tid til at komme på plads"). Teksten opdateres ved hver ændring i felterne. Pop op fra toppen, fanen "Beskeder" og "Kameraet er tændt" fjernet. Resultat, "Afbrudt …" og fejl med kamera eller lyd vises i et vindue midt på skærmen, der lukkes ved tryk.
- `index.html`: fanen og pop op'en erstattet af vinduet. Version 0.1.6.
- `style.css`: regler for fanen og pop op'en erstattet af regler for vinduet.
- `sw.js`: cache `sprint-0.1.6`.
- `test/e2e.js`: test af låst Start med alle fem tekster, vinduet og de fjernede elementer.

**Ikke bestilt:** (tom)

**Test:** 27 af 27 logiktest, 42 af 42 browsertest og 4 af 4 opdateringstest bestået. Uafhængig kontrol: Mangler: ingen. Ikke bestilt: ingen. Fejl: ingen, der bryder et krav. Den nævnte to små huller fra tidligere versioner (se rettelser.md, mulige rettelser). Ikke testet på en rigtig telefon.

## 0.1.5 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Det virker ikke til at den nyeste version er aktiv"
- "Ja, lav version 0.1.5" til: "Skal jeg rette, så appen altid henter de nye filer ved en ny version?" Aftalt: Kun måden, appen henter filer på ved en ny version, rettes.

**Fundet:** Ved en ny version hentede `sw.js` filerne gennem telefonens egen cache, hvor GitHub Pages lader filer ligge i op til 10 minutter (Cache-Control: max-age=600). Gamle filer kunne derfor blive gemt som den nye version. Fejlen har været der siden 0.1.0. Genskabt i test (se nedenfor); ikke set direkte på Thomas' telefon.

**Ændret i koden (ud fra diff'en):**
- `sw.js`: filerne hentes direkte fra serveren ved installation af en ny version (`cache: 'reload'`). Cache `sprint-0.1.5`.
- `index.html`: version 0.1.5.
- `test/opdatering.js` (ny fil): genskaber fejlen med en server, der sender max-age=600. Fejlede før rettelsen, består efter.
- `test/e2e.js`: nyt cache-navn. `claude/LÆS-FØRST.md`: filisten (nu 15 filer) og testtrin 3.

**Ikke bestilt:** (tom)

**Test:** 27 af 27 logiktest, 38 af 38 browsertest og 4 af 4 opdateringstest bestået. Uafhængig kontrol: Mangler: ingen. Ikke bestilt: ingen. Fejl: ingen. Ikke testet på en rigtig telefon.

## 0.1.4 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Det virker fint men hvis man skal kunne trække dropdown menuen ned på.min telefon skal der være mere at trække i. Lige nu kan jeg ikke trække den ned fordi jeg trækker telefonens dropdown menu ned i stedet."
- "Ja, lav version 0.1.4": Bjælken bliver til en lille fane øverst til højre, ca. 1 cm høj, med teksten "Beskeder". Den viser beskederne ved tryk og ved træk nedad. Intet andet ændres.

**Ændret i koden (ud fra diff'en):**
- `index.html`: bjælken har teksten "Beskeder". Version 0.1.4.
- `style.css`: bjælken er nu en fane øverst til højre, 1 cm høj.
- `app.js`: fanen viser de seneste beskeder ved tryk og ved træk nedad (over 20 px).
- `sw.js`: cache `sprint-0.1.4`.
- `test/e2e.js`: test af fanens tekst, højde, placering og træk, og nyt cache-navn.

**Ikke bestilt:** (tom)

**Test:** 27 af 27 logiktest og 38 af 38 browsertest bestået (Chrome med falsk kamera). Træk med fingeren afprøvet i Chrome med Android-visning (Pixel 7). Uafhængig kontrol: én afvigelse (en pil "▾" efter "Beskeder", ikke bestilt) fundet og fjernet. Ikke testet på en rigtig telefon.

## 0.1.3 (2026-12-08)

**Bestilt (Thomas' ord og valg):**
- "Men jeg er ikke udpræget fan af at billedet fra kameraet bliver overskrevet af beskeder og derfor bliver mindre."
- "Hvad med en slags pulldown menu med beseder? Sådan at når beskeden kommer står den kortvarigt som en slags pop up besked hvor pull down menuen kort viser sig selv i toppen af skærmen?"
- "Ja, byg 0.1.3" til de seks punkter i rettelser.md.

**Ændret i koden (ud fra diff'en):**
- `index.html`: kamerabilledet flyttet tilbage over knapperne. Teksten under knapperne (`solo-status`, `solo-resultat`, `solo-fejl`) fjernet. Ny bjælke (`besked-bjaelke`) og pop op (`besked`) øverst. Version 0.1.3.
- `app.js`: beskeder under Solo vises som pop op i 4 s (kamera tændt, kamera- og lydfejl, fejl ved Start, afbrudt). Resultatet vises som pop op, der bliver stående til tryk. Tryk på bjælken viser de seneste beskeder igen (op til 5, nyeste øverst). Nedtællingen står i Start-knappen ("Start om … s", "Løber …", "Start").
- `style.css`: udseende af bjælke og pop op.
- `sw.js`: cache `sprint-0.1.3`.
- `test/e2e.js`: test af de seks punkter og nyt cache-navn.

**Tolkning:** Bjælken og pop op'en ligger øverst på skærmen på alle tre faner, ikke kun under Solo.

**Ikke bestilt:** (tom)

**Test:** 27 af 27 logiktest og 36 af 36 browsertest bestået (Chrome med falsk kamera). Uafhængig kontrol (to runder): fundne afvigelser rettet (rød farve på kamera- og lydfejl og rød kant på pop op fjernet; punkt 3 viser nu flere beskeder; test af kamera- og lydfejl tilføjet). Ikke testet på en rigtig telefon.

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
