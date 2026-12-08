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

  var api = {
    STARTTYPER: STARTTYPER, SOLO_STARTTYPER: SOLO_STARTTYPER, hastighed: hastighed, pauseSekunder: pauseSekunder, visPause: visPause,
    visTal: visTal, laesTal: laesTal, kontrollerLoeb: kontrollerLoeb, NOEGLE: NOEGLE,
    hentData: hentData, gemData: gemData, aktueltPas: aktueltPas, startNytPas: startNytPas,
    tilfoejLoeb: tilfoejLoeb, andelAendret: andelAendret, erMaalpassage: erMaalpassage,
    DETEKTION: DETEKTION, graatoner: graatoner,
    SPRINTTYPER: SPRINTTYPER, UNDERLAG: UNDERLAG, MODSTAND_TYPER: MODSTAND_TYPER, ASSIST_TYPER: ASSIST_TYPER, RETNINGER: RETNINGER,
    sprinttypeNavn: sprinttypeNavn, gradTilProcent: gradTilProcent, laesSprinttype: laesSprinttype, beskrivSprinttype: beskrivSprinttype,
    NOEGLE_INDST: NOEGLE_INDST, hentIndstillinger: hentIndstillinger, gemIndstillinger: gemIndstillinger
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else rod.Logik = api;
})(this);
