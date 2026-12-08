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
    pas.loeb.push(l);
    return l;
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
    DETEKTION: DETEKTION, graatoner: graatoner
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else rod.Logik = api;
})(this);
