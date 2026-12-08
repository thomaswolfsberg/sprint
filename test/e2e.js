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
  const vises = () => s.evaluate(() => document.getElementById('besked').classList.contains('vis'));
  assert.strictEqual(await vises(), false); ok('ingen pop op ved start af appen');
  await s.click('#solo-kamera');
  await s.waitForFunction(() => !document.getElementById('solo-start').disabled, null, { timeout: 10000 });
  assert.ok(await vises()); assert.ok((await s.textContent('#besked')).startsWith('Kameraet er tændt')); ok('pop op: ' + await s.textContent('#besked'));
  // Fejl ved Start som pop op, der forsvinder efter 4 s
  await s.click('#solo-start');
  assert.ok(await vises());
  assert.deepStrictEqual(await s.$$eval('#besked ul.fejl li', e => e.map(x => x.textContent)), ['Distance skal være større end 0.', 'Vælg en starttype.']);
  ok('fejl ved Start som rød pop op: ' + await s.$$eval('#besked li', e => e.map(x => x.textContent).join(' ')));
  assert.strictEqual(await s.textContent('#solo-start'), 'Start'); ok('Start-knappen er uændret ved fejl');
  await s.waitForTimeout(3500); assert.ok(await vises()); ok('pop op står stadig efter 3,5 s');
  await s.waitForTimeout(1000); assert.strictEqual(await vises(), false); ok('pop op forsvundet efter 4,5 s');
  await s.click('#besked-bjaelke');
  assert.ok(await vises());
  assert.deepStrictEqual(await s.$$eval('#besked li', e => e.map(x => x.textContent.split(' (')[0])), ['Distance skal være større end 0.', 'Vælg en starttype.', 'Kameraet er tændt']);
  ok('tryk på bjælken viser de seneste beskeder igen, nyeste øverst');
  await s.click('#besked'); assert.strictEqual(await vises(), false); ok('tryk på pop op lukker den');
  // Fanen "Beskeder": ca. 1 cm høj, øverst til højre, viser beskederne ved træk nedad
  const fane = await s.$eval('#besked-bjaelke', e => { const r = e.getBoundingClientRect(); return { tekst: e.textContent, top: r.top, hoejde: r.height, hoejre: innerWidth - r.right, bredde: r.width }; });
  assert.strictEqual(fane.tekst, 'Beskeder'); assert.ok(Math.abs(fane.hoejde - 37.8) < 1, 'højde ' + fane.hoejde); assert.strictEqual(fane.top, 0); assert.ok(fane.hoejre < 20 && fane.bredde < 200, JSON.stringify(fane));
  ok('fanen "Beskeder" er ' + fane.hoejde.toFixed(1) + ' px (1 cm) høj og ligger øverst til højre');
  const fb = await s.$eval('#besked-bjaelke', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await s.waitForTimeout(400); // pop op'en glider op på 0,3 s
  await s.mouse.move(fb.x, fb.y); await s.mouse.down(); await s.mouse.move(fb.x, fb.y + 40, { steps: 5 });
  assert.ok(await vises()); ok('træk nedad i fanen viser de seneste beskeder');
  await s.mouse.up(); await s.click('#besked'); assert.strictEqual(await vises(), false);
  assert.strictEqual(await s.evaluate(() => navigator.audioSession.type), 'playback'); ok('lyden afspilles som medielyd (playback)');
  // Registrér kald til skærmlåsen
  await s.evaluate(() => {
    window.__laas = [];
    navigator.wakeLock.request = () => { window.__laas.push('taendt'); return Promise.resolve({ release: () => window.__laas.push('sluppet') }); };
  });
  await s.fill('#solo-distance', '20'); await s.selectOption('#solo-starttype', 'Stående start');
  await s.fill('#solo-forsinkelse', '0');
  await s.evaluate(() => {
    window.__knap = [];
    new MutationObserver(() => window.__knap.push(document.getElementById('solo-start').textContent))
      .observe(document.getElementById('solo-start'), { childList: true, characterData: true, subtree: true });
  });
  await s.click('#solo-start');
  await s.waitForFunction(() => document.querySelector('#besked .resultat'), null, { timeout: 15000 });
  const res = await s.textContent('#besked .resultat');
  const tid = Number(res.split(' s')[0].replace(',', '.'));
  assert.ok(tid >= 1.0 && tid <= 7.5, 'tid uden for forventet interval: ' + tid); ok('målpassage registreret: ' + res);
  assert.strictEqual(await s.$eval('#besked li', e => e.textContent), 'Målpassage registreret. Løbet er gemt i passet.'); ok('resultatet vises som pop op med besked om, at løbet er gemt');
  const knap = await s.evaluate(() => window.__knap);
  assert.ok(knap.includes('Løber …') && knap[knap.length - 1] === 'Start', JSON.stringify(knap)); ok('Start-knappen viste "Løber …" og derefter "Start"');
  await s.waitForTimeout(4500); assert.ok(await vises()); ok('resultatet står stadig efter 4,5 s');
  await s.click('#besked'); assert.strictEqual(await vises(), false); ok('resultatet lukkes ved tryk');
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
  await s.click('#solo-start'); await s.waitForTimeout(500);
  assert.strictEqual(await s.textContent('#solo-start'), 'Start om 30 s'); ok('nedtælling i Start-knappen: ' + await s.textContent('#solo-start'));
  await s.click('#solo-afbryd');
  assert.strictEqual(await s.textContent('#solo-start'), 'Start'); ok('Start-knappen viser "Start" efter afbrydelse');
  assert.deepStrictEqual(await s.evaluate(() => window.__laas), ['taendt', 'sluppet']); ok('skærmen sluppet ved afbrydelse');
  assert.ok(await vises()); assert.strictEqual(await s.textContent('#besked'), 'Afbrudt. Løbet er ikke gemt.'); ok('afbryd virker, pop op: ' + await s.textContent('#besked'));
  await s.click('#besked');
  await s.click('nav button[data-fane="pas"]');
  assert.strictEqual((await s.$$('#pas-liste tbody tr')).length, 2); ok('stadig 2 løb efter afbrydelse');

  // Nyt pas
  await s.click('#pas-nyt');
  assert.strictEqual(await s.textContent('#pas-info'), 'Ingen løb i passet endnu.'); ok('nyt pas starter tomt');

  // Fejl ved kamera og lyd vises som pop op
  await s.click('nav button[data-fane="solo"]');
  await s.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('testfejl')); });
  await s.click('#solo-kamera');
  await s.waitForFunction(() => document.getElementById('besked').classList.contains('vis'));
  assert.strictEqual(await s.textContent('#besked'), 'Kameraet kunne ikke tændes: testfejl'); ok('pop op: ' + await s.textContent('#besked'));
  await s.click('#besked');
  await s.evaluate(() => { (window.AudioContext || window.webkitAudioContext).prototype.resume = () => Promise.reject(new Error('testfejl')); document.getElementById('solo-start').disabled = false; });
  await s.click('#solo-start');
  await s.waitForFunction(() => document.getElementById('besked').textContent.startsWith('Lyden'));
  assert.strictEqual(await s.textContent('#besked'), 'Lyden kunne ikke startes: testfejl'); ok('pop op: ' + await s.textContent('#besked'));
  assert.strictEqual(await s.textContent('#solo-start'), 'Start'); ok('Start-knappen viser "Start" efter lydfejl');
  await s.click('#besked');

  // Offline
  const cache = await s.evaluate(async () => { await navigator.serviceWorker.ready; return caches.keys(); });
  assert.ok(cache.includes('sprint-0.1.5')); ok('offline-cache oprettet: ' + cache.join(','));

  assert.deepStrictEqual(fejl, []); ok('ingen fejl i konsollen');
  await b.close();
  console.log('\nAlle ende-til-ende-test bestået.');
})().catch(e => { console.error('FEJL: ' + e.message); process.exit(1); });
