# Ventende rettelser

## Ventende
(ingen)

## Til senere (ikke bestilt endnu)
- **Fælles dataformat for træningspas** (2026-12-12). Thomas: "Så kan du skrive det på listen til senere." Idé: et fælles format for træningspas (dato, app, type, indhold, evt. belastning), så Sprint senere kan arbejde sammen med hans andre apps via en hub med kalender. Skal ikke bygges nu.

## Mulige rettelser (fundet af kontrollen, ikke bestilt)
- På meget små skærme (fx 360 x 640) bliver Solo-kamerabilledet 0 px højt i 0.3.3. En mindstehøjde blev fjernet, fordi den ikke var bestilt.
- På meget høje skærme bliver Solo-kamerabilledet højere end 4:3 (intet loft).

## Senest lavet
- **Version 0.4.0** (2026-12-12): **Forslag til sprintprogram**. (2026-12-09). Thomas: "Kunne man tilføje en funktion der forslår et sprint træning program?" "Jeg mener at anbefalinger skal bygge på evidens." (ingen kilder i appen). "Lad os starte med den funktion". Aftalt: Thomas valgte "Ja, alle 12" til de 12 principper (intensitet ≥95 % eller <70 %; pauser, volumen, hyppighed ≥48 t, niveau, progression 2:1/3:1, nedtrapning, modstand, assisteret, Nordic hamstring + løb tæt på topfart, styrke 2-3/uge, plyometri). Thomas valgte "Ja, som foreslået" til fem oplysninger (niveau, fokus, periode, dage/uge 2-6, udstyr) og plan for 4 uger. Thomas om krav 10 (Nordic): "Det virker underligt at have en styrke øvelse med lige pludselig". Thomas: "Jeg kunne godt tænke mig det kun var reel sprint træning i appen. Det vil f.eks. give mere mening hvis der var sprint tekniktræning." Rettede krav sendt 2026-12-12 (kun sprint og teknik; styrke, plyometri og Nordic ude; nyt krav 10 om teknik). Thomas: "Skal vi bygge det vi allerede har gennem gået først?" Bygges som 0.4.0. Bygget: ny fane "Program".
- **Version 0.3.4** (2026-12-08): **Nyt ikon**. Thomas: "Lav et lignende ikon". Claudes eget forslag blev afvist ("Nej, der skal rettes"). Thomas: "Brug det vedhæftede" og "Det er fordi jeg har købt det. Kom videre." Hans købte billede (1254 x 1254) er nedskaleret til icon-192.png og icon-512.png. Kun ikonet er ændret.
- **Version 0.3.3** (2026-12-08): **Solo-siden passer i skærmen**. Thomas: "Når jeg er på solo siden kan jeg scrolle lidt op og ned i appen fordi den lige præcis er større end skærmen. Det virker unødvendigt." Thomas valgte "Ja, byg 0.3.3":
  1. De tre knapper står altid på én række og er lige brede. Er en tekst for lang, deler den sig på to linjer inde i knappen.
  2. Kamerabilledet fylder den plads, der er tilbage, så Solo-siden aldrig bliver højere end skærmen. Billedet bliver derfor lidt lavere end nu. Det har stadig fuld bredde, og den røde streg står midt i.
  3. De andre sider er uændrede.
- **Version 0.3.2** (2026-12-08): **Brug-knappen følger tallene**. Thomas: "Knappen hvor man fastlåser målingen skal også følge tallenes retning. Ellers er den svær at ramme." Thomas valgte "Ja, byg 0.3.2":
  1. "Brug" flyttes fra rækken ved "Mål hældning" og står i stedet lige til højre for tallet, langs den grønne stang.
  2. Knappen er drejet på samme måde som tallet, så du kan læse den fra telefonens højre side.
  3. Knappen er lige så lang som stangen, så den er nem at ramme.
  4. Den vises kun, mens du måler, og kan først trykkes, når den første måling er kommet. Når du trykker på den, gemmes hældningen som nu, og stangen, tallet og knappen forsvinder.
  5. "Mål hældning" bliver stående, hvor den står nu. Resten er uændret.
- **Version 0.3.1** (2026-12-08): **Tallene følger vaterpasset**. Thomas: "Tallene kunne følge den grønne." Thomas valgte "Byg, jeg står ved højre side":
  1. Mens du måler, står "Hældning: 5,1° (8,9 %)" lige ved siden af den grønne stang og ikke under den.
  2. Teksten er drejet 90° og løber langs stangen, så du kan læse den lige på, når du står ved siden af telefonen (højre side).
  3. Boblen og stangen er uændrede. Når du trykker "Brug", forsvinder begge dele som nu. Beskeder som "Telefonen giver ingen målinger …" står vandret som nu.
