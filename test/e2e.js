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
  // Kamerabilledet står under knapperne og beskederne, så beskederne står lige under Start
  const raekkefoelge = await s.$$eval('#fane-solo .knapper, #solo-status, #solo-resultat, #solo-fejl, #fane-solo .kamera', e => e.map(x => x.id || x.className));
  assert.deepStrictEqual(raekkefoelge, ['knapper', 'solo-status', 'solo-resultat', 'solo-fejl', 'kamera']); ok('kamerabilledet står under knapperne og beskederne');
  await s.click('#solo-kamera');
  await s.waitForFunction(() => !document.getElementById('solo-start').disabled, null, { timeout: 10000 });
  ok('kamera tændt: ' + await s.textContent('#solo-status'));
  assert.strictEqual(await s.evaluate(() => navigator.audioSession.type), 'playback'); ok('lyden afspilles som medielyd (playback)');
  // Registrér kald til skærmlåsen
  await s.evaluate(() => {
    window.__laas = [];
    navigator.wakeLock.request = () => { window.__laas.push('taendt'); return Promise.resolve({ release: () => window.__laas.push('sluppet') }); };
  });
  await s.fill('#solo-distance', '20'); await s.selectOption('#solo-starttype', 'Stående start');
  await s.fill('#solo-forsinkelse', '0');
  await s.click('#solo-start');
  await s.waitForFunction(() => document.getElementById('solo-resultat').textContent !== '', null, { timeout: 15000 });
  const res = await s.textContent('#solo-resultat');
  const tid = Number(res.split(' s')[0].replace(',', '.'));
  assert.ok(tid >= 1.0 && tid <= 7.5, 'tid uden for forventet interval: ' + tid); ok('målpassage registreret: ' + res);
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
  await s.waitForFunction(() => !document.getElementById('solo-start').disabled);
  await s.fill('#solo-distance', '20'); await s.selectOption('#solo-starttype', 'Stående start'); await s.fill('#solo-forsinkelse', '30');
  await s.evaluate(() => {
    window.__laas = [];
    navigator.wakeLock.request = () => { window.__laas.push('taendt'); return Promise.resolve({ release: () => window.__laas.push('sluppet') }); };
  });
  await s.click('#solo-start'); await s.waitForTimeout(500); await s.click('#solo-afbryd');
  assert.deepStrictEqual(await s.evaluate(() => window.__laas), ['taendt', 'sluppet']); ok('skærmen sluppet ved afbrydelse');
  assert.strictEqual(await s.textContent('#solo-status'), 'Afbrudt. Løbet er ikke gemt.'); ok('afbryd virker, intet gemt');
  await s.click('nav button[data-fane="pas"]');
  assert.strictEqual((await s.$$('#pas-liste tbody tr')).length, 2); ok('stadig 2 løb efter afbrydelse');

  // Nyt pas
  await s.click('#pas-nyt');
  assert.strictEqual(await s.textContent('#pas-info'), 'Ingen løb i passet endnu.'); ok('nyt pas starter tomt');

  // Offline
  const cache = await s.evaluate(async () => { await navigator.serviceWorker.ready; return caches.keys(); });
  assert.ok(cache.includes('sprint-0.1.2')); ok('offline-cache oprettet: ' + cache.join(','));

  assert.deepStrictEqual(fejl, []); ok('ingen fejl i konsollen');
  await b.close();
  console.log('\nAlle ende-til-ende-test bestået.');
})().catch(e => { console.error('FEJL: ' + e.message); process.exit(1); });
