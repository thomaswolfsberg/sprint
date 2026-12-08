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

console.log('\n' + ok + ' test bestået.');