- **Version 0.3.0** (2026-12-08): **Vaterpas vist grafisk**. Thomas: "Kunne man give vaterpas funktionen en udvidelse så man kan se hældning grafisk som et vaterpas?" Thomas valgte "Ja, byg 0.3.0" til kravene:
  1. Når du trykker "Mål hældning", vises et vaterpas lige under knapperne: et aflangt rør med en boble, som flytter sig, når hældningen ændrer sig. Gradtallet og procenten står under røret, som nu.
  2. Røret står på langs af skærmen (fra top til bund), fordi telefonen skal ligge med den lange side i løberetningen. Så flytter boblen sig i samme retning som hældningen, ligesom på et rigtigt vaterpas.
  3. Boblen søger mod den højeste ende, som på et rigtigt vaterpas. Ligger telefonen fladt, står boblen i midten mellem to streger.
  4. Røret har en mærkestreg for hver 5° og går op til 20° i hver retning. Er hældningen større, bliver boblen stående i enden.
  5. Med "Brug" gemmes hældningen som nu, og vaterpasset forsvinder igen. Resten er uændret.
- **Version 0.2.0** (2026-12-08): **Sprinttyper i indstillinger og vaterpas** (2026-12-08). Thomas: "Jeg kunne godt tænke mig en mulighed for at bakke sprint. Måske kunne man bygge en lever funktion til at måle graden af incline." Thomas: "Vi skal også overveje om der er andre sprint typer vi skal have med." Thomas om listen med otte typer: "Jeg tænker alle. Men jeg tænker det skal være i en slags indstillinger. Sådan at man ikke skal vælge det hver gang." Thomas valgte "Ja, byg 0.2.0" til kravene:
  1. Der kommer en ny fane, "Indstillinger". Her vælger du sprinttype og de tilhørende værdier. Valget gemmes på telefonen og gælder for alle løb, indtil du ændrer det.
  2. Sprinttyperne er: Almindelig (fladt), Bakkesprint, Nedadbakke-sprint, Slædetræk, Anden modstand, Assisteret sprint, Vægtvest og Kurveløb. Du kan vælge én type ad gangen.
  3. Felter pr. type: Bakkesprint og nedadbakke-sprint: hældning i grader (vises også i procent), målt med vaterpas-funktionen eller skrevet ind. Slædetræk: belastning i kg og underlag (kunststof, græs, asfalt, andet); skriver du din kropsvægt, vises belastningen også i procent af kropsvægt. Anden modstand: type (elastik, faldskærm, motoriseret) og modstand i kg (kan udelades). Assisteret sprint: type (elastik, motoriseret) og assistance i kg (kan udelades). Vægtvest: belastning i kg. Kurveløb: bane eller radius i meter og retning (venstre- eller højresving).
  4. Flyvende sprint: Når starttypen "Flyvende start" er valgt under Indtast, kommer der et felt til tilløbsdistance, i stedet for en ekstra sprinttype.
  5. Vaterpas: Lægger du telefonen på underlaget i løberetningen og trykker "Mål hældning", vises hældningen løbende. Med "Brug" gemmes den. På iPhone skal du give tilladelse til bevægelsessensoren første gang. Præcisionen skal afprøves mod en kendt hældning.
  6. Under Solo og Indtast står der en kort linje med den valgte sprinttype, fx "Bakkesprint: 5,0° (8,7 %)".
  7. Hvert løb gemmer sprinttype og værdier. Listen under Passet får en kolonne "Type". Løb, der allerede er gemt, vises som "Almindelig".
- **Version 0.1.7** (2026-12-08): **Sluk kamera og nyt udseende på vinduet** (2026-12-08). Thomas: "Det virker fint. Jeg kunne godt tænke mig at tænd kamera knappen bliver til en sluk kamera knap når kameraet er tændt. Og popup beskeden skal have et bedre grafisk udtryk og en ok knap til at rydde den." Thomas valgte "Ja, byg 0.1.7" til kravene:
  1. Når kameraet er tændt, hedder knappen "Sluk kamera". Trykker du på den, slukkes kameraet, og knappen hedder "Tænd kamera" igen. Start bliver låst med "Tænd kameraet først".
  2. Kameraknappen kan ikke trykkes, mens tiden kører (fra Start, til tiden er stoppet eller afbrudt), så løbet ikke mister kameraet undervejs.
  3. Vinduet lukkes kun med en OK-knap, så det ikke lukkes ved et uheld. OK er en bred rød knap nederst, i samme stil som "Gem løb".
  4. Udseende: Resten af skærmen bliver mørkere bag vinduet. Selve vinduet er et lysere gråt kort med runde hjørner og en farvet stribe øverst: grøn ved et resultat, grå ved "Afbrudt" og rød ved fejl.
  5. Vinduet har en overskrift: "Resultat", "Afbrudt" eller "Fejl".
  6. Ved et resultat står tiden stort på sin egen linje, fx "3,72 s". Under den står hastigheden, fx "5,38 m/s", og nederst "Løbet er gemt i passet."
  Resten er uændret.
