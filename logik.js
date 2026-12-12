// Ren logik uden afhængighed af browseren, så den kan testes med Node.
(function (rod) {
  'use strict';

  var STARTTYPER = ['Blokstart', 'Trepunktsstart', 'Stående start', 'Flyvende start'];
  // Under Solo starter tiden på startsignalet, så flyvende start kan ikke vælges der.
  var SOLO_STARTTYPER = STARTTYPER.filter(function (t) { return t !== 'Flyvende start'; });

  // Hastighed i m/s ud fra distance (m) og tid (s). Afrundes ikke her.
  function hastighed(distance, tid) {
    if (!(distance > 0) || !(tid > 0)) return null;
    return distance / tid;
  }

  // Pause i sekunder ud fra minutter og sekunder.
  // Tomt felt tæller som 0. Ugyldige tal giver null, så der vises en fejl.
  function pauseSekunder(min, sek) {
    var m = String(min == null ? '' : min).trim() === '' ? 0 : laesTal(min);
    var s = String(sek == null ? '' : sek).trim() === '' ? 0 : laesTal(sek);
    if (isNaN(m) || isNaN(s) || m < 0 || s < 0) return null;
    return m * 60 + s;
  }

  function visPause(sekunder) {
    if (sekunder == null) return '';
    var m = Math.floor(sekunder / 60);
    var s = Math.round(sekunder - m * 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function visTal(tal, decimaler) {
    if (tal == null || isNaN(tal)) return '';
    return tal.toFixed(decimaler).replace('.', ',');
  }

  // Læser et tal skrevet med komma eller punktum.
  function laesTal(tekst) {
    if (tekst == null) return NaN;
    var t = String(tekst).trim().replace(',', '.');
    if (t === '') return NaN;
    return Number(t);
  }

  // Kontrollerer et løb, før det gemmes. Returnerer en liste med fejltekster.
  function kontrollerLoeb(l) {
    var fejl = [];
    if (!(l.distance > 0)) fejl.push('Distance skal være større end 0.');
    if (!(l.tid > 0)) fejl.push('Samlet tid skal være større end 0.');
    if (STARTTYPER.indexOf(l.starttype) < 0) fejl.push('Vælg en starttype.');
    if (l.pauseSek == null || l.pauseSek < 0) fejl.push('Pause skal være 0 eller mere.');
    if (l.starttype === 'Flyvende start' && !(l.tilloeb > 0)) fejl.push('Tilløbsdistance skal være større end 0.');
    (l.mellemtider || []).forEach(function (m, i) {
      var n = i + 1;
      if (!(m.distance > 0)) fejl.push('Mellemtid ' + n + ': distance skal være større end 0.');
      else if (l.distance > 0 && m.distance >= l.distance) fejl.push('Mellemtid ' + n + ': distance skal være mindre end løbets distance.');
      if (!(m.tid > 0)) fejl.push('Mellemtid ' + n + ': tid skal være større end 0.');
      else if (l.tid > 0 && m.tid >= l.tid) fejl.push('Mellemtid ' + n + ': tid skal være mindre end den samlede tid.');
    });
    return fejl;
  }

  // ---- Lagring ----
  var NOEGLE = 'sprint.data';

  function tomData() {
    return { version: 1, pas: [] };
  }

  function hentData(lager) {
    var raa = lager.getItem(NOEGLE);
    if (!raa) return tomData();
    try {
      var d = JSON.parse(raa);
      if (!d || !Array.isArray(d.pas)) return tomData();
      return d;
    } catch (e) {
      return tomData();
    }
  }

  function gemData(lager, data) {
    lager.setItem(NOEGLE, JSON.stringify(data));
  }

  function nyId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function aktueltPas(data) {
    return data.pas.length ? data.pas[data.pas.length - 1] : null;
  }

  function startNytPas(data, nu) {
    var pas = { id: nyId(), start: (nu || new Date()).toISOString(), loeb: [] };
    data.pas.push(pas);
    return pas;
  }

  function tilfoejLoeb(data, loeb, nu) {
    var pas = aktueltPas(data) || startNytPas(data, nu);
    var l = {
      id: nyId(),
      tidspunkt: (nu || new Date()).toISOString(),
      distance: loeb.distance,
      tid: loeb.tid,
      mellemtider: (loeb.mellemtider || []).map(function (m) { return { distance: m.distance, tid: m.tid }; }),
      starttype: loeb.starttype,
      pauseSek: loeb.pauseSek
    };
    if (loeb.tilloeb != null) l.tilloeb = loeb.tilloeb;
    l.sprinttype = loeb.sprinttype ? JSON.parse(JSON.stringify(loeb.sprinttype)) : { type: 'almindelig' };
    pas.loeb.push(l);
    return l;
  }

  // ---- Sprinttyper (vælges under Indstillinger og gemmes på hvert løb) ----
  var SPRINTTYPER = [
    { id: 'almindelig', navn: 'Almindelig (fladt)' },
    { id: 'bakke', navn: 'Bakkesprint' },
    { id: 'nedad', navn: 'Nedadbakke-sprint' },
    { id: 'slaede', navn: 'Slædetræk' },
    { id: 'modstand', navn: 'Anden modstand' },
    { id: 'assisteret', navn: 'Assisteret sprint' },
    { id: 'vest', navn: 'Vægtvest' },
    { id: 'kurve', navn: 'Kurveløb' }
  ];
  var UNDERLAG = ['Kunststof', 'Græs', 'Asfalt', 'Andet'];
  var MODSTAND_TYPER = ['Elastik', 'Faldskærm', 'Motoriseret'];
  var ASSIST_TYPER = ['Elastik', 'Motoriseret'];
  var RETNINGER = ['Venstresving', 'Højresving'];

  function sprinttypeNavn(id) {
    for (var i = 0; i < SPRINTTYPER.length; i++) if (SPRINTTYPER[i].id === id) return SPRINTTYPER[i].navn;
    return null;
  }

  // Hældning i grader omregnet til procent (stigning pr. 100 m vandret).
  function gradTilProcent(grader) {
    return Math.tan(grader * Math.PI / 180) * 100;
  }

  // Bygger en sprinttype ud fra felterne under Indstillinger (tekst som skrevet).
  // Returnerer { st, fejl }. st er kun gyldig, hvis fejl er tom.
  // Hældning skrives som positivt tal; ved nedadbakke gemmes den som negativ.
  function laesSprinttype(f) {
    var fejl = [];
    var type = f.type;
    var st = { type: type };
    function valgfriKg(tekst, navn) {
      if (String(tekst == null ? '' : tekst).trim() === '') return undefined;
      var v = laesTal(tekst);
      if (!(v >= 0)) { fejl.push(navn + ' skal være 0 eller mere.'); return undefined; }
      return v;
    }
    if (!sprinttypeNavn(type)) fejl.push('Vælg en sprinttype.');
    else if (type === 'bakke' || type === 'nedad') {
      var g = laesTal(f.haeldning);
      if (!(g > 0 && g < 45)) fejl.push('Hældning skal være mellem 0 og 45 grader.');
      else st.haeldning = type === 'nedad' ? -g : g;
    } else if (type === 'slaede') {
      var kg = laesTal(f.kg);
      if (!(kg > 0)) fejl.push('Belastning skal være større end 0 kg.');
      else st.kg = kg;
      if (UNDERLAG.indexOf(f.underlag) < 0) fejl.push('Vælg underlag.');
      else st.underlag = f.underlag;
      if (String(f.kropsvaegt == null ? '' : f.kropsvaegt).trim() !== '') {
        var kv = laesTal(f.kropsvaegt);
        if (!(kv > 0)) fejl.push('Kropsvægt skal være større end 0 kg.');
        else st.kropsvaegt = kv;
      }
    } else if (type === 'modstand' || type === 'assisteret') {
      var typer = type === 'modstand' ? MODSTAND_TYPER : ASSIST_TYPER;
      if (typer.indexOf(f.hjaelpemiddel) < 0) fejl.push('Vælg type.');
      else st.hjaelpemiddel = f.hjaelpemiddel;
      var v = valgfriKg(f.kg, type === 'modstand' ? 'Modstand' : 'Assistance');
      if (v !== undefined) st.kg = v;
    } else if (type === 'vest') {
      var vk = laesTal(f.kg);
      if (!(vk > 0)) fejl.push('Belastning skal være større end 0 kg.');
      else st.kg = vk;
    } else if (type === 'kurve') {
      var harBane = String(f.bane == null ? '' : f.bane).trim() !== '';
      var harRadius = String(f.radius == null ? '' : f.radius).trim() !== '';
      if (!harBane && !harRadius) fejl.push('Skriv bane eller radius.');
      if (harBane) {
        var b = laesTal(f.bane);
        if (!(b >= 1 && Math.floor(b) === b)) fejl.push('Bane skal være et helt tal fra 1.');
        else st.bane = b;
      }
      if (harRadius) {
        var rd = laesTal(f.radius);
        if (!(rd > 0)) fejl.push('Radius skal være større end 0 m.');
        else st.radius = rd;
      }
      if (RETNINGER.indexOf(f.retning) < 0) fejl.push('Vælg retning.');
      else st.retning = f.retning;
    }
    return { st: st, fejl: fejl };
  }

  function visKg(kg) { return visTal(kg, Math.round(kg) === kg ? 0 : 1) + ' kg'; }

  // Kort tekst om sprinttypen, fx "Bakkesprint: 5,0° (8,7 %)".
  // kort = true giver "Almindelig" i stedet for "Almindelig (fladt)" (bruges i Passet).
  function beskrivSprinttype(st, kort) {
    if (!st || !st.type || st.type === 'almindelig') return kort ? 'Almindelig' : 'Almindelig (fladt)';
    var navn = sprinttypeNavn(st.type) || st.type;
    var dele = [];
    if (st.type === 'bakke' || st.type === 'nedad') {
      return navn + ': ' + visTal(st.haeldning, 1).replace('-', '−') + '° (' + visTal(gradTilProcent(st.haeldning), 1).replace('-', '−') + ' %)';
    }
    if (st.type === 'slaede') {
      var k = visKg(st.kg);
      if (st.kropsvaegt) k += ' (' + visTal(st.kg / st.kropsvaegt * 100, 0) + ' % af kropsvægt)';
      dele.push(k, st.underlag.toLowerCase());
    } else if (st.type === 'modstand' || st.type === 'assisteret') {
      dele.push(st.hjaelpemiddel.toLowerCase());
      if (st.kg !== undefined) dele.push(visKg(st.kg));
    } else if (st.type === 'vest') {
      dele.push(visKg(st.kg));
    } else if (st.type === 'kurve') {
      if (st.bane !== undefined) dele.push('bane ' + st.bane);
      if (st.radius !== undefined) dele.push('radius ' + visTal(st.radius, Math.round(st.radius) === st.radius ? 0 : 1) + ' m');
      dele.push(st.retning.toLowerCase());
    }
    return navn + ': ' + dele.join(', ');
  }

  // ---- Indstillinger (gemt for sig, så de gælder, til de ændres) ----
  var NOEGLE_INDST = 'sprint.indstillinger';
  function hentIndstillinger(lager) {
    var raa = lager.getItem(NOEGLE_INDST);
    var std = { sprinttype: { type: 'almindelig' } };
    if (!raa) return std;
    try {
      var d = JSON.parse(raa);
      if (!d || !d.sprinttype || !sprinttypeNavn(d.sprinttype.type)) return std;
      return d;
    } catch (e) {
      return std;
    }
  }
  function gemIndstillinger(lager, indst) {
    lager.setItem(NOEGLE_INDST, JSON.stringify(indst));
  }

  // ---- Målpassage i kameraet ----
  // Sammenligner en lodret stribe i to billeder (gråtoner, samme længde).
  // Returnerer andelen af pixels, der har ændret sig mere end taersklen.
  function andelAendret(forrige, nuvaerende, taerskel) {
    if (!forrige || forrige.length !== nuvaerende.length || nuvaerende.length === 0) return 0;
    var antal = 0;
    for (var i = 0; i < nuvaerende.length; i++) {
      if (Math.abs(nuvaerende[i] - forrige[i]) > taerskel) antal++;
    }
    return antal / nuvaerende.length;
  }

  // Afgør om der er en målpassage i dette billede.
  // tidSidenStart: sekunder fra startsignal til billedet blev taget.
  function erMaalpassage(andel, tidSidenStart, indstillinger) {
    return tidSidenStart >= indstillinger.spaerretid && andel >= indstillinger.andel;
  }

  var DETEKTION = { taerskel: 25, andel: 0.2, spaerretid: 1.0 };

  // Gråtoner fra RGBA-pixeldata.
  function graatoner(rgba) {
    var ud = new Uint8Array(rgba.length / 4);
    for (var i = 0, j = 0; i < rgba.length; i += 4, j++) {
      ud[j] = (rgba[i] * 299 + rgba[i + 1] * 587 + rgba[i + 2] * 114) / 1000;
    }
    return ud;
  }

  // ---- Forslag til sprintprogram (fanen Program) ----
  // Tallene bygger på de 12 principper, Thomas godkendte 2026-12-09, og de rettede krav fra 2026-12-12
  // (kun sprint og sprintteknik; ingen styrke, plyometri eller Nordic hamstring).
  var NIVEAUER = [{ id: 'begynder', navn: 'Begynder' }, { id: 'oevet', navn: 'Øvet' }, { id: 'elite', navn: 'Elite' }];
  var FOKUSER = [
    { id: 'acc', navn: 'Acceleration' }, { id: 'maks', navn: 'Maksimal hastighed' },
    { id: 'hu', navn: 'Hastighedsudholdenhed' }, { id: 'alsidig', navn: 'Alsidig (fx holdsport)' }
  ];
  var PERIODER = [{ id: 'forb', navn: 'Forberedelse' }, { id: 'konk', navn: 'Konkurrence' }, { id: 'ned', navn: 'Nedtrapning før en dato' }];
  var UDSTYR = [
    { id: 'slaede', navn: 'Slæde' }, { id: 'bakke', navn: 'Bakke' }, { id: 'blok', navn: 'Startblok' },
    { id: 'bane', navn: 'Bane eller anden lang, flad strækning' }
  ];
  var UGEDAGE = ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag', 'Søndag'];
  // Ugens dage (0 = mandag). H = hårdt sprintpas, L = let dag (tempo eller teknik).
  // Hårde pas: 2 ved 2-4 dage, 3 ved 5-6 dage; altid mindst 48 timer imellem.
  var UGEPLAN = {
    2: [[0, 'H'], [3, 'H']],
    3: [[0, 'H'], [2, 'L'], [4, 'H']],
    4: [[0, 'H'], [1, 'L'], [3, 'H'], [5, 'L']],
    5: [[0, 'H'], [1, 'L'], [2, 'H'], [3, 'L'], [4, 'H']],
    6: [[0, 'H'], [1, 'L'], [2, 'H'], [3, 'L'], [4, 'H'], [5, 'L']]
  };
  // Niveau styrer distance, pause og volumen (m pr. pas: [nederst, øverst]).
  var NIVEAU_TAL = {
    begynder: {
      acc: { distance: 20, pause: '2 min', volumen: [100, 150] },
      flyv: { distance: 10, tilloeb: 20, pause: '4 min', volumen: [50, 80] },
      shu: { distance: 100, gentagelser: [2, 3], pause: '10 min' },
      hu: { distance: 60, pause: '2 min', seriePause: '8 min', volumen: [600, 900] },
      tempo: { distance: 100, pause: '1-3 min', volumen: [1000, 1300] },
      modstand: { distance: 10, pause: '3 min', volumen: [50, 100] },
      teknik: { antal: 4, distance: 20 }
    },
    oevet: {
      acc: { distance: 30, pause: '4 min', volumen: [150, 250] },
      flyv: { distance: 20, tilloeb: 30, pause: '8 min', volumen: [80, 120] },
      shu: { distance: 120, gentagelser: [3, 4], pause: '15 min' },
      hu: { distance: 70, pause: '3 min', seriePause: '10 min', volumen: [900, 1400] },
      tempo: { distance: 200, pause: '1-3 min', volumen: [1300, 1700] },
      modstand: { distance: 20, pause: '4-5 min', volumen: [100, 150] },
      teknik: { antal: 5, distance: 25 }
    },
    elite: {
      acc: { distance: 40, pause: '6-7 min', volumen: [200, 300] },
      flyv: { distance: 30, tilloeb: 40, pause: '12-15 min', volumen: [120, 150] },
      shu: { distance: 150, gentagelser: [4, 6], pause: '20-30 min' },
      hu: { distance: 80, pause: '4 min', seriePause: '15 min', volumen: [1400, 2000] },
      tempo: { distance: 300, pause: '1-3 min', volumen: [1700, 2000] },
      modstand: { distance: 30, pause: '6 min', volumen: [150, 200] },
      teknik: { antal: 5, distance: 30 }
    }
  };
  var LANGT = 60; // løb over 60 m kræver bane eller anden lang, flad strækning
  // Teknikøvelser med ét fokuspunkt, der retter opmærksomheden udad.
  var TEKNIK = [
    { navn: 'A-skip', fokus: 'Træd en dåse flad lige under dig.' },
    { navn: 'B-skip', fokus: 'Skrab jorden bagud, som om du trækker et tæppe ind under dig.' },
    { navn: 'Høje knæløft', fokus: 'Ram en snor i hoftehøjde for hvert skridt.' },
    { navn: 'Løb med strakte ben', fokus: 'Børst jorden bagud med skosålen.' },
    { navn: 'Hækkeøvelser', fokus: 'Ram jorden midt mellem hækkene.' }
  ];
  var LET_UGE = 0.4;  // uge 4: ca. 40 % mindre volumen end uge 3, samme intensitet
  var MAKS = 'Maksimal (mindst 95 % af topfart)';

  function findId(liste, id) {
    for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i];
    return null;
  }

  // Kontrollerer oplysningerne. idag og konkurrencedato som 'ÅÅÅÅ-MM-DD'.
  function kontrollerProgramValg(v, idag) {
    var fejl = [];
    if (!findId(NIVEAUER, v.niveau)) fejl.push('Vælg niveau.');
    if (!findId(FOKUSER, v.fokus)) fejl.push('Vælg fokus.');
    if (!findId(PERIODER, v.periode)) fejl.push('Vælg periode.');
    else if (v.periode === 'ned') {
      var d = dageTil(idag, v.konkurrencedato);
      if (d == null) fejl.push('Skriv konkurrencedatoen.');
      else if (d <= 0) fejl.push('Konkurrencedatoen skal ligge efter i dag.');
      else if (d > 21) fejl.push('Nedtrapning er højst 3 uger. Vælg forberedelse eller konkurrence, indtil der er 3 uger til konkurrencen.');
    }
    if (!(v.dage >= 2 && v.dage <= 6 && Math.floor(v.dage) === v.dage)) fejl.push('Vælg træningsdage pr. uge (2-6).');
    return fejl;
  }

  function dageTil(fra, til) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(til || '')) || !/^\d{4}-\d{2}-\d{2}$/.test(String(fra || ''))) return null;
    return Math.round((Date.parse(til + 'T00:00:00Z') - Date.parse(fra + 'T00:00:00Z')) / 86400000);
  }

  // Vælger antal i uge 1-3 blandt de mulige antal, hvis volumen (antal × distance) ligger i intervallet:
  // uge 1 det mindste, uge 3 det største og uge 2 det nærmeste midten, så volumen stiger hver uge, hvor det kan lade sig gøre.
  function vaelgIUge(mulige, enhed, interval, trin) {
    var gyldige = mulige.filter(function (k) { return k * enhed >= interval[0] - 1e-9 && k * enhed <= interval[1] + 1e-9; });
    if (!gyldige.length) gyldige = [Math.max(1, Math.round(interval[0] / enhed))];
    gyldige.sort(function (x, y) { return x - y; });
    if (trin === 0) return gyldige[0];
    if (trin === 2) return gyldige[gyldige.length - 1];
    var midt = (interval[0] + interval[1]) / 2 / enhed;
    var inde = gyldige.length > 2 ? gyldige.slice(1, -1) : gyldige;
    return inde.reduce(function (b, k) { return Math.abs(k - midt) < Math.abs(b - midt) ? k : b; });
  }
  function antalIUge(interval, distance, trin) {
    return vaelgIUge(op(Math.floor(interval[1] / distance) + 1), distance, interval, trin);
  }

  // Mindre volumen (let uge eller nedtrapning) ud fra antallet i uge 3 (n3).
  // red: ønsket reduktion; baand: [mindst, højst] tilladt reduktion. muligheder: de antal, der kan vælges.
  // Vælger det antal, hvis reduktion ligger i båndet og nærmest red; ellers det nærmeste båndet.
  function reducer(n3, red, baand, muligheder) {
    var bedst = null, bedstAfst = Infinity;
    muligheder.forEach(function (k) {
      if (k < 1 || k > n3) return;
      var r = 1 - k / n3;
      var udenfor = r < baand[0] ? baand[0] - r : (r > baand[1] ? r - baand[1] : 0);
      var afst = udenfor * 100 + Math.abs(r - red);
      if (afst < bedstAfst - 1e-9) { bedst = k; bedstAfst = afst; }
    });
    return bedst == null ? 1 : bedst;
  }
  function op(n) { var l = []; for (var i = 1; i <= n; i++) l.push(i); return l; }

  // Hastighedsudholdenhed i serier af 3-5 løb (antal løb = serier × løb pr. serie).
  function huMuligheder(maks) {
    var m = {};
    for (var sr = 1; sr <= maks; sr++) for (var g = 5; g >= 3; g--) if (!m[sr * g]) m[sr * g] = { serier: sr, gentagelser: g };
    return m;
  }
  function huSerier(t, d, trin, red, baand) {
    var m = huMuligheder(Math.ceil(t.hu.volumen[1] / d));
    var mulige = Object.keys(m).map(Number);
    var i3 = vaelgIUge(mulige, d, t.hu.volumen, 2);
    if (!red) return m[vaelgIUge(mulige, d, t.hu.volumen, trin)];
    return m[reducer(i3, red, baand, mulige)];
  }

  // En del af et hårdt pas eller tempopas. trin: 0, 1 eller 2 (uge 1-3); sekundaer: står fast på nederst i intervallet.
  // red/baand: reduktion i let uge eller nedtrapning (0 = ingen).
  function lavDel(slags, t, v, trin, red, baand, sekundaer, ekstra) {
    var tr = sekundaer ? 0 : trin;
    function n(interval, d) {
      if (!red) return antalIUge(interval, d, tr);
      var n3 = antalIUge(interval, d, sekundaer ? 0 : 2);
      return reducer(n3, red, baand, op(n3));
    }
    var d;
    if (slags === 'acc') {
      d = t.acc.distance;
      return { oevelse: 'Acceleration', distance: d, gentagelser: n(t.acc.volumen, d), pause: t.acc.pause,
        intensitet: MAKS, starttype: v.udstyr.blok ? 'Blokstart' : 'Trepunktsstart' };
    }
    if (slags === 'flyv') {
      // Uden bane må tilløb og flyvende distance tilsammen højst være 60 m.
      d = v.udstyr.bane ? t.flyv.distance : Math.min(t.flyv.distance, LANGT - t.flyv.tilloeb);
      return { oevelse: 'Flyvende sprint', distance: d, tilloeb: t.flyv.tilloeb, gentagelser: n(t.flyv.volumen, d),
        pause: t.flyv.pause, intensitet: MAKS, starttype: 'Flyvende start' };
    }
    if (slags === 'shu') {
      var g = t.shu.gentagelser;
      var gUge = vaelgIUge(op(g[1]), 1, g, tr);
      if (red) gUge = reducer(g[1], red, baand, op(g[1]));
      return { oevelse: 'Specifik hastighedsudholdenhed', distance: t.shu.distance, gentagelser: gUge, pause: t.shu.pause, intensitet: MAKS, starttype: 'Stående start' };
    }
    if (slags === 'hu') {
      d = v.udstyr.bane ? t.hu.distance : Math.min(t.hu.distance, LANGT);
      var hs = huSerier(t, d, tr, red, baand);
      return { oevelse: 'Hastighedsudholdenhed', distance: d, serier: hs.serier, gentagelser: hs.gentagelser, pause: t.hu.pause,
        seriePause: t.hu.seriePause, intensitet: '90-95 % af topfart', starttype: 'Stående start' };
    }
    if (slags === 'modstand') {
      d = t.modstand.distance;
      return { oevelse: ekstra === 'bakke' ? 'Bakkesprint op' : 'Slædetræk', distance: d,
        gentagelser: n(t.modstand.volumen, d), pause: t.modstand.pause,
        intensitet: 'Maksimal indsats', belastning: ekstra === 'bakke' ? undefined : 'Tungere belastning: mere end 10 % langsommere end uden slæde',
        starttype: 'Trepunktsstart' };
    }
    if (slags === 'tempo') {
      d = v.udstyr.bane ? t.tempo.distance : Math.min(t.tempo.distance, LANGT);
      return { oevelse: 'Tempoløb', distance: d, gentagelser: n(t.tempo.volumen, d), pause: t.tempo.pause,
        intensitet: '60-70 % af topfart', starttype: 'Stående start' };
    }
    return null;
  }

  // Indholdet af det n'te hårde pas i ugen (0, 1, 2) efter fokus. Første del følger ugens stigning, anden del står fast.
  function haardtPas(n, v, t, trin, red, baand) {
    var dele = [];
    var modstand = v.periode === 'forb' && (v.udstyr.slaede || v.udstyr.bakke);
    var langtOk = !!v.udstyr.bane;
    function del(slags, sek, ekstra) { dele.push(lavDel(slags, t, v, trin, red, baand, sek, ekstra)); }
    if (v.fokus === 'acc') {
      del('acc', false);
      if (modstand) del('modstand', true, v.udstyr.slaede && v.udstyr.bakke ? (n % 2 === 0 ? 'slaede' : 'bakke') : (v.udstyr.slaede ? 'slaede' : 'bakke'));
    } else if (v.fokus === 'maks') {
      del('acc', true);
      del('flyv', false);
    } else if (v.fokus === 'hu') {
      // Specifik hastighedsudholdenhed er over 60 m og kræver bane; ellers hastighedsudholdenhed.
      del(n === 1 && langtOk ? 'shu' : 'hu', false);
    } else if (v.fokus === 'alsidig') {
      if (n === 1) del('hu', false);
      else if (n === 0) { del('acc', false); del('flyv', true); }
      else { del('acc', true); del('flyv', false); }
    }
    return dele;
  }

  function teknikListe(start, antalOev, distance, gange) {
    var ud = [];
    for (var i = 0; i < antalOev; i++) {
      var o = TEKNIK[(start + i) % TEKNIK.length];
      ud.push({ oevelse: o.navn, distance: distance, gentagelser: gange, intensitet: 'Roligt tempo (under 70 % af topfart)', fokus: o.fokus });
    }
    return ud;
  }

  function datoTekst(ms) { var d = new Date(ms); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1); }

  // En uge. vindue (kun ved nedtrapning): { fra, til } i ms (UTC); kun pas fra og med fra og før til (konkurrencedagen) kommer med,
  // og hvert pas får dato.
  function lavUge(nr, v, t, trin, red, baand, letUge, overskrift, vindue) {
    var pas = [];
    var h = 0, l = 0;
    UGEPLAN[v.dage].forEach(function (dp) {
      var p;
      if (dp[1] === 'H') {
        p = { type: 'haard', titel: 'Hårdt sprintpas', opvarmning: teknikListe(h + (nr - 1) * 3, 3, 20, 2), dele: haardtPas(h, v, t, trin, red, baand) };
        h++;
      } else {
        // Lette dage skifter mellem tempo og teknik, også fra uge til uge.
        if ((l + nr - 1) % 2 === 0) p = { type: 'tempo', titel: 'Tempoløb', dele: [lavDel('tempo', t, v, trin, red, baand, false)] };
        else p = { type: 'teknik', titel: 'Teknikpas', dele: teknikListe(l + nr, t.teknik.antal, t.teknik.distance, 2) };
        l++;
      }
      p.dag = UGEDAGE[dp[0]];
      if (vindue) {
        var fraDag = (new Date(vindue.fra).getUTCDay() + 6) % 7; // 0 = mandag
        var ms = vindue.fra + ((dp[0] - fraDag + 7) % 7) * 86400000;
        if (ms >= vindue.til) return;
        p.dato = ms;
        p.dag = UGEDAGE[dp[0]] + ' ' + datoTekst(ms);
      }
      pas.push(p);
    });
    if (vindue) {
      pas.sort(function (a, b) { return a.dato - b.dato; });
      pas.forEach(function (p) { delete p.dato; });
    }
    return { nr: nr, overskrift: overskrift, let: !!letUge, pas: pas };
  }

  // Laver planen. Forudsætter, at kontrollerProgramValg ikke gav fejl.
  function lavProgram(v, idag) {
    var t = NIVEAU_TAL[v.niveau];
    var uger = [];
    if (v.periode === 'ned') {
      var dage = dageTil(idag, v.konkurrencedato);
      var n = Math.min(3, Math.ceil(dage / 7));
      var start = Date.parse(idag + 'T00:00:00Z'), konk = Date.parse(v.konkurrencedato + 'T00:00:00Z');
      for (var i = 0; i < n; i++) {
        // 40 % mindre den første uge, op til 60 % mindre den sidste uge før konkurrencen (ud fra uge 3's volumen).
        var red = n === 1 ? 0.5 : 0.4 + 0.2 * i / (n - 1);
        var fra = start + i * 7 * 86400000;
        uger.push(lavUge(i + 1, v, t, 2, red, [0.4, 0.6], false, 'Uge ' + (i + 1) + ' (nedtrapning, ca. ' + Math.round(red * 100) + ' % mindre volumen)',
          { fra: fra, til: Math.min(fra + 7 * 86400000, konk) }));
      }
      // Uger uden pas før konkurrencen udelades.
      uger = uger.filter(function (u) { return u.pas.length; });
    } else {
      for (var u = 0; u < 3; u++) uger.push(lavUge(u + 1, v, t, u, 0, null, false, 'Uge ' + (u + 1)));
      uger.push(lavUge(4, v, t, 2, LET_UGE, [0.3, 0.5], true, 'Uge 4 (let uge, ca. 40 % mindre volumen)'));
    }
    return { valg: JSON.parse(JSON.stringify(v)), lavet: idag, uger: uger };
  }

  // Tekst til én del af et pas, fx "Acceleration: 6 × 20 m, pause 2 min. Trepunktsstart. Maksimal (mindst 95 % af topfart)."
  function beskrivDel(d) {
    var s = d.oevelse + ': ';
    if (d.serier) s += d.serier + ' serier × ' + d.gentagelser + ' × ' + d.distance + ' m';
    else s += d.gentagelser + ' × ' + d.distance + ' m';
    if (d.tilloeb) s += ' med ' + d.tilloeb + ' m tilløb';
    if (d.pause) s += ', pause ' + d.pause;
    if (d.seriePause) s += ', ' + d.seriePause + ' mellem serierne';
    s += '.';
    if (d.belastning) s += ' ' + d.belastning + '.';
    if (d.starttype) s += ' ' + d.starttype + '.';
    if (d.intensitet) s += ' ' + d.intensitet + '.';
    if (d.fokus) s += ' Fokus: ' + d.fokus;
    return s;
  }

  var NOEGLE_PROGRAM = 'sprint.program';
  function hentProgram(lager) {
    var raa = lager.getItem(NOEGLE_PROGRAM);
    if (!raa) return null;
    try {
      var d = JSON.parse(raa);
      return d && Array.isArray(d.uger) ? d : null;
    } catch (e) { return null; }
  }
  function gemProgram(lager, p) { lager.setItem(NOEGLE_PROGRAM, JSON.stringify(p)); }

  var api = {
    STARTTYPER: STARTTYPER, SOLO_STARTTYPER: SOLO_STARTTYPER, hastighed: hastighed, pauseSekunder: pauseSekunder, visPause: visPause,
    visTal: visTal, laesTal: laesTal, kontrollerLoeb: kontrollerLoeb, NOEGLE: NOEGLE,
    hentData: hentData, gemData: gemData, aktueltPas: aktueltPas, startNytPas: startNytPas,
    tilfoejLoeb: tilfoejLoeb, andelAendret: andelAendret, erMaalpassage: erMaalpassage,
    DETEKTION: DETEKTION, graatoner: graatoner,
    SPRINTTYPER: SPRINTTYPER, UNDERLAG: UNDERLAG, MODSTAND_TYPER: MODSTAND_TYPER, ASSIST_TYPER: ASSIST_TYPER, RETNINGER: RETNINGER,
    sprinttypeNavn: sprinttypeNavn, gradTilProcent: gradTilProcent, laesSprinttype: laesSprinttype, beskrivSprinttype: beskrivSprinttype,
    NOEGLE_INDST: NOEGLE_INDST, hentIndstillinger: hentIndstillinger, gemIndstillinger: gemIndstillinger,
    NIVEAUER: NIVEAUER, FOKUSER: FOKUSER, PERIODER: PERIODER, UDSTYR: UDSTYR, TEKNIK: TEKNIK, NIVEAU_TAL: NIVEAU_TAL,
    kontrollerProgramValg: kontrollerProgramValg, lavProgram: lavProgram, beskrivDel: beskrivDel,
    NOEGLE_PROGRAM: NOEGLE_PROGRAM, hentProgram: hentProgram, gemProgram: gemProgram
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else rod.Logik = api;
})(this);
