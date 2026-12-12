const assert = require('assert');
const L = require('../logik.js');
let ok = 0;
function t(navn, fn) { fn(); ok++; console.log('OK  ' + navn); }

t('hastighed 30 m på 4,00 s = 7,5 m/s', () => assert.strictEqual(L.hastighed(30, 4), 7.5));
t('hastighed 60 m på 7,20 s = 8,333 m/s', () => assert.ok(Math.abs(L.hastighed(60, 7.2) - 8.3333333) < 1e-6));
t('hastighed afviser 0 og negative', () => { assert.strictEqual(L.hastighed(0, 4), null); assert.strictEqual(L.hastighed(30, 0), null); assert.strictEqual(L.hastighed(-1, 4), null); });
t('pause 3 min 30 s = 210 s', () => assert.strictEqual(L.pauseSekunder('3', '30'), 210));
t('pause med komma: 1,5 min = 90 s', () => assert.strictEqual(L.pauseSekunder('1,5', ''), 90));
t('pause ugyldig tekst giver null (fejl)', () => { assert.strictEqual(L.pauseSekunder('abc', '0'), null); assert.strictEqual(L.pauseSekunder('0', '-5'), null); });
t('pause tom = 0', () => assert.strictEqual(L.pauseSekunder('', ''), 0));
t('visPause 210 = 3:30, 65 = 1:05', () => { assert.strictEqual(L.visPause(210), '3:30'); assert.strictEqual(L.visPause(65), '1:05'); });
t('laesTal med komma', () => assert.strictEqual(L.laesTal('4,12'), 4.12));
t('laesTal tom = NaN', () => assert.ok(isNaN(L.laesTal(''))));
t('visTal med komma', () => assert.strictEqual(L.visTal(7.5, 2), '7,50'));

const gyldigt = { distance: 30, tid: 4.1, mellemtider: [{ distance: 10, tid: 1.9 }], starttype: 'Blokstart', pauseSek: 180 };
t('gyldigt løb giver ingen fejl', () => assert.deepStrictEqual(L.kontrollerLoeb(gyldigt), []));
t('manglende starttype giver fejl', () => assert.ok(L.kontrollerLoeb({ ...gyldigt, starttype: '' }).length === 1));
t('mellemtid længere end løbet giver fejl', () => assert.ok(L.kontrollerLoeb({ ...gyldigt, mellemtider: [{ distance: 40, tid: 1 }] }).length === 1));
t('mellemtid langsommere end samlet tid giver fejl', () => assert.ok(L.kontrollerLoeb({ ...gyldigt, mellemtider: [{ distance: 10, tid: 5 }] }).length === 1));
t('Solo har ikke flyvende start', () => assert.deepStrictEqual(L.SOLO_STARTTYPER, ['Blokstart', 'Trepunktsstart', 'Stående start']));
t('alle fire starttyper findes', () => assert.deepStrictEqual(L.STARTTYPER, ['Blokstart', 'Trepunktsstart', 'Stående start', 'Flyvende start']));

function lager() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m }; }
t('lagring: løb gemmes og hentes igen', () => {
  const lg = lager(); const d = L.hentData(lg);
  L.tilfoejLoeb(d, gyldigt); L.gemData(lg, d);
  const d2 = L.hentData(lg);
  assert.strictEqual(d2.pas.length, 1); assert.strictEqual(d2.pas[0].loeb.length, 1);
  const l = d2.pas[0].loeb[0];
  assert.strictEqual(l.distance, 30); assert.strictEqual(l.tid, 4.1); assert.strictEqual(l.starttype, 'Blokstart');
  assert.strictEqual(l.pauseSek, 180); assert.deepStrictEqual(l.mellemtider, [{ distance: 10, tid: 1.9 }]);
});
t('lagring: nyt pas adskiller løb', () => {
  const lg = lager(); const d = L.hentData(lg);
  L.tilfoejLoeb(d, gyldigt); L.startNytPas(d); L.tilfoejLoeb(d, gyldigt); L.tilfoejLoeb(d, gyldigt);
  assert.strictEqual(d.pas.length, 2); assert.strictEqual(L.aktueltPas(d).loeb.length, 2);
});
t('lagring: ødelagte data giver tom start i stedet for nedbrud', () => {
  const lg = lager(); lg.setItem(L.NOEGLE, '{ikke json'); assert.deepStrictEqual(L.hentData(lg).pas, []);
});

