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

console.log('\n' + ok + ' test bestået.');