- **Version 0.1.6** (2026-12-08): **Start låst, til alt er udfyldt; beskeder i vindue midt på skærmen** (2026-12-08). Thomas: "Jeg kan ikke lide løsningen med dropdown menuen som den er nu. Lad os arbejde på en anden løsning til fejlbeskeder". Thomas: "Så er det som et krav om udfyldelse før man kan trykke start, i stedet for fejl beskeder." Thomas: "Ja beskeder og rullegardin skal fjernes. [...] Jeg forslår beskeden kameraet er tændt fjernes da man kan se at kameraet er tændt. Resultatet bliver til en popup besked midt på skærmen man skal trykke væk." Thomas valgte "Ja, byg 0.1.6" til kravene:
  1. Start-knappen er låst (grå), indtil alt er i orden. Imens viser knappen det første, der mangler, i denne rækkefølge: "Tænd kameraet først", "Udfyld distance", "Vælg starttype", "Ret pausen" og "Ret tid til at komme på plads". Teksten skifter med det samme, når du udfylder et felt. Når alt er i orden, står der "Start".
  2. Fanen "Beskeder" og pop op'en fra toppen fjernes helt.
  3. Beskeden "Kameraet er tændt" fjernes.
  4. Resultatet (tid, m/s og "Løbet er gemt i passet") vises i et vindue midt på skærmen. Det bliver stående, til du trykker det væk.
  5. "Afbrudt. Løbet er ikke gemt." og fejl med kamera eller lyd vises i samme slags vindue midt på skærmen, som du også trykker væk.
  6. Nedtællingen i knappen og kamerabilledets placering er uændrede.
- **Version 0.1.5** (2026-12-08): **Appen skal hente de nye filer ved en ny version** (2026-12-08). Thomas: "Det virker ikke til at den nyeste version er aktiv". Fundet: ved en ny version henter sw.js filerne gennem telefonens egen cache, hvor GitHub Pages lader filer ligge i op til 10 minutter (max-age=600). Gamle filer kan derfor blive gemt som den nye version. Thomas valgte "Ja, lav version 0.1.5" til: "Skal jeg rette, så appen altid henter de nye filer ved en ny version?" Aftalt: Kun måden, appen henter filer på ved en ny version, rettes.
- **Version 0.1.4** (2026-12-08): **Større Beskeder-fane, der kan trykkes og trækkes** (2026-12-08). Thomas: "Det virker fint men hvis man skal kunne trække dropdown menuen ned på.min telefon skal der være mere at trække i. Lige nu kan jeg ikke trække den ned fordi jeg trækker telefonens dropdown menu ned i stedet." Thomas valgte "Ja, lav version 0.1.4" til: Bjælken bliver til en lille fane øverst til højre, ca. 1 cm høj, med teksten "Beskeder". Den viser beskederne ved tryk og ved træk nedad. Intet andet ændres.
- **Version 0.1.3** (2026-12-08): **Beskeder under Solo som pop op** (2026-12-08). Thomas om 0.1.2: "Men jeg er ikke udpræget fan af at billedet fra kameraet bliver overskrevet af beskeder og derfor bliver mindre." Thomas: "Hvad med en slags pulldown menu med beseder? Sådan at når beskeden kommer står den kortvarigt som en slags pop up besked hvor pull down menuen kort viser sig selv i toppen af skærmen?" Thomas valgte "Ja, byg 0.1.3" til kravene:
  1. Kamerabilledet flyttes tilbage over knapperne, som i 0.1.1.
  2. Beskeder vises som en pop op, der glider ned fra toppen af skærmen, står i 4 sekunder og glider op igen. Det gælder fejl ved Start (fx "Vælg en starttype"), "Kameraet er tændt", "Kameraet kunne ikke tændes …", "Lyden kunne ikke startes …" og "Afbrudt. Løbet er ikke gemt."
  3. Øverst på skærmen er der en smal bjælke. Trykker du på den, glider de seneste beskeder ned igen.
  4. Nedtællingen står i Start-knappen: "Start om 30 s", derefter "Løber …" og til sidst "Start" igen.
  5. Resultatet (tid og m/s, og at løbet er gemt) kommer som pop op fra toppen og bliver stående, til du trykker på det.
  6. Teksten under knapperne forsvinder, fordi alt nu vises i pop op eller i knappen.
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