t('detektion: ens striber = 0 ændret', () => assert.strictEqual(L.andelAendret(new Uint8Array([10, 10, 10, 10]), new Uint8Array([10, 10, 10, 10]), 25), 0));
t('detektion: halvdelen ændret = 0,5', () => assert.strictEqual(L.andelAendret(new Uint8Array([10, 10, 10, 10]), new Uint8Array([200, 200, 10, 10]), 25), 0.5));
t('detektion: støj under tærsklen tæller ikke', () => assert.strictEqual(L.andelAendret(new Uint8Array([100, 100]), new Uint8Array([120, 80]), 25), 0));
t('detektion: ingen passage i spærretiden (0,5 s)', () => assert.strictEqual(L.erMaalpassage(1, 0.5, L.DETEKTION), false));
t('detektion: passage efter spærretid', () => assert.strictEqual(L.erMaalpassage(0.5, 4.0, L.DETEKTION), true));
t('detektion: for lille ændring er ikke passage', () => assert.strictEqual(L.erMaalpassage(0.1, 4.0, L.DETEKTION), false));
t('gråtoner: hvid = 255, sort = 0', () => assert.deepStrictEqual(Array.from(L.graatoner([255, 255, 255, 255, 0, 0, 0, 255])), [255, 0]));

// ---- Sprinttyper (0.2.0) ----
t('otte sprinttyper i den aftalte rækkefølge', () => assert.deepStrictEqual(L.SPRINTTYPER.map(x => x.navn),
  ['Almindelig (fladt)', 'Bakkesprint', 'Nedadbakke-sprint', 'Slædetræk', 'Anden modstand', 'Assisteret sprint', 'Vægtvest', 'Kurveløb']));
