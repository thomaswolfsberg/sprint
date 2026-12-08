// Ende-til-ende-test i Chrome med falsk kamera.
// Kør: PLAYWRIGHT=<sti til playwright> node test/e2e.js <url> <testvideo.y4m>
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('assert');
(async () => {
  const [url, video] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: [
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    '--use-file-for-fake-video-capture=' + video, '--autoplay-policy=no-user-gesture-required'] });
  const s = await b.newPage();
  // Chrome har ikke iPhonens lydtype; en attrap gør det muligt at se, hvad appen sætter den til.
  await s.addInitScript(() => { if (!navigator.audioSession) Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } }); });
  const fejl = [];
  s.on('pageerror', e => fejl.push(e.message));
  s.on('console', m => { if (m.type() === 'error') fejl.push(m.text()); });
  await s.goto(url);
  const ok = n => console.log('OK  ' + n);

  // Manuel indtastning
  await s.click('nav button[data-fane="indtast"]');
  await s.click('#ind-gem');
  assert.ok((await s.textContent('#ind-fejl')).includes('Distance')); ok('tom formular afvises med fejltekst');
  await s.fill('#ind-distance', '30'); await s.fill('#ind-tid', '4'); await s.selectOption('#ind-starttype', 'Blokstart');
  await s.fill('#ind-pause-min', 'abc'); await s.click('#ind-gem');
  assert.ok((await s.textContent('#ind-fejl')).includes('Pause')); ok('ugyldig pause afvises med fejltekst');
  await s.fill('#ind-distance', '30'); await s.fill('#ind-tid', '4,12');
  await s.click('#ind-tilfoej-mellemtid');
  await s.fill('.mt-distance', '10'); await s.fill('.mt-tid', '1,85');
  await s.selectOption('#ind-starttype', 'Blokstart');
  await s.fill('#ind-pause-min', '3'); await s.fill('#ind-pause-sek', '0');
  await s.click('#ind-gem');
  const besked = await s.textContent('#ind-besked');
  assert.strictEqual(besked, 'Gemt: 30 m på 4,12 s (7,28 m/s).'); ok('manuelt løb gemt: ' + besked);

  // Passet
  await s.click('nav button[data-fane="pas"]');
  let raekker = await s.$$eval('#pas-liste tbody tr', r => r.map(x => Array.from(x.cells).map(c => c.innerText)));
  assert.deepStrictEqual(raekker[0], ['1', '30 m', '4,12 s', '7,28', 'Blokstart', '3:00', '10 m: 1,85 s']);
  ok('passet viser løbet: ' + raekker[0].join(' | '));

  // Solo med falsk kamera
  await s.click('nav button[data-fane="solo"]');
  const soloTyper = await s.$$eval('#solo-starttype option', o => o.map(x => x.value).filter(Boolean));
  assert.deepStrictEqual(soloTyper, ['Blokstart', 'Trepunktsstart', 'Stående start']); ok('Solo har ikke flyvende start: ' + soloTyper.join(', '));
  const indTyper = await s.$$eval('#ind-starttype option', o => o.map(x => x.value).filter(Boolean));
  assert.strictEqual(indTyper.length, 4); ok('Indtast har stadig alle fire starttyper');
  // Kamerabilledet står over knapperne, og der er ingen tekst under knapperne
  const raekkefoelge = await s.$$eval('#fane-solo .kamera, #fane-solo .knapper', e => e.map(x => x.className));
  assert.deepStrictEqual(raekkefoelge, ['kamera', 'knapper']); ok('kamerabilledet står over knapperne');
  assert.strictEqual(await s.$$eval('#solo-status, #solo-resultat, #solo-fejl', e => e.length), 0); ok('ingen tekst under knapperne');
  assert.strictEqual(await s.$$eval('#besked, #besked-bjaelke', e => e.length), 0); ok('fanen "Beskeder" og pop op fra toppen er fjernet');
  const vises = () => s.evaluate(() => document.getElementById('vindue').classList.contains('vis'));
  const knapTekst = () => s.textContent('#solo-start');
  const laast = () => s.evaluate(() => document.getElementById('solo-start').disabled);
  assert.strictEqual(await vises(), false); ok('intet vindue ved start af appen');
  // Start er låst og viser det første, der mangler
  assert.strictEqual(await knapTekst(), 'Tænd kameraet først'); assert.ok(await laast()); ok('Start låst: ' + await knapTekst());
  await s.click('#solo-kamera');
  await s.waitForFunction(() => document.getElementById('solo-start').textContent !== 'Tænd kameraet først', null, { timeout: 10000 });
  assert.strictEqual(await vises(), false); ok('ingen besked om, at kameraet er tændt');
  assert.strictEqual(await knapTekst(), 'Udfyld distance'); assert.ok(await laast()); ok('Start låst: ' + await knapTekst());
  await s.fill('#solo-distance', 'abc'); assert.strictEqual(await knapTekst(), 'Udfyld distance'); ok('ugyldig distance: ' + await knapTekst());
  await s.fill('#solo-distance', '20'); assert.strictEqual(await knapTekst(), 'Vælg starttype'); assert.ok(await laast()); ok('Start låst: ' + await knapTekst());
  await s.selectOption('#solo-starttype', 'Stående start');
  assert.strictEqual(await knapTekst(), 'Start'); assert.strictEqual(await laast(), false); ok('alt udfyldt: Start kan trykkes');
  await s.fill('#solo-pause-sek', 'x'); assert.strictEqual(await knapTekst(), 'Ret pausen'); assert.ok(await laast()); ok('Start låst: ' + await knapTekst());
  await s.fill('#solo-pause-sek', '0');
  await s.fill('#solo-forsinkelse', ''); assert.strictEqual(await knapTekst(), 'Ret tid til at komme på plads'); assert.ok(await laast()); ok('Start låst: ' + await knapTekst());
  await s.fill('#solo-distance', ''); assert.strictEqual(await knapTekst(), 'Udfyld distance'); ok('rækkefølgen holdes: ' + await knapTekst());
  await s.fill('#solo-distance', '20');
  assert.strictEqual(await s.evaluate(() => navigator.audioSession.type), 'playback'); ok('lyden afspilles som medielyd (playback)');
  // Registrér kald til skærmlåsen
  await s.evaluate(() => {
    window.__laas = [];
    navigator.wakeLock.request = () => { window.__laas.push('taendt'); return Promise.resolve({ release: () => window.__laas.push('sluppet') }); };
  });
  await s.fill('#solo-forsinkelse', '0');
  await s.evaluate(() => {
    window.__knap = [];
    new MutationObserver(() => window.__knap.push(document.getElementById('solo-start').textContent))
      .observe(document.getElementById('solo-start'), { childList: true, characterData: true, subtree: true });
  });
  await s.click('#solo-start');
  await s.waitForFunction(() => document.querySelector('#vindue.vis .resultat'), null, { timeout: 15000 });
  const res = await s.textContent('#vindue .resultat');
  const tid = Number(res.split(' s')[0].replace(',', '.'));
  assert.ok(tid >= 1.0 && tid <= 7.5, 'tid uden for forventet interval: ' + tid); ok('målpassage registreret: ' + res);
  assert.deepStrictEqual(await s.$$eval('#vindue-indhold p', e => e.map(x => x.textContent)), [res, 'Målpassage registreret. Løbet er gemt i passet.']); ok('resultatet vises i vindue med besked om, at løbet er gemt');
  const boks = await s.$eval('#vindue-indhold', e => { const r = e.getBoundingClientRect(); return { midtY: (r.top + r.bottom) / 2, hoejde: innerHeight }; });
  assert.ok(Math.abs(boks.midtY - boks.hoejde / 2) < 5, JSON.stringify(boks)); ok('vinduet står midt på skærmen');
  const knap = await s.evaluate(() => window.__knap);
  assert.ok(knap.includes('Løber …') && knap[knap.length - 1] === 'Start', JSON.stringify(knap)); ok('Start-knappen viste "Løber …" og derefter "Start"');
  await s.waitForTimeout(4500); assert.ok(await vises()); ok('resultatet står stadig efter 4,5 s');
  await s.click('#vindue'); assert.strictEqual(await vises(), false); ok('resultatet lukkes ved tryk');
  assert.deepStrictEqual(await s.evaluate(() => window.__laas), ['taendt', 'sluppet']); ok('skærmen holdt tændt fra Start og sluppet ved målpassage');

  await s.click('nav button[data-fane="pas"]');
  raekker = await s.$$eval('#pas-liste tbody tr', r => r.map(x => Array.from(x.cells).map(c => c.innerText)));
  assert.strictEqual(raekker.length, 2); assert.strictEqual(raekker[1][4], 'Stående start');
  ok('soloforsøget står i passet: ' + raekker[1].join(' | '));

  // Data overlever genindlæsning
  await s.reload(); await s.click('nav button[data-fane="pas"]');
  assert.strictEqual((await s.$$('#pas-liste tbody tr')).length, 2); ok('løbene er der stadig efter genindlæsning');

  // Afbryd
  await s.click('nav button[data-fane="solo"]'); await s.click('#solo-kamera');
  await s.waitForFunction(() => document.getElementById('solo-start').textContent === 'Udfyld distance');
  await s.fill('#solo-distance', '20'); await s.selectOption('#solo-starttype', 'Stående start'); await s.fill('#solo-forsinkelse', '30');
  await s.evaluate(() => {
    window.__laas = [];
    navigator.wakeLock.request = () => { window.__laas.push('taendt'); return Promise.resolve({ release: () => window.__laas.push('sluppet') }); };
  });
  await s.click('#solo-start'); await s.waitForTimeout(500);
  assert.strictEqual(await knapTekst(), 'Start om 30 s'); ok('nedtælling i Start-knappen: ' + await knapTekst());
  await s.fill('#solo-distance', ''); assert.strictEqual(await knapTekst(), 'Start om 30 s'); ok('nedtællingen bliver stående, selv om et felt ændres');
  await s.fill('#solo-distance', '20');
  await s.click('#solo-afbryd');
  assert.strictEqual(await knapTekst(), 'Start'); ok('Start-knappen viser "Start" efter afbrydelse');
  assert.deepStrictEqual(await s.evaluate(() => window.__laas), ['taendt', 'sluppet']); ok('skærmen sluppet ved afbrydelse');
  assert.ok(await vises()); assert.strictEqual(await s.textContent('#vindue'), 'Afbrudt. Løbet er ikke gemt.'); ok('afbryd virker, vindue: ' + await s.textContent('#vindue'));
  await s.click('#vindue');

  // Fejl ved lyd og kamera vises i vindue
  await s.evaluate(() => { const P = (window.AudioContext || window.webkitAudioContext).prototype; window.__resume = P.resume; P.resume = () => Promise.reject(new Error('testfejl')); });
  await s.click('#solo-start');
  await s.waitForFunction(() => document.getElementById('vindue').classList.contains('vis'));
  assert.strictEqual(await s.textContent('#vindue'), 'Lyden kunne ikke startes: testfejl'); ok('vindue: ' + await s.textContent('#vindue'));
  assert.strictEqual(await knapTekst(), 'Start'); ok('Start-knappen viser "Start" efter lydfejl');
  await s.click('#vindue');
  await s.evaluate(() => { (window.AudioContext || window.webkitAudioContext).prototype.resume = window.__resume; }); // lyden virker igen
  await s.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('testfejl')); });
  await s.click('#solo-kamera');
  await s.waitForFunction(() => document.getElementById('vindue').classList.contains('vis'));
  assert.strictEqual(await s.textContent('#vindue'), 'Kameraet kunne ikke tændes: testfejl'); ok('vindue: ' + await s.textContent('#vindue'));
  assert.strictEqual(await knapTekst(), 'Tænd kameraet først'); ok('Start låst igen: ' + await knapTekst());
  await s.click('#vindue');

  await s.click('nav button[data-fane="pas"]');
  assert.strictEqual((await s.$$('#pas-liste tbody tr')).length, 2); ok('stadig 2 løb efter afbrydelse og fejl');

  // Nyt pas
  await s.click('#pas-nyt');
  assert.strictEqual(await s.textContent('#pas-info'), 'Ingen løb i passet endnu.'); ok('nyt pas starter tomt');

  // Offline
  const cache = await s.evaluate(async () => { await navigator.serviceWorker.ready; return caches.keys(); });
  assert.ok(cache.includes('sprint-0.1.6')); ok('offline-cache oprettet: ' + cache.join(','));

  assert.deepStrictEqual(fejl, []); ok('ingen fejl i konsollen');
  await b.close();
  console.log('\nAlle ende-til-ende-test bestået.');
})().catch(e => { console.error('FEJL: ' + e.message); process.exit(1); });
