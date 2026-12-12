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
      if (knap.dataset.fane !== 'indst') stopMaaling();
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
  // Tilløbsdistance vises kun ved flyvende start.
  $('ind-starttype').addEventListener('change', function () {
    $('ind-tilloeb-felt').style.display = $('ind-starttype').value === 'Flyvende start' ? 'block' : 'none';
  });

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
      pauseSek: L.pauseSekunder($('ind-pause-min').value, $('ind-pause-sek').value),
      sprinttype: L.hentIndstillinger(lager).sprinttype
    };
    if (loeb.starttype === 'Flyvende start') loeb.tilloeb = L.laesTal($('ind-tilloeb').value);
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
    t.innerHTML = '<thead><tr><th>#</th><th>Distance</th><th>Tid</th><th>m/s</th><th>Start</th><th>Type</th><th>Pause</th><th>Mellemtider</th></tr></thead>';
    var tb = document.createElement('tbody');
    pas.loeb.forEach(function (l, i) {
      var tr = document.createElement('tr');
      var mt = (l.mellemtider || []).map(function (m) { return L.visTal(m.distance, 0) + ' m: ' + L.visTal(m.tid, 2) + ' s'; }).join('<br>');
      [String(i + 1), L.visTal(l.distance, 0) + ' m', L.visTal(l.tid, 2) + ' s', L.visTal(L.hastighed(l.distance, l.tid), 2),
        l.starttype + (l.tilloeb ? ' (' + L.visTal(l.tilloeb, 0) + ' m tilløb)' : ''), L.beskrivSprinttype(l.sprinttype, true),
        L.visPause(l.pauseSek), mt].forEach(function (v, k) {
        var td = document.createElement('td');
        if (k === 7) td.innerHTML = v; else td.textContent = v;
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

  // ---- Indstillinger: sprinttype ----
  function fyldValg(id, valg, foerste) {
    var sel = $(id), gl = sel.value;
    sel.innerHTML = '';
    var tom = document.createElement('option');
    tom.value = ''; tom.textContent = foerste || 'Vælg';
    sel.appendChild(tom);
    valg.forEach(function (v) {
      var o = document.createElement('option');
      if (typeof v === 'string') { o.value = v; o.textContent = v; } else { o.value = v.id; o.textContent = v.navn; }
      sel.appendChild(o);
    });
    sel.value = gl;
    if (sel.value !== gl) sel.value = '';
  }
  L.SPRINTTYPER.forEach(function (t) {
    var o = document.createElement('option');
    o.value = t.id; o.textContent = t.navn;
    $('st-type').appendChild(o);
  });
  fyldValg('st-underlag', L.UNDERLAG);
  fyldValg('st-retning', L.RETNINGER);

  var KG_TEKST = { slaede: 'Belastning (kg)', vest: 'Belastning (kg)', modstand: 'Modstand (kg), kan udelades', assisteret: 'Assistance (kg), kan udelades' };
  // Viser kun felterne til den valgte type.
  function visTypeFelter() {
    var type = $('st-type').value;
    document.querySelectorAll('.st-felter').forEach(function (d) {
      d.style.display = d.dataset.typer.split(' ').indexOf(type) >= 0 ? 'block' : 'none';
    });
    if (KG_TEKST[type]) $('st-kg-tekst').textContent = KG_TEKST[type];
    if (type === 'modstand') fyldValg('st-hjaelpemiddel', L.MODSTAND_TYPER);
    if (type === 'assisteret') fyldValg('st-hjaelpemiddel', L.ASSIST_TYPER);
    if (type !== 'bakke' && type !== 'nedad') stopMaaling();
  }
  function visProcent() {
    var g = L.laesTal($('st-haeldning').value);
    var ord = $('st-type').value === 'nedad' ? 'fald' : 'stigning';
    $('st-procent').textContent = g > 0 && g < 45 ? '= ' + L.visTal(L.gradTilProcent(g), 1) + ' % ' + ord : '';
  }
  $('st-type').addEventListener('change', function () { visTypeFelter(); visProcent(); });
  $('st-haeldning').addEventListener('input', visProcent);

  // Linjen under Solo og Indtast med den gemte sprinttype.
  function visValgtType() {
    var tekst = L.beskrivSprinttype(L.hentIndstillinger(lager).sprinttype);
    document.querySelectorAll('.valgt-type').forEach(function (p) { p.textContent = tekst; });
  }

  // Fyld formularen med de gemte indstillinger.
  (function () {
    var st = L.hentIndstillinger(lager).sprinttype;
    $('st-type').value = st.type;
    visTypeFelter();
    if (st.haeldning !== undefined) $('st-haeldning').value = L.visTal(Math.abs(st.haeldning), 1);
    if (st.kg !== undefined) $('st-kg').value = String(st.kg).replace('.', ',');
    if (st.underlag) $('st-underlag').value = st.underlag;
    if (st.kropsvaegt !== undefined) $('st-kropsvaegt').value = String(st.kropsvaegt).replace('.', ',');
    if (st.hjaelpemiddel) $('st-hjaelpemiddel').value = st.hjaelpemiddel;
    if (st.bane !== undefined) $('st-bane').value = String(st.bane);
    if (st.radius !== undefined) $('st-radius').value = String(st.radius).replace('.', ',');
    if (st.retning) $('st-retning').value = st.retning;
    visProcent();
    visValgtType();
  })();

  $('st-gem').addEventListener('click', gemIndst);
  function gemIndst() {
    var res = L.laesSprinttype({
      type: $('st-type').value, haeldning: $('st-haeldning').value, kg: $('st-kg').value,
      underlag: $('st-underlag').value, kropsvaegt: $('st-kropsvaegt').value, hjaelpemiddel: $('st-hjaelpemiddel').value,
      bane: $('st-bane').value, radius: $('st-radius').value, retning: $('st-retning').value
    });
    visFejl('st-fejl', res.fejl);
    if (res.fejl.length) { $('st-besked').textContent = ''; return; }
    var indst = L.hentIndstillinger(lager);
    indst.sprinttype = res.st;
    L.gemIndstillinger(lager, indst);
    visValgtType();
    $('st-besked').textContent = 'Gemt: ' + L.beskrivSprinttype(res.st) + '.';
  }

  // ---- Vaterpas: hældning fra telefonens bevægelsessensor ----
  // Telefonen ligger på underlaget med den lange side i løberetningen; hældningen er vinklen om den korte akse (beta).
  var MAAL_ANTAL = 10;     // gennemsnit af de seneste målinger, så tallet ikke hopper
  var maalinger = [];
  var maalerAktiv = false;
  var retninger = [];      // med fortegn: positiv = telefonens top ligger højest
  // Vaterpas: rør på langs af skærmen, mærkestreg for hver 5°, op til 20° i hver retning.
  var VP_MAKS = 20;
  var VP_PX = 6.5;         // pixel pr. grad
  var VP_MIDTE = 150;      // midten af røret (røret er 300 px højt)
  (function () {
    var roer = $('vp-roer');
    [-20, -15, -10, -5, 5, 10, 15, 20].forEach(function (g) {
      var m = document.createElement('div');
      m.className = 'vp-maerke';
      m.style.top = (VP_MIDTE - g * VP_PX) + 'px';
      roer.appendChild(m);
    });
    [-1, 1].forEach(function (s) { // to streger om midten, boblen står mellem dem
      var m = document.createElement('div');
      m.className = 'vp-midte';
      m.style.top = (VP_MIDTE + s * 15) + 'px';
      roer.appendChild(m);
    });
  })();
  function visBoble(g) {
    var v = Math.max(-VP_MAKS, Math.min(VP_MAKS, g));
    var b = $('vp-boble');
    b.style.top = (VP_MIDTE - v * VP_PX) + 'px';
    b.hidden = false;
  }
  var maalTimer = null;
  function maaling(e) {
    if (e.beta == null) return;
    clearTimeout(maalTimer);
    maalinger.push(Math.abs(e.beta));
    if (maalinger.length > MAAL_ANTAL) maalinger.shift();
    retninger.push(e.beta);
    if (retninger.length > MAAL_ANTAL) retninger.shift();
    visBoble(retninger.reduce(function (a, b) { return a + b; }, 0) / retninger.length);
    var g = maalinger.reduce(function (a, b) { return a + b; }, 0) / maalinger.length;
    $('vp-tal').textContent = 'Hældning: ' + L.visTal(g, 1) + '° (' + L.visTal(L.gradTilProcent(g), 1) + ' %)';
    $('st-brug').disabled = false;
  }
  function stopMaaling() {
    if (!maalerAktiv) return;
    maalerAktiv = false;
    $('st-vaterpas').hidden = true;
    clearTimeout(maalTimer);
    window.removeEventListener('deviceorientation', maaling);
  }
  function startMaaling() {
    stopMaaling();
    maalinger = [];
    retninger = [];
    $('st-brug').disabled = true;
    $('st-maaling').textContent = '';
    $('vp-tal').textContent = 'Måler …';
    $('vp-boble').hidden = true;
    $('st-vaterpas').hidden = false;
    maalerAktiv = true;
    window.addEventListener('deviceorientation', maaling);
    maalTimer = setTimeout(function () {
      if (!maalinger.length) { stopMaaling(); $('st-maaling').textContent = 'Telefonen giver ingen målinger fra bevægelsessensoren.'; }
    }, 3000);
  }
  $('st-maal').addEventListener('click', function () {
    var DOE = window.DeviceOrientationEvent;
    if (!DOE) { $('st-maaling').textContent = 'Telefonen giver ingen målinger fra bevægelsessensoren.'; return; }
    // iPhone kræver tilladelse til bevægelsessensoren første gang.
    if (typeof DOE.requestPermission === 'function') {
      DOE.requestPermission().then(function (svar) {
        if (svar === 'granted') startMaaling();
        else $('st-maaling').textContent = 'Tilladelse til bevægelsessensoren blev ikke givet.';
      }).catch(function () { $('st-maaling').textContent = 'Tilladelse til bevægelsessensoren blev ikke givet.'; });
    } else {
      startMaaling();
    }
  });
  $('st-brug').addEventListener('click', function () {
    if (!maalinger.length) return;
    var g = maalinger.reduce(function (a, b) { return a + b; }, 0) / maalinger.length;
    stopMaaling();
    $('st-haeldning').value = L.visTal(g, 1);
    $('st-brug').disabled = true;
    $('st-maaling').textContent = '';
    visProcent();
    gemIndst();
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

  // ---- Vindue midt på skærmen: bliver stående, til der trykkes OK ----
  // type: 'resultat', 'afbrudt' eller 'fejl' (farven på striben øverst); titel: overskrift;
  // linjer: tekster; tid og fart: vises stort øverst ved et resultat (valgfri).
  var vindue = $('vindue');
  function visVindue(type, titel, linjer, tid, fart) {
    $('vindue-kort').className = 'vindue-kort vindue-' + type;
    $('vindue-titel').textContent = titel;
    var indhold = $('vindue-indhold');
    indhold.innerHTML = '';
    function linje(tekst, klasse) {
      var el = document.createElement('p');
      if (klasse) el.className = klasse;
      el.textContent = tekst;
      indhold.appendChild(el);
    }
    if (tid) linje(tid, 'stor-tid');
    if (fart) linje(fart, 'fart');
    linjer.forEach(function (t) { linje(t); });
    vindue.classList.add('vis');
  }
  $('vindue-ok').addEventListener('click', function () { vindue.classList.remove('vis'); });

  function startTekst(t) { $('solo-start').textContent = t; }

  // ---- Start er låst, til alt er i orden; knappen viser det første, der mangler ----
  var kameraKlar = false;
  var koerer = false;
  function mangler() {
    if (!kameraKlar) return 'Tænd kameraet først';
    if (!(L.laesTal($('solo-distance').value) > 0)) return 'Udfyld distance';
    if (L.SOLO_STARTTYPER.indexOf($('solo-starttype').value) < 0) return 'Vælg starttype';
    if (L.pauseSekunder($('solo-pause-min').value, $('solo-pause-sek').value) == null) return 'Ret pausen';
    if (!(L.laesTal($('solo-forsinkelse').value) >= 0)) return 'Ret tid til at komme på plads';
    return null;
  }
  // Kameraknappen kan ikke trykkes, mens tiden kører.
  function saetKoerer(v) {
    koerer = v;
    $('solo-kamera').disabled = v;
  }
  function opdaterStart() {
    if (koerer) return; // under nedtælling og løb viser knappen nedtællingen
    var m = mangler();
    startTekst(m || 'Start');
    $('solo-start').disabled = !!m;
  }
  ['solo-distance', 'solo-starttype', 'solo-pause-min', 'solo-pause-sek', 'solo-forsinkelse'].forEach(function (id) {
    $(id).addEventListener('input', opdaterStart);
    $(id).addEventListener('change', opdaterStart);
  });
  opdaterStart();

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

  // Sluk kameraet: stop billedet, og lås Start igen.
  function slukKamera() {
    if (stroem) stroem.getTracks().forEach(function (t) { t.stop(); });
    stroem = null;
    video.srcObject = null;
    kameraKlar = false;
    $('solo-kamera').textContent = 'Tænd kamera';
    opdaterStart();
  }

  $('solo-kamera').addEventListener('click', function () {
    if (kameraKlar) { slukKamera(); return; }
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
        kameraKlar = true;
        $('solo-kamera').textContent = 'Sluk kamera';
        opdaterStart();
      })
      .catch(function (e) {
        kameraKlar = false;
        opdaterStart();
        visVindue('fejl', 'Fejl', ['Kameraet kunne ikke tændes: ' + e.message]);
      });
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
      pauseSek: L.pauseSekunder($('solo-pause-min').value, $('solo-pause-sek').value),
      sprinttype: L.hentIndstillinger(lager).sprinttype
    };
    var forsinkelse = L.laesTal($('solo-forsinkelse').value);
    if (mangler()) return; // knappen er låst, så det sker ikke

    saetKoerer(true);
    $('solo-start').disabled = true;
    taendSkaerm();
    // Lyden skal køre, før tonerne planlægges, ellers bliver starttidspunktet forkert.
    lyd.resume().then(function () {
      $('solo-afbryd').disabled = false;
      startKoersel(loeb, forsinkelse);
    }).catch(function (e) {
      visVindue('fejl', 'Fejl', ['Lyden kunne ikke startes: ' + e.message]);
      slipSkaerm();
      saetKoerer(false);
      opdaterStart();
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
          visVindue('resultat', 'Resultat', ['Løbet er gemt i passet.'],
            L.visTal(tid, 2) + ' s', L.visTal(L.hastighed(k.loeb.distance, tid), 2) + ' m/s');
          slipSkaerm();
          saetKoerer(false);
          opdaterStart();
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
    visVindue('afbrudt', 'Afbrudt', ['Afbrudt. Løbet er ikke gemt.']);
    slipSkaerm();
    saetKoerer(false);
    opdaterStart();
    $('solo-afbryd').disabled = true;
  });

  // ---- Program: forslag til sprintprogram ----
  fyldValg('pr-niveau', L.NIVEAUER);
  fyldValg('pr-fokus', L.FOKUSER);
  fyldValg('pr-periode', L.PERIODER);
  fyldValg('pr-dage', ['2', '3', '4', '5', '6']);
  L.UDSTYR.forEach(function (u) {
    var lab = document.createElement('label');
    lab.className = 'afkryds';
    lab.innerHTML = '<input type="checkbox" id="pr-u-' + u.id + '"><span></span>';
    lab.querySelector('span').textContent = u.navn;
    $('pr-udstyr').appendChild(lab);
  });
  // Konkurrencedatoen vises kun ved nedtrapning.
  function visDatoFelt() { $('pr-dato-felt').style.display = $('pr-periode').value === 'ned' ? 'block' : 'none'; }
  $('pr-periode').addEventListener('change', visDatoFelt);
  function idagTekst() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function visPlan(p) {
    var ud = $('pr-plan');
    ud.innerHTML = '';
    if (!p) return;
    if (!p.uger.length) {
      var ingen = document.createElement('p');
      ingen.className = 'status';
      ingen.textContent = 'Der er ingen træningsdage før konkurrencen med det valgte antal dage pr. uge.';
      ud.appendChild(ingen);
      return;
    }
    p.uger.forEach(function (u) {
      var h = document.createElement('h3');
      h.className = 'pr-uge';
      h.textContent = u.overskrift;
      ud.appendChild(h);
      u.pas.forEach(function (pas) {
        var kort = document.createElement('div');
        kort.className = 'pr-pas';
        var h4 = document.createElement('h4');
        h4.textContent = pas.dag + ': ' + pas.titel;
        kort.appendChild(h4);
        function liste(overskrift, dele) {
          if (overskrift) { var pp = document.createElement('p'); pp.textContent = overskrift; kort.appendChild(pp); }
          var ul = document.createElement('ul');
          dele.forEach(function (d) { var li = document.createElement('li'); li.textContent = L.beskrivDel(d); ul.appendChild(li); });
          kort.appendChild(ul);
        }
        if (pas.opvarmning) liste('Teknik i opvarmningen', pas.opvarmning);
        liste(pas.opvarmning ? 'Sprint' : '', pas.dele);
        ud.appendChild(kort);
      });
    });
  }
  // Det gemte forslag og de valgte oplysninger vises igen.
  function visPlanIgen() {
    var p = L.hentProgram(lager);
    if (!p) return;
    var v = p.valg || {};
    $('pr-niveau').value = v.niveau || '';
    $('pr-fokus').value = v.fokus || '';
    $('pr-periode').value = v.periode || '';
    $('pr-dato').value = v.konkurrencedato || '';
    $('pr-dage').value = v.dage ? String(v.dage) : '';
    L.UDSTYR.forEach(function (u) { $('pr-u-' + u.id).checked = !!(v.udstyr && v.udstyr[u.id]); });
    visDatoFelt();
    visPlan(p);
  }
  visPlanIgen();
  $('pr-lav').addEventListener('click', function () {
    var udstyr = {};
    L.UDSTYR.forEach(function (u) { udstyr[u.id] = $('pr-u-' + u.id).checked; });
    var v = { niveau: $('pr-niveau').value, fokus: $('pr-fokus').value, periode: $('pr-periode').value,
      dage: Number($('pr-dage').value), udstyr: udstyr };
    if (v.periode === 'ned') v.konkurrencedato = $('pr-dato').value;
    var idag = idagTekst();
    var fejl = L.kontrollerProgramValg(v, idag);
    visFejl('pr-fejl', fejl);
    if (fejl.length) return;
    var p = L.lavProgram(v, idag);
    L.gemProgram(lager, p);
    visPlan(p);
  });

  // ---- Offline ----
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js');
  }
})();