t('grader til procent: 5° = 8,75 %, 45° = 100 %', () => { assert.ok(Math.abs(L.gradTilProcent(5) - 8.7489) < 1e-3); assert.ok(Math.abs(L.gradTilProcent(45) - 100) < 1e-9); });
t('bakkesprint 5°: gyldig og beskrevet', () => {
  const r = L.laesSprinttype({ type: 'bakke', haeldning: '5' });
  assert.deepStrictEqual(r, { st: { type: 'bakke', haeldning: 5 }, fejl: [] });
  assert.strictEqual(L.beskrivSprinttype(r.st), 'Bakkesprint: 5,0° (8,7 %)');
});
t('nedadbakke 3°: gemmes som −3° og vises med minus', () => {
  const r = L.laesSprinttype({ type: 'nedad', haeldning: '3,0' });
  assert.deepStrictEqual(r.st, { type: 'nedad', haeldning: -3 });
  assert.strictEqual(L.beskrivSprinttype(r.st), 'Nedadbakke-sprint: −3,0° (−5,2 %)');
});
t('hældning skal være mellem 0 og 45', () => {
  assert.strictEqual(L.laesSprinttype({ type: 'bakke', haeldning: '' }).fejl.length, 1);
  assert.strictEqual(L.laesSprinttype({ type: 'bakke', haeldning: '0' }).fejl.length, 1);
  assert.strictEqual(L.laesSprinttype({ type: 'bakke', haeldning: '50' }).fejl.length, 1);
});
t('slædetræk 20 kg på græs, kropsvægt 75 kg = 27 %', () => {
  const r = L.laesSprinttype({ type: 'slaede', kg: '20', underlag: 'Græs', kropsvaegt: '75' });
  assert.deepStrictEqual(r, { st: { type: 'slaede', kg: 20, underlag: 'Græs', kropsvaegt: 75 }, fejl: [] });
  assert.strictEqual(L.beskrivSprinttype(r.st), 'Slædetræk: 20 kg (27 % af kropsvægt), græs');
});
t('slædetræk uden kropsvægt og med 12,5 kg', () => {
  const r = L.laesSprinttype({ type: 'slaede', kg: '12,5', underlag: 'Kunststof', kropsvaegt: '' });
  assert.strictEqual(L.beskrivSprinttype(r.st), 'Slædetræk: 12,5 kg, kunststof');
});
t('slædetræk kræver belastning og underlag', () => assert.strictEqual(L.laesSprinttype({ type: 'slaede', kg: '', underlag: '' }).fejl.length, 2));
t('anden modstand: kg kan udelades', () => {
  const r = L.laesSprinttype({ type: 'modstand', hjaelpemiddel: 'Faldskærm', kg: '' });
  assert.deepStrictEqual(r, { st: { type: 'modstand', hjaelpemiddel: 'Faldskærm' }, fejl: [] });
  assert.strictEqual(L.beskrivSprinttype(r.st), 'Anden modstand: faldskærm');
  assert.strictEqual(L.beskrivSprinttype(L.laesSprinttype({ type: 'modstand', hjaelpemiddel: 'Elastik', kg: '5' }).st), 'Anden modstand: elastik, 5 kg');
});
t('assisteret: faldskærm er ikke en mulighed', () => assert.strictEqual(L.laesSprinttype({ type: 'assisteret', hjaelpemiddel: 'Faldskærm' }).fejl.length, 1));
t('assisteret motoriseret 3 kg', () => assert.strictEqual(L.beskrivSprinttype(L.laesSprinttype({ type: 'assisteret', hjaelpemiddel: 'Motoriseret', kg: '3' }).st), 'Assisteret sprint: motoriseret, 3 kg'));
t('vægtvest 10 kg', () => assert.strictEqual(L.beskrivSprinttype(L.laesSprinttype({ type: 'vest', kg: '10' }).st), 'Vægtvest: 10 kg'));
t('vægtvest kræver belastning', () => assert.strictEqual(L.laesSprinttype({ type: 'vest', kg: '0' }).fejl.length, 1));
t('kurveløb: bane eller radius og retning', () => {
  assert.strictEqual(L.beskrivSprinttype(L.laesSprinttype({ type: 'kurve', bane: '3', radius: '', retning: 'Venstresving' }).st), 'Kurveløb: bane 3, venstresving');
  assert.strictEqual(L.beskrivSprinttype(L.laesSprinttype({ type: 'kurve', bane: '', radius: '36,5', retning: 'Højresving' }).st), 'Kurveløb: radius 36,5 m, højresving');
  assert.deepStrictEqual(L.laesSprinttype({ type: 'kurve', bane: '', radius: '', retning: '' }).fejl, ['Skriv bane eller radius.', 'Vælg retning.']);
  assert.strictEqual(L.laesSprinttype({ type: 'kurve', bane: '2,5', retning: 'Venstresving' }).fejl.length, 1);
});
t('almindelig: kort og lang tekst', () => {
  assert.strictEqual(L.beskrivSprinttype({ type: 'almindelig' }), 'Almindelig (fladt)');
  assert.strictEqual(L.beskrivSprinttype(undefined, true), 'Almindelig');
});
t('indstillinger: standard er almindelig, gemmes og hentes', () => {
  const lg = lager();
  assert.deepStrictEqual(L.hentIndstillinger(lg), { sprinttype: { type: 'almindelig' } });
  L.gemIndstillinger(lg, { sprinttype: { type: 'vest', kg: 10 } });
  assert.deepStrictEqual(L.hentIndstillinger(lg), { sprinttype: { type: 'vest', kg: 10 } });
  lg.setItem(L.NOEGLE_INDST, '{ødelagt'); assert.deepStrictEqual(L.hentIndstillinger(lg), { sprinttype: { type: 'almindelig' } });
});
t('løb gemmer sprinttype (kopi) og tilløb; uden sprinttype = almindelig', () => {
  const d = L.hentData(lager());
  const st = { type: 'bakke', haeldning: 5 };
  const l = L.tilfoejLoeb(d, { ...gyldigt, sprinttype: st });
  st.haeldning = 9;
  assert.deepStrictEqual(l.sprinttype, { type: 'bakke', haeldning: 5 });
  assert.deepStrictEqual(L.tilfoejLoeb(d, gyldigt).sprinttype, { type: 'almindelig' });
  assert.strictEqual(L.tilfoejLoeb(d, { ...gyldigt, starttype: 'Flyvende start', tilloeb: 20 }).tilloeb, 20);
  assert.ok(!('tilloeb' in L.tilfoejLoeb(d, gyldigt)));
});
t('flyvende start kræver tilløbsdistance', () => {
  assert.deepStrictEqual(L.kontrollerLoeb({ ...gyldigt, starttype: 'Flyvende start' }), ['Tilløbsdistance skal være større end 0.']);
  assert.deepStrictEqual(L.kontrollerLoeb({ ...gyldigt, starttype: 'Flyvende start', tilloeb: 20 }), []);
});

