(function () {
  'use strict';
  var L = window.Logik;
  var lager = window.localStorage;
  var $ = function (id) { return document.getElementById(id); };

  // ---- Faner ----
  document.querySelectorAll('nav button').forEach(function (knap) {
    knap.addEventListener('click', function () {
      document.querySelectorAll('nav button').forEach(function (k) { k.classList.remove('aktiv'); });
      document.querySelectorAll('.fane').forEach(function (f) { f.classList.remove('aktiv'); });
      knap.classList.add('aktiv');
      $('fane-' + knap.dataset.fane).classList.add('aktiv');
      if (knap.dataset.fane === 'pas') visPas();
    });
  });

  // ---- Starttyper ----
  ['solo-starttype', 'ind-starttype'].forEach(function (id) {
    var sel = $(id);
    var tom = document.createElement('option');
    tom.value = ''; tom.textContent = 'Vælg';
    sel.appendChild(tom);
    (id === 'solo-starttype' ? L.SOLO_STARTTYPER : L.STARTTYPER).forEach(function (t) {
      var o = document.createElement('option');
      o.value = t; o.textContent = t;
      sel.appendChild(o);
    });
  });

  function visFejl(ulId, fejl) {
    var ul = $(ulId);
    ul.innerHTML = '';
    fejl.forEach(function (f) {
      var li = document.createElement('li');
      li.textContent = f;
      ul.appendChild(li);
    });
  }

  function gemLoeb(loeb) {
    var data = L.hentData(lager);
    var l = L.tilfoejLoeb(data, loeb);
    L.gemData(lager, data);
    return l;
  }

  // ---- Manuel indtastning ----
  function tilfoejMellemtidRaekke() {
    var div = document.createElement('div');
    div.className = 'mellemtid';
    div.innerHTML = '<label>Distance (m)<input class="mt-distance" inputmode="decimal"></label>' +
      '<label>Tid (s)<input class="mt-tid" inputmode="decimal"></label>' +
      '<button type="button" class="mt-fjern">Fjern</button>';
    div.querySelector('.mt-fjern').addEventListener('click', function () { div.remove(); });
    $('ind-mellemtider').appendChild(div);
  }
  $('ind-tilfoej-mellemtid').addEventListener('click', tilfoejMellemtidRaekke);

  $('ind-gem').addEventListener('click', function () {
    var mellemtider = [];
    document.querySelectorAll('#ind-mellemtider .mellemtid').forEach(function (r) {
      mellemtider.push({ distance: L.laesTal(r.querySelector('.mt-distance').value), tid: L.laesTal(r.querySelector('.mt-tid').value) });
    });
    var loeb = {
      distance: L.laesTal($('ind-distance').value),
      tid: L.laesTal($('ind-tid').value),
      mellemtider: mellemtider,
      starttype: $('ind-starttype').value,
      pauseSek: L.pauseSekunder($('ind-pause-min').value, $('ind-pause-sek').value)
    };
    var fejl = L.kontrollerLoeb(loeb);
    visFejl('ind-fejl', fejl);
    if (fejl.length) { $('ind-besked').textContent = ''; return; }
    gemLoeb(loeb);
    $('ind-besked').textContent = 'Gemt: ' + L.visTal(loeb.distance, 0) + ' m på ' + L.visTal(loeb.tid, 2) + ' s (' + L.visTal(L.hastighed(loeb.distance, loeb.tid), 2) + ' m/s).';
    $('ind-tid').value = '';
    $('ind-mellemtider').innerHTML = '';
  });

  // ---- Passets løb ----
  function visPas() {
    var data = L.hentData(lager);
    var pas = L.aktueltPas(data);
    var liste = $('pas-liste');
    liste.innerHTML = '';
    if (!pas || !pas.loeb.length) {
      $('pas-info').textContent = 'Ingen løb i passet endnu.';
      return;
    }
    $('pas-info').textContent = 'Pas startet ' + new Date(pas.start).toLocaleString('da-DK') + '.';
    var t = document.createElement('table');
    t.innerHTML = '<thead><tr><th>#</th><th>Distance</th><th>Tid</th><th>m/s</th><th>Start</th><th>Pause</th><th>Mellemtider</th></tr></thead>';
    var tb = document.createElement('tbody');
    pas.loeb.forEach(function (l, i) {
      var tr = document.createElement('tr');
      var mt = (l.mellemtider || []).map(function (m) { return L.visTal(m.distance, 0) + ' m: ' + L.visTal(m.tid, 2) + ' s'; }).join('<br>');
      [String(i + 1), L.visTal(l.distance, 0) + ' m', L.visTal(l.tid, 2) + ' s', L.visTal(L.hastighed(l.distance, l.tid), 2),
        l.starttype, L.visPause(l.pauseSek), mt].forEach(function (v, k) {
        var td = document.createElement('td');
        if (k === 6) td.innerHTML = v; else td.textContent = v;
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    liste.appendChild(t);
  }

  $('pas-nyt').addEventListener('click', function () {
    var data = L.hentData(lager);
    L.startNytPas(data);
    L.gemData(lager, data);
    visPas();
  });

  // ---- Solotidtagning ----
  var video = $('video');
  var lyd = null;
  var stroem = null;
  var koersel = null; // aktiv tidtagning
  var laerred = document.createElement('canvas');
  var B = 160, H = 120, STRIBE = 3;
  laerred.width = B; laerred.height = H;
  var ktx = laerred.getContext('2d', { willReadFrequently: true });

  // ---- Beskeder: pop op fra toppen ----
  // linjer: tekster; valg.fejl: røde fejltekster; valg.resultat: stor tekst øverst; valg.bliv: bliver stående, til der trykkes.
  var BESKED_SEK = 4;
  var besked = $('besked');
  var beskedTimer = null;
  var SENESTE_ANTAL = 5;
  var seneste = []; // de seneste beskeder, nyeste først
  function tegnBesked(linjer, valg) {
    if (valg.resultat) {
      var r = document.createElement('p');
      r.className = 'resultat';
      r.textContent = valg.resultat;
      besked.appendChild(r);
    }
    var ul = document.createElement('ul');
    if (valg.fejl) ul.className = 'fejl';
    linjer.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    besked.appendChild(ul);
  }
  function visBesked(linjer, valg) {
    valg = valg || {};
    seneste.unshift({ linjer: linjer, valg: valg });
    seneste.length = Math.min(seneste.length, SENESTE_ANTAL);
    besked.innerHTML = '';
    tegnBesked(linjer, valg);
    besked.classList.add('vis');
    clearTimeout(beskedTimer);
    if (!valg.bliv) beskedTimer = setTimeout(skjulBesked, BESKED_SEK * 1000);
  }
  function skjulBesked() {
    clearTimeout(beskedTimer);
    besked.classList.remove('vis');
  }
  besked.addEventListener('click', skjulBesked);
  // Tryk på fanen "Beskeder" eller træk den nedad: de seneste beskeder glider ned igen (nyeste øverst) og forsvinder efter samme tid.
  var TRAEK_PX = 20;
  var fane = $('besked-bjaelke');
  var traekStart = null;
  fane.addEventListener('pointerdown', function (e) { traekStart = e.clientY; fane.setPointerCapture(e.pointerId); });
  fane.addEventListener('pointermove', function (e) {
    if (traekStart !== null && e.clientY - traekStart > TRAEK_PX) { traekStart = null; visSeneste(); }
  });
  fane.addEventListener('pointerup', function () { traekStart = null; });
  fane.addEventListener('pointercancel', function () { traekStart = null; });
  fane.addEventListener('click', visSeneste);
  function visSeneste() {
    if (!seneste.length) return;
    besked.innerHTML = '';
    seneste.forEach(function (b) { tegnBesked(b.linjer, b.valg); });
    besked.classList.add('vis');
    clearTimeout(beskedTimer);
    beskedTimer = setTimeout(skjulBesked, BESKED_SEK * 1000);
  }
  function startTekst(t) { $('solo-start').textContent = t; }

  // ---- Hold skærmen tændt under solotidtagning ----
  var skaermLaas = null;
  var holdTaendt = false;
  function taendSkaerm() {
    holdTaendt = true;
    if (!navigator.wakeLock) return;
    navigator.wakeLock.request('screen').then(function (l) {
      if (!holdTaendt) { l.release(); return; }
      if (skaermLaas) skaermLaas.release();
      skaermLaas = l;
    }).catch(function () { /* ikke muligt på denne telefon */ });
  }
  function slipSkaerm() {
    holdTaendt = false;
    if (skaermLaas) { skaermLaas.release(); skaermLaas = null; }
  }
  // Telefonen slipper låsen, hvis appen skjules. Hent den igen, når appen vises, hvis tiden stadig kører.
  document.addEventListener('visibilitychange', function () {
    if (holdTaendt && document.visibilityState === 'visible') taendSkaerm();
  });

  $('solo-kamera').addEventListener('click', function () {
    if (!lyd) {
      // Afspil som medielyd, så startsignalet også lyder, når iPhonen står på lydløs (iOS 17+).
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      var AK = window.AudioContext || window.webkitAudioContext;
      lyd = new AK();
    }
    lyd.resume();
    if (stroem) stroem.getTracks().forEach(function (t) { t.stop(); });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', frameRate: { ideal: 60 } }, audio: false })
      .then(function (s) {
        stroem = s;
        video.srcObject = s;
        return video.play();
      })
      .then(function () {
        $('solo-start').disabled = false;
        var fr = stroem.getVideoTracks()[0].getSettings().frameRate;
        visBesked(['Kameraet er tændt' + (fr ? ' (' + Math.round(fr) + ' billeder/s)' : '') + '.']);
      })
      .catch(function (e) { visBesked(['Kameraet kunne ikke tændes: ' + e.message]); });
  });

  // Afspiller en tone og returnerer tidspunktet (performance.now-skala), hvor den lyder.
  function tone(omSek, frekvens, varighed, oscillatorer) {
    var t = lyd.currentTime + omSek;
    var osc = lyd.createOscillator();
    var g = lyd.createGain();
    osc.frequency.value = frekvens;
    g.gain.value = 1;
    osc.connect(g); g.connect(lyd.destination);
    osc.start(t); osc.stop(t + varighed);
    oscillatorer.push(osc);
    var ts = lyd.getOutputTimestamp ? lyd.getOutputTimestamp() : null;
    if (ts && ts.performanceTime) return ts.performanceTime + (t - ts.contextTime) * 1000;
    var forsinkelse = (lyd.outputLatency || lyd.baseLatency || 0);
    return performance.now() + (omSek + forsinkelse) * 1000;
  }

  function stribe() {
    ktx.drawImage(video, 0, 0, B, H);
    var x = Math.floor(B / 2) - Math.floor(STRIBE / 2);
    return L.graatoner(ktx.getImageData(x, 0, STRIBE, H).data);
  }

  function naesteBillede(fn) {
    if (video.requestVideoFrameCallback) {
      video.requestVideoFrameCallback(function (nu, meta) { fn(meta.captureTime || meta.expectedDisplayTime || nu); });
    } else {
      requestAnimationFrame(function (nu) { fn(nu); });
    }
  }

  $('solo-start').addEventListener('click', function () {
    var loeb = {
      distance: L.laesTal($('solo-distance').value),
      tid: 1, // pladsholder til kontrollen; den rigtige tid måles
      mellemtider: [],
      starttype: $('solo-starttype').value,
      pauseSek: L.pauseSekunder($('solo-pause-min').value, $('solo-pause-sek').value)
    };
    var forsinkelse = L.laesTal($('solo-forsinkelse').value);
    var fejl = L.kontrollerLoeb(loeb);
    if (!(forsinkelse >= 0)) fejl.push('Tid til at komme på plads skal være 0 eller mere.');
    if (fejl.length) { visBesked(fejl, { fejl: true }); return; }

    $('solo-start').disabled = true;
    taendSkaerm();
    // Lyden skal køre, før tonerne planlægges, ellers bliver starttidspunktet forkert.
    lyd.resume().then(function () {
      $('solo-afbryd').disabled = false;
      startKoersel(loeb, forsinkelse);
    }).catch(function (e) {
      visBesked(['Lyden kunne ikke startes: ' + e.message]);
      slipSkaerm();
      $('solo-start').disabled = false;
    });
  });

  function startKoersel(loeb, forsinkelse) {

    var oscillatorer = [];
    var klarOm = Math.max(forsinkelse - 3, 0);
    tone(klarOm, 440, 0.15, oscillatorer);                     // klartone 3 s før start
    var startTid = tone(forsinkelse, 880, 0.4, oscillatorer);  // startsignal
    koersel = { loeb: loeb, startTid: startTid, forrige: null, aktiv: true, oscillatorer: oscillatorer };
    var k = koersel;

    var nedtaelling = setInterval(function () {
      if (!k.aktiv) { clearInterval(nedtaelling); return; }
      var rest = (k.startTid - performance.now()) / 1000;
      if (rest > 0) startTekst('Start om ' + Math.ceil(rest) + ' s');
      else { startTekst('Løber …'); clearInterval(nedtaelling); }
    }, 200);

    function billede(tidspunkt) {
      if (!k.aktiv) return;
      var s = stribe();
      var sidenStart = (tidspunkt - k.startTid) / 1000;
      if (sidenStart > 0) {
        var andel = L.andelAendret(k.forrige, s, L.DETEKTION.taerskel);
        if (L.erMaalpassage(andel, sidenStart, L.DETEKTION)) {
          k.aktiv = false;
          var tid = Math.round(sidenStart * 100) / 100;
          k.loeb.tid = tid;
          gemLoeb(k.loeb);
          startTekst('Start');
          visBesked(['Målpassage registreret. Løbet er gemt i passet.'],
            { resultat: L.visTal(tid, 2) + ' s · ' + L.visTal(L.hastighed(k.loeb.distance, tid), 2) + ' m/s', bliv: true });
          slipSkaerm();
          $('solo-start').disabled = false;
          $('solo-afbryd').disabled = true;
          return;
        }
      }
      k.forrige = s;
      naesteBillede(billede);
    }
    naesteBillede(billede);
  }

  $('solo-afbryd').addEventListener('click', function () {
    if (koersel) {
      koersel.aktiv = false;
      koersel.oscillatorer.forEach(function (o) { try { o.stop(0); } catch (e) { /* allerede stoppet */ } });
    }
    startTekst('Start');
    visBesked(['Afbrudt. Løbet er ikke gemt.']);
    slipSkaerm();
    $('solo-start').disabled = false;
    $('solo-afbryd').disabled = true;
  });

  // ---- Offline ----
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js');
  }
})();