// ---- Forslag til sprintprogram (0.4.0) ----
const U0 = { slaede: false, bakke: false, blok: false, bane: false };
const valg = (o) => ({ niveau: 'begynder', fokus: 'acc', periode: 'forb', dage: 2, udstyr: { ...U0 }, ...o });
const alleDele = (p) => p.uger.flatMap(u => u.pas.flatMap(x => x.dele));
t('program: gyldige valg giver ingen fejl; manglende giver fejl', () => {
  assert.deepStrictEqual(L.kontrollerProgramValg(valg({}), '2026-12-12'), []);
  assert.strictEqual(L.kontrollerProgramValg({ udstyr: U0 }, '2026-12-12').length, 4);
});
t('program: nedtrapning kræver dato efter i dag og højst 3 uger frem', () => {
  assert.deepStrictEqual(L.kontrollerProgramValg(valg({ periode: 'ned' }), '2026-12-12'), ['Skriv konkurrencedatoen.']);
  assert.deepStrictEqual(L.kontrollerProgramValg(valg({ periode: 'ned', konkurrencedato: '2026-12-12' }), '2026-12-12'), ['Konkurrencedatoen skal ligge efter i dag.']);
  assert.strictEqual(L.kontrollerProgramValg(valg({ periode: 'ned', konkurrencedato: '2027-01-02' }), '2026-12-12').length, 0);
  assert.strictEqual(L.kontrollerProgramValg(valg({ periode: 'ned', konkurrencedato: '2027-01-03' }), '2026-12-12').length, 1);
});
t('program: 4 uger, uge 4 er let', () => {
  const p = L.lavProgram(valg({}), '2026-12-12');
  assert.strictEqual(p.uger.length, 4); assert.deepStrictEqual(p.uger.map(u => u.let), [false, false, false, true]);
});
t('program: hårde pas 2 ved 2-4 dage, 3 ved 5-6 dage, altid mindst 48 timer imellem', () => {
  const dagNr = { Mandag: 0, Tirsdag: 1, Onsdag: 2, Torsdag: 3, Fredag: 4, 'Lørdag': 5, 'Søndag': 6 };
  for (let d = 2; d <= 6; d++) {
    const uge = L.lavProgram(valg({ dage: d }), '2026-12-12').uger[0];
    assert.strictEqual(uge.pas.length, d);
    const h = uge.pas.filter(x => x.type === 'haard').map(x => dagNr[x.dag]);
    assert.strictEqual(h.length, d <= 4 ? 2 : 3);
    for (let i = 0; i < h.length; i++) { const naeste = i + 1 < h.length ? h[i + 1] : h[0] + 7; assert.ok(naeste - h[i] >= 2, 'dage ' + d); }
    assert.ok(uge.pas.filter(x => x.type !== 'haard').every(x => x.type === 'tempo' || x.type === 'teknik'));
  }
});
t('program: kun sprint og teknik (ingen styrke, plyometri eller Nordic)', () => {
  const tekst = JSON.stringify(['acc', 'maks', 'hu', 'alsidig'].map(f => L.lavProgram(valg({ fokus: f, dage: 6, udstyr: { slaede: true, bakke: true, blok: true, bane: true } }), '2026-12-12')));
  assert.ok(!/styrke|plyometri|nordic/i.test(tekst));
});
t('program: begynder acceleration 20 m, 2 min, 5 -> 6 -> 7 løb (100-150 m), let uge 4 løb (43 % mindre)', () => {
  const p = L.lavProgram(valg({}), '2026-12-12');
  const acc = p.uger.map(u => u.pas[0].dele[0]);
  assert.deepStrictEqual(acc.map(d => d.gentagelser), [5, 6, 7, 4]); // 100/20; 125/20=6,25; 150/20=7,5 men højst 150 m = 7; 7 × 0,6 = 4,2
  assert.ok(acc.every(d => d.distance === 20 && d.pause === '2 min' && d.starttype === 'Trepunktsstart'));
});
t('program: elite flyvende 30 m med 40 m tilløb og 12-15 min pause; startblok giver blokstart', () => {
  const p = L.lavProgram(valg({ niveau: 'elite', fokus: 'maks', udstyr: { ...U0, blok: true, bane: true } }), '2026-12-12');
  const [acc, flyv] = p.uger[0].pas[0].dele;
  assert.strictEqual(acc.starttype, 'Blokstart'); assert.strictEqual(acc.gentagelser, 5); // fast: 200/40
  assert.deepStrictEqual([flyv.distance, flyv.tilloeb, flyv.pause, flyv.gentagelser], [30, 40, '12-15 min', 4]); // 120/30
  assert.strictEqual(p.uger[2].pas[0].dele[1].gentagelser, 5); // 150/30
  assert.strictEqual(p.uger[2].pas[0].dele[0].gentagelser, 5); // anden del står fast
});
t('program: modstand kun i forberedelse og kun med slæde eller bakke', () => {
  const navne = (o) => alleDele(L.lavProgram(valg(o), '2026-12-12')).map(d => d.oevelse);
  assert.ok(!navne({}).includes('Slædetræk'));
  assert.ok(navne({ udstyr: { ...U0, slaede: true } }).includes('Slædetræk'));
  assert.ok(navne({ udstyr: { ...U0, bakke: true } }).includes('Bakkesprint op'));
  const begge = navne({ udstyr: { ...U0, slaede: true, bakke: true } });
  assert.ok(begge.includes('Slædetræk') && begge.includes('Bakkesprint op'));
  assert.ok(!navne({ periode: 'konk', udstyr: { ...U0, slaede: true, bakke: true } }).some(n => n === 'Slædetræk' || n === 'Bakkesprint op'));
});
t('program: løb over 60 m kun med bane', () => {
  for (const f of ['hu', 'alsidig']) {
    const uden = alleDele(L.lavProgram(valg({ niveau: 'elite', fokus: f, dage: 6 }), '2026-12-12'));
    assert.ok(uden.every(d => d.distance <= 60), f);
    const med = alleDele(L.lavProgram(valg({ niveau: 'elite', fokus: f, dage: 6, udstyr: { ...U0, bane: true } }), '2026-12-12'));
    assert.ok(med.some(d => d.distance > 60), f);
  }
  const hu = L.lavProgram(valg({ niveau: 'elite', fokus: 'hu', udstyr: { ...U0, bane: true } }), '2026-12-12').uger[0].pas;
  assert.deepStrictEqual([hu[0].dele[0].oevelse, hu[1].dele[0].oevelse], ['Hastighedsudholdenhed', 'Specifik hastighedsudholdenhed']);
  assert.deepStrictEqual([hu[1].dele[0].distance, hu[1].dele[0].gentagelser, hu[1].dele[0].pause], [150, 4, '20-30 min']);
});
t('program: hastighedsudholdenhed øvet uge 1 = 3 serier × 5 × 70 m = 1050 m (900-1400 m)', () => {
  const d = L.lavProgram(valg({ niveau: 'oevet', fokus: 'hu', udstyr: { ...U0, bane: true } }), '2026-12-12').uger[0].pas[0].dele[0];
  assert.deepStrictEqual([d.serier, d.gentagelser, d.distance, d.pause, d.seriePause, d.intensitet], [3, 5, 70, '3 min', '10 min', '90-95 % af topfart']);
});
t('program: nedtrapning 3 uger med 40, 50 og 60 % mindre volumen end uge 3', () => {
  const p = L.lavProgram(valg({ periode: 'ned', konkurrencedato: '2027-01-02' }), '2026-12-12'); // 21 dage
  assert.strictEqual(p.uger.length, 3);
  assert.deepStrictEqual(p.uger.map(u => u.pas[0].dele[0].gentagelser), [4, 3, 3]); // uge 3 = 7 løb; 4 = 43 % mindre, 3 = 57 % mindre
  assert.ok(p.uger[0].overskrift.includes('40 %') && p.uger[2].overskrift.includes('60 %'));
  // 12/12 er en lørdag: uge 2 (19/12-20/12) har ingen pas ved 2 dage (mandag og torsdag) og udelades.
  assert.strictEqual(L.lavProgram(valg({ periode: 'ned', konkurrencedato: '2026-12-20' }), '2026-12-12').uger.length, 1);
  assert.strictEqual(L.lavProgram(valg({ periode: 'ned', konkurrencedato: '2026-12-14' }), '2026-12-12').uger.length, 0);
});
t('program: teknik i opvarmningen (3 øvelser) og teknikpas med fokuspunkt', () => {
  const p = L.lavProgram(valg({ niveau: 'oevet', dage: 4 }), '2026-12-12');
  const navne = L.TEKNIK.map(x => x.navn);
  p.uger.forEach(u => u.pas.filter(x => x.type === 'haard').forEach(x => { assert.strictEqual(x.opvarmning.length, 3); assert.ok(x.opvarmning.every(o => navne.includes(o.oevelse) && o.fokus)); }));
  const tp = p.uger[0].pas.find(x => x.type === 'teknik');
  assert.strictEqual(tp.dele.length, 5); assert.ok(tp.dele.every(o => o.gentagelser === 2 && o.distance === 25 && o.intensitet === 'Roligt tempo (under 70 % af topfart)'));
});
t('program: elite flyvende uden bane: 20 m med 40 m tilløb (højst 60 m i alt)', () => {
  const f = L.lavProgram(valg({ niveau: 'elite', fokus: 'maks' }), '2026-12-12').uger[0].pas[0].dele[1];
  assert.deepStrictEqual([f.distance, f.tilloeb, f.gentagelser], [20, 40, 6]); // 120/20
});
t('program: nedtrapning har kun pas fra i dag og før konkurrencedagen, med dato', () => {
  const p = L.lavProgram(valg({ periode: 'ned', konkurrencedato: '2026-12-15', dage: 6 }), '2026-12-12'); // lørdag til tirsdag
  assert.strictEqual(p.uger.length, 1);
  assert.deepStrictEqual(p.uger[0].pas.map(x => x.dag), ['Lørdag 12/12', 'Mandag 14/12']);
});
t('program: alle kombinationer: uge 1-3 inden for intervallerne, intet over 60 m uden bane, let uge 30-50 % og nedtrapning 40-60 % mindre', () => {
  const vol = d => (d.serier || 1) * d.gentagelser * d.distance;
  const afv = [];
  for (const niveau of ['begynder', 'oevet', 'elite']) for (const fokus of ['acc', 'maks', 'hu', 'alsidig']) for (const periode of ['forb', 'konk', 'ned']) for (let dage = 2; dage <= 6; dage++) for (const bane of [false, true]) {
    const v = valg({ niveau, fokus, periode, dage, udstyr: { slaede: true, bakke: true, blok: false, bane } });
    if (periode === 'ned') v.konkurrencedato = '2027-01-02';
    const p = L.lavProgram(v, '2026-12-12'); const T = L.NIVEAU_TAL[niveau];
    p.uger.forEach(u => u.pas.forEach(x => x.dele.forEach(d => { if (!bane && d.distance + (d.tilloeb || 0) > 60) afv.push('over 60 m: ' + d.oevelse); })));
    if (periode === 'ned') {
      const ref = L.lavProgram({ ...v, periode: 'konk' }, '2026-12-12').uger[2];
      p.uger.forEach(u => u.pas.forEach(x => {
        const r = ref.pas.find(y => y.dag === x.dag.split(' ')[0]); if (!r || r.type !== x.type || x.type === 'teknik') return;
        x.dele.forEach((d, k) => { const red = 1 - vol(d) / vol(r.dele[k]); if ((red < 0.4 - 1e-9 || red > 0.6 + 1e-9) && !(niveau === 'begynder' && d.oevelse === 'Specifik hastighedsudholdenhed')) afv.push('nedtrapning ' + red); });
      }));
    } else {
      p.uger.slice(0, 3).forEach(u => u.pas.forEach(x => x.dele.forEach(d => {
        const m = { Acceleration: T.acc.volumen, 'Flyvende sprint': T.flyv.volumen, 'Tempoløb': T.tempo.volumen, 'Slædetræk': T.modstand.volumen, 'Bakkesprint op': T.modstand.volumen, Hastighedsudholdenhed: T.hu.volumen }[d.oevelse];
        if (m && (vol(d) < m[0] || vol(d) > m[1])) afv.push(niveau + ' ' + d.oevelse + ' ' + vol(d));
      })));
      p.uger[3].pas.forEach((x, j) => { const y = p.uger[2].pas[j]; if (x.type !== y.type || x.type === 'teknik') return; x.dele.forEach((d, k) => { const red = 1 - vol(d) / vol(y.dele[k]); if (red < 0.3 || red > 0.5) afv.push('let uge ' + red); }); });
    }
  }
  assert.deepStrictEqual([...new Set(afv)], []);
});
t('program: volumen stiger hver uge i uge 1-3, hvor heltal tillader det', () => {
  const vol = d => (d.serier || 1) * d.gentagelser * d.distance;
  const flade = new Set();
  for (const niveau of ['begynder', 'oevet', 'elite']) for (const fokus of ['acc', 'maks', 'hu', 'alsidig']) for (const bane of [false, true]) {
    const p = L.lavProgram(valg({ niveau, fokus, dage: 6, udstyr: { ...U0, slaede: true, bane } }), '2026-12-12');
    // Hårde pas: den første del (ved maks. hastighed og alsidigt tredje pas er det den flyvende del) følger ugens stigning.
    const haarde = u => p.uger[u].pas.filter(x => x.type === 'haard');
    haarde(0).forEach((x, h) => { const k = fokus === 'maks' || (fokus === 'alsidig' && h === 2) ? 1 : 0; const v = [0, 1, 2].map(u => vol(haarde(u)[h].dele[k])); if (!(v[0] < v[1] && v[1] < v[2])) flade.add(niveau + ' ' + x.dele[k].oevelse + (bane ? ' bane' : '') + ': ' + v.join('/')); });
    // Tempo: samme del hver gang, uanset hvilken uge den ligger i.
    const tempo = [0, 1, 2].map(u => p.uger[u].pas.find(x => x.type === 'tempo')).map(x => vol(x.dele[0]));
    if (!(tempo[0] < tempo[1] && tempo[1] < tempo[2])) flade.add(niveau + ' Tempoløb' + (bane ? ' bane' : '') + ': ' + tempo.join('/'));
  }
  // Kendte undtagelser: kun ét eller to mulige antal inden for intervallet.
  assert.deepStrictEqual([...flade].sort(), ['begynder Specifik hastighedsudholdenhed bane: 200/200/300', 'elite Flyvende sprint bane: 120/120/150', 'elite Flyvende sprint: 120/140/140', 'elite Tempoløb bane: 1800/1800/1800', 'oevet Specifik hastighedsudholdenhed bane: 360/360/480', 'oevet Tempoløb bane: 1400/1400/1600']);
});
t('program: tekst for en del', () => {
  assert.strictEqual(L.beskrivDel({ oevelse: 'Flyvende sprint', distance: 10, tilloeb: 20, gentagelser: 5, pause: '4 min', intensitet: 'Maksimal (mindst 95 % af topfart)', starttype: 'Flyvende start' }),
    'Flyvende sprint: 5 × 10 m med 20 m tilløb, pause 4 min. Flyvende start. Maksimal (mindst 95 % af topfart).');
});
t('program: gemmes og hentes; ødelagt = intet', () => {
  const lg = lager(); assert.strictEqual(L.hentProgram(lg), null);
  const p = L.lavProgram(valg({}), '2026-12-12'); L.gemProgram(lg, p);
  assert.deepStrictEqual(L.hentProgram(lg), p);
  lg.setItem(L.NOEGLE_PROGRAM, '{x'); assert.strictEqual(L.hentProgram(lg), null);
});

console.log('\n' + ok + ' test bestået.');
