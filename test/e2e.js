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
  assert.deepStrictEqual(raekker[0], ['1', '30 m', '4,12 s', '7,28', 'Blokstart', 'Almindelig', '3:00', '10 m: 1,85 s']);
  ok('passet viser løbet med kolonnen Type: ' + raekker[0].join(' | '));
  assert.deepStrictEqual(await s.$$eval('#pas-liste th', e => e.map(x => x.textContent)), ['#', 'Distance', 'Tid', 'm/s', 'Start', 'Type', 'Pause', 'Mellemtider']); ok('Passet har kolonnen Type');

  // Indstillinger: sprinttype
  assert.deepStrictEqual(await s.$$eval('nav button', e => e.map(x => x.textContent)), ['Solo', 'Indtast', 'Passet', 'Indstillinger', 'Program']); ok('fanerne: Solo, Indtast, Passet, Indstillinger og Program');
  assert.deepStrictEqual(await s.$$eval('.valgt-type', e => e.map(x => x.textContent)), ['Almindelig (fladt)', 'Almindelig (fladt)']); ok('Solo og Indtast viser sprinttypen: Almindelig (fladt)');
  await s.click('nav button[data-fane="indst"]');
  assert.deepStrictEqual(await s.$$eval('#st-type option', o => o.map(x => x.textContent)),
    ['Almindelig (fladt)', 'Bakkesprint', 'Nedadbakke-sprint', 'Slædetræk', 'Anden modstand', 'Assisteret sprint', 'Vægtvest', 'Kurveløb']); ok('otte sprinttyper');
  const synlige = () => s.$$eval('#fane-indst input, #fane-indst select', e => e.filter(x => x.offsetParent !== null).map(x => x.id));
  const forventet = {
    almindelig: ['st-type'], bakke: ['st-type', 'st-haeldning'], nedad: ['st-type', 'st-haeldning'],
    slaede: ['st-type', 'st-kg', 'st-underlag', 'st-kropsvaegt'], modstand: ['st-type', 'st-hjaelpemiddel', 'st-kg'],
    assisteret: ['st-type', 'st-hjaelpemiddel', 'st-kg'], vest: ['st-type', 'st-kg'], kurve: ['st-type', 'st-bane', 'st-radius', 'st-retning']
  };
  for (const [type, felter] of Object.entries(forventet)) {
    await s.selectOption('#st-type', type);
    assert.deepStrictEqual(await synlige(), felter, type);
  }
  ok('hver type viser kun sine egne felter');
  await s.selectOption('#st-type', 'modstand');
  assert.deepStrictEqual(await s.$$eval('#st-hjaelpemiddel option', o => o.map(x => x.value).filter(Boolean)), ['Elastik', 'Faldskærm', 'Motoriseret']);
  assert.strictEqual(await s.textContent('#st-kg-tekst'), 'Modstand (kg), kan udelades');
  await s.selectOption('#st-type', 'assisteret');
  assert.deepStrictEqual(await s.$$eval('#st-hjaelpemiddel option', o => o.map(x => x.value).filter(Boolean)), ['Elastik', 'Motoriseret']);
  ok('typer og feltnavne for modstand og assisteret sprint');
  await s.selectOption('#st-type', 'bakke');
  await s.click('#st-gem');
  assert.ok((await s.textContent('#st-fejl')).includes('Hældning')); ok('bakkesprint uden hældning afvises: ' + await s.textContent('#st-fejl'));
  // Vaterpas uden målinger
  assert.strictEqual(await s.isVisible('#st-vaterpas'), false); ok('vaterpasset er skjult før måling');
  assert.strictEqual(await s.isVisible('#st-brug'), false); ok('Brug er skjult, når der ikke måles');
  assert.strictEqual(await s.$$eval('.knapper #st-maal ~ button', e => e.length), 0); ok('Brug står ikke længere ved Mål hældning');
  await s.click('#st-maal'); await s.waitForTimeout(100);
  assert.strictEqual(await s.isVisible('#st-brug'), true); assert.strictEqual(await s.isDisabled('#st-brug'), true); ok('Brug vises ved måling, men er låst indtil første måling');
  assert.strictEqual(await s.isVisible('#st-vaterpas'), true); assert.strictEqual(await s.isVisible('#vp-boble'), false); ok('vaterpasset vises ved Mål hældning (boblen først ved første måling)');
  await s.waitForTimeout(3200);
  assert.strictEqual(await s.isVisible('#st-vaterpas'), false); ok('vaterpasset skjules, når der ingen målinger kommer');
  assert.strictEqual(await s.textContent('#st-maaling'), 'Telefonen giver ingen målinger fra bevægelsessensoren.'); ok('vaterpas uden sensor: ' + await s.textContent('#st-maaling'));
  // iPhone: tilladelse afvist
  await s.evaluate(() => { DeviceOrientationEvent.requestPermission = () => Promise.resolve('denied'); });
  await s.click('#st-maal'); await s.waitForTimeout(100);
  assert.strictEqual(await s.textContent('#st-maaling'), 'Tilladelse til bevægelsessensoren blev ikke givet.'); ok('iPhone uden tilladelse: ' + await s.textContent('#st-maaling'));
  // iPhone: tilladelse givet, målinger kommer
  await s.evaluate(() => { DeviceOrientationEvent.requestPermission = () => Promise.resolve('granted'); });
  await s.click('#st-maal'); await s.waitForTimeout(100);
  await s.evaluate(() => { [4.8, 5.2, -4.9, 5.1, 5.0].forEach(b => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: b, gamma: 0 }))); });
  assert.strictEqual(await s.textContent('#vp-tal'), 'Hældning: 5,0° (8,7 %)'); ok('vaterpas viser hældningen løbende: ' + await s.textContent('#vp-tal'));
  assert.strictEqual(await s.textContent('#st-maaling'), ''); ok('intet tal under røret under målingen');
  const talGeo = await s.evaluate(() => { const r = document.getElementById('vp-roer').getBoundingClientRect(); const t = document.getElementById('vp-tal').getBoundingClientRect(); const cs = getComputedStyle(document.getElementById('vp-tal')); return { r, t, wm: cs.writingMode, tf: cs.transform }; });
  assert.ok(talGeo.t.left >= talGeo.r.right && talGeo.t.top < talGeo.r.bottom && talGeo.t.bottom > talGeo.r.top, JSON.stringify(talGeo)); ok('tallet står ved siden af røret (til højre)');
  const sideMidt = await s.evaluate(() => document.documentElement.clientWidth / 2);
  assert.ok(Math.abs((talGeo.r.left + talGeo.r.right) / 2 - sideMidt) < 1, JSON.stringify(talGeo.r)); ok('røret står stadig midt på skærmen');
  assert.ok(talGeo.t.height > talGeo.t.width * 3); assert.strictEqual(talGeo.wm, 'vertical-rl'); assert.strictEqual(talGeo.tf, 'matrix(-1, 0, 0, -1, 0, 0)'); ok('tallet løber langs røret, drejet så det læses nedefra og op (fra højre side): ' + Math.round(talGeo.t.width) + ' x ' + Math.round(talGeo.t.height) + ' px');
  const brugGeo = await s.evaluate(() => { const b = document.getElementById('st-brug'); const cs = getComputedStyle(b); return { b: b.getBoundingClientRect(), wm: cs.writingMode, tf: cs.transform, dis: b.disabled, vw: document.documentElement.clientWidth }; });
  assert.strictEqual(brugGeo.dis, false); ok('Brug kan trykkes efter første måling');
  assert.ok(brugGeo.b.left >= talGeo.t.right && brugGeo.b.right <= brugGeo.vw, JSON.stringify(brugGeo)); ok('Brug står lige til højre for tallet og inden for skærmen');
  assert.strictEqual(Math.round(brugGeo.b.height), Math.round(talGeo.r.height)); assert.strictEqual(Math.round(brugGeo.b.top), Math.round(talGeo.r.top)); ok('Brug er lige så lang som røret: ' + Math.round(brugGeo.b.height) + ' px');
  assert.strictEqual(brugGeo.wm, 'vertical-rl'); assert.strictEqual(brugGeo.tf, 'matrix(-1, 0, 0, -1, 0, 0)'); ok('Brug er drejet som tallet');
  // Boblen: gennemsnit med fortegn (4,8+5,2-4,9+5,1+5,0)/5 = 3,04° -> 150 - 3,04*6,5 = 130,24 px (mod toppen = højeste ende)
  const vpGeo = async () => s.evaluate(() => { const r = document.getElementById('vp-roer').getBoundingClientRect(); const b = document.getElementById('vp-boble').getBoundingClientRect(); return { roer: r, midt: b.top + b.height / 2 - r.top - 2 }; });
  await s.waitForTimeout(300);
  let geo = await vpGeo();
  assert.ok(Math.abs(geo.midt - 130.24) < 0.6, geo.midt); ok('boblen flytter sig mod toppen ved positiv hældning: ' + geo.midt.toFixed(1) + ' px fra rørets top');
  assert.ok(geo.roer.height > geo.roer.width * 4); ok('røret står på langs af skærmen: ' + geo.roer.width + ' x ' + geo.roer.height + ' px');
  await s.click('#st-maal'); await s.waitForTimeout(100);
  await s.evaluate(() => { for (let i = 0; i < 10; i++) window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: 0, gamma: 0 })); });
  await s.waitForTimeout(300); geo = await vpGeo();
  assert.ok(Math.abs(geo.midt - 150) < 0.6, geo.midt); ok('fladt: boblen står i midten: ' + geo.midt.toFixed(1) + ' px');
  const midter = await s.$$eval('.vp-midte', e => e.map(x => parseFloat(x.style.top)));
  assert.deepStrictEqual(midter, [135, 165]); ok('to streger om midten (135 og 165 px)');
  const maerker = await s.$$eval('.vp-maerke', e => e.map(x => parseFloat(x.style.top)));
  assert.deepStrictEqual(maerker, [280, 247.5, 215, 182.5, 117.5, 85, 52.5, 20]); ok('mærkestreg for hver 5° op til 20° i hver retning');
  await s.evaluate(() => { for (let i = 0; i < 10; i++) window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: -6, gamma: 0 })); });
  await s.waitForTimeout(300); geo = await vpGeo();
  assert.ok(Math.abs(geo.midt - 189) < 0.6, geo.midt); assert.strictEqual(await s.textContent('#vp-tal'), 'Hældning: 6,0° (10,5 %)'); ok('negativ hældning: boblen mod bunden (' + geo.midt.toFixed(1) + ' px), tallet uden fortegn');
  await s.evaluate(() => { for (let i = 0; i < 10; i++) window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: 35, gamma: 0 })); });
  await s.waitForTimeout(300); geo = await vpGeo();
  assert.ok(Math.abs(geo.midt - 20) < 0.6, geo.midt); ok('over 20°: boblen bliver i enden (' + geo.midt.toFixed(1) + ' px)');
  await s.click('#st-maal'); await s.waitForTimeout(100);
  await s.evaluate(() => { [4.8, 5.2, -4.9, 5.1, 5.0].forEach(b => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: b, gamma: 0 }))); });
  await s.click('#st-brug');
  assert.strictEqual(await s.isVisible('#st-vaterpas'), false); ok('vaterpasset forsvinder ved Brug');
  assert.strictEqual(await s.inputValue('#st-haeldning'), '5,0'); assert.strictEqual(await s.textContent('#st-procent'), '= 8,7 % stigning'); ok('Brug sætter hældningen ind: 5,0° = 8,7 % stigning');
  assert.strictEqual(await s.textContent('#st-besked'), 'Gemt: Bakkesprint: 5,0° (8,7 %).'); ok('Brug gemmer med det samme: ' + await s.textContent('#st-besked'));
  await s.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: 20, gamma: 0 })));
  assert.strictEqual(await s.inputValue('#st-haeldning'), '5,0'); ok('målingen stopper efter Brug');
  await s.selectOption('#st-type', 'nedad'); assert.strictEqual(await s.textContent('#st-procent'), '= 8,7 % fald'); ok('ved nedadbakke står der fald: ' + await s.textContent('#st-procent'));
  await s.selectOption('#st-type', 'bakke');
  assert.deepStrictEqual(await s.$$eval('.valgt-type', e => e.map(x => x.textContent)), ['Bakkesprint: 5,0° (8,7 %)', 'Bakkesprint: 5,0° (8,7 %)']); ok('Solo og Indtast viser den gemte sprinttype');
  await s.reload();
  assert.strictEqual(await s.textContent('.valgt-type'), 'Bakkesprint: 5,0° (8,7 %)');
  assert.strictEqual(await s.inputValue('#st-type'), 'bakke'); assert.strictEqual(await s.inputValue('#st-haeldning'), '5,0'); ok('indstillingen huskes efter genindlæsning');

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
  const vindueTekst = () => s.evaluate(() => ({ type: document.getElementById('vindue-kort').className, titel: document.getElementById('vindue-titel').textContent,
    linjer: Array.from(document.querySelectorAll('#vindue-indhold p')).map(x => x.textContent) }));
  const kameraKnap = () => s.evaluate(() => { const k = document.getElementById('solo-kamera'); return k.textContent + (k.disabled ? ' (låst)' : ''); });
  const knapTekst = () => s.textContent('#solo-start');
  const laast = () => s.evaluate(() => document.getElementById('solo-start').disabled);
  assert.strictEqual(await vises(), false); ok('intet vindue ved start af appen');
  // Start er låst og viser det første, der mangler
  assert.strictEqual(await knapTekst(), 'Tænd kameraet først'); assert.ok(await laast()); ok('Start låst: ' + await knapTekst());
  await s.click('#solo-kamera');
  await s.waitForFunction(() => document.getElementById('solo-start').textContent !== 'Tænd kameraet først', null, { timeout: 10000 });
  assert.strictEqual(await vises(), false); ok('ingen besked om, at kameraet er tændt');
  assert.strictEqual(await kameraKnap(), 'Sluk kamera'); ok('kameraknappen hedder "Sluk kamera", når kameraet er tændt');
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
  assert.strictEqual(await kameraKnap(), 'Sluk kamera (låst)'); ok('kameraknappen er låst, mens tiden kører');
  await s.waitForFunction(() => document.querySelector('#vindue.vis .stor-tid'), null, { timeout: 15000 });
  const res = await s.textContent('#vindue .stor-tid');
  const tid = Number(res.split(' s')[0].replace(',', '.'));
  assert.ok(tid >= 1.0 && tid <= 7.5, 'tid uden for forventet interval: ' + tid); ok('målpassage registreret: ' + res);
  const vt = await vindueTekst();
  assert.strictEqual(vt.type, 'vindue-kort vindue-resultat'); assert.strictEqual(vt.titel, 'Resultat');
  assert.ok(/^\d+,\d\d s$/.test(vt.linjer[0]) && /^\d+,\d\d m\/s$/.test(vt.linjer[1]) && vt.linjer[2] === 'Løbet er gemt i passet.' && vt.linjer.length === 3, JSON.stringify(vt));
  ok('vindue "Resultat": ' + vt.linjer.join(' | '));
  const stribe = await s.$eval('#vindue-kort', e => getComputedStyle(e).borderTopColor);
  assert.strictEqual(stribe, 'rgb(46, 204, 113)'); ok('grøn stribe øverst ved resultat');
  const str = await s.$$eval('#vindue-indhold p', e => e.map(x => parseFloat(getComputedStyle(x).fontSize)));
  assert.ok(str[0] > str[1] && str[1] > str[2] && str[2] <= 18, JSON.stringify(str)); ok('tiden står størst, derefter m/s, derefter almindelig tekst: ' + str.join(' / ') + ' px');
  assert.strictEqual(await kameraKnap(), 'Sluk kamera'); ok('kameraknappen kan trykkes igen efter målpassage');
  const boks = await s.$eval('#vindue-kort', e => { const r = e.getBoundingClientRect(); return { midtY: (r.top + r.bottom) / 2, hoejde: innerHeight }; });
  assert.ok(Math.abs(boks.midtY - boks.hoejde / 2) < 5, JSON.stringify(boks)); ok('vinduet står midt på skærmen');
  const knap = await s.evaluate(() => window.__knap);
  assert.ok(knap.includes('Løber …') && knap[knap.length - 1] === 'Start', JSON.stringify(knap)); ok('Start-knappen viste "Løber …" og derefter "Start"');
  await s.waitForTimeout(4500); assert.ok(await vises()); ok('resultatet står stadig efter 4,5 s');
  await s.mouse.click(5, 5); assert.ok(await vises()); ok('tryk uden for vinduet lukker det ikke');
  await s.click('#vindue-kort'); assert.ok(await vises()); ok('tryk i vinduet lukker det ikke');
  await s.click('#vindue-ok'); assert.strictEqual(await vises(), false); ok('OK lukker vinduet');
  assert.deepStrictEqual(await s.evaluate(() => window.__laas), ['taendt', 'sluppet']); ok('skærmen holdt tændt fra Start og sluppet ved målpassage');

  await s.click('nav button[data-fane="pas"]');
  raekker = await s.$$eval('#pas-liste tbody tr', r => r.map(x => Array.from(x.cells).map(c => c.innerText)));
  assert.strictEqual(raekker.length, 2); assert.strictEqual(raekker[1][4], 'Stående start'); assert.strictEqual(raekker[1][5], 'Bakkesprint: 5,0° (8,7 %)');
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
  assert.ok(await vises());
  assert.deepStrictEqual(await vindueTekst(), { type: 'vindue-kort vindue-afbrudt', titel: 'Afbrudt', linjer: ['Afbrudt. Løbet er ikke gemt.'] }); ok('afbryd virker, vindue "Afbrudt"');
  assert.strictEqual(await kameraKnap(), 'Sluk kamera'); ok('kameraknappen kan trykkes igen efter afbrydelse');
  await s.click('#vindue-ok');

  // Fejl ved lyd og kamera vises i vindue
  await s.evaluate(() => { const P = (window.AudioContext || window.webkitAudioContext).prototype; window.__resume = P.resume; P.resume = () => Promise.reject(new Error('testfejl')); });
  await s.click('#solo-start');
  await s.waitForFunction(() => document.getElementById('vindue').classList.contains('vis'));
  assert.deepStrictEqual(await vindueTekst(), { type: 'vindue-kort vindue-fejl', titel: 'Fejl', linjer: ['Lyden kunne ikke startes: testfejl'] }); ok('vindue "Fejl": Lyden kunne ikke startes');
  assert.strictEqual(await knapTekst(), 'Start'); ok('Start-knappen viser "Start" efter lydfejl');
  assert.strictEqual(await kameraKnap(), 'Sluk kamera'); ok('kameraknappen kan trykkes igen efter lydfejl');
  await s.click('#vindue-ok');
  await s.evaluate(() => { (window.AudioContext || window.webkitAudioContext).prototype.resume = window.__resume; }); // lyden virker igen
  // Sluk kamera
  await s.click('#solo-kamera');
  assert.strictEqual(await kameraKnap(), 'Tænd kamera'); assert.strictEqual(await knapTekst(), 'Tænd kameraet først'); assert.ok(await laast());
  assert.ok(await s.evaluate(() => document.getElementById('video').srcObject === null)); ok('Sluk kamera: kameraet slukket, knappen hedder "Tænd kamera", Start låst');
  await s.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('testfejl')); });
  await s.click('#solo-kamera');
  await s.waitForFunction(() => document.getElementById('vindue').classList.contains('vis'));
  assert.deepStrictEqual(await vindueTekst(), { type: 'vindue-kort vindue-fejl', titel: 'Fejl', linjer: ['Kameraet kunne ikke tændes: testfejl'] }); ok('vindue "Fejl": Kameraet kunne ikke tændes');
  assert.strictEqual(await knapTekst(), 'Tænd kameraet først'); assert.strictEqual(await kameraKnap(), 'Tænd kamera'); ok('Start låst, og kameraknappen hedder "Tænd kamera"');
  await s.click('#vindue-ok');

  await s.click('nav button[data-fane="pas"]');
  assert.strictEqual((await s.$$('#pas-liste tbody tr')).length, 2); ok('stadig 2 løb efter afbrydelse og fejl');

  // Nyt pas
  await s.click('#pas-nyt');
  assert.strictEqual(await s.textContent('#pas-info'), 'Ingen løb i passet endnu.'); ok('nyt pas starter tomt');

  // Indtast: flyvende start med tilløbsdistance
  await s.click('nav button[data-fane="indtast"]');
  const tilloebVist = () => s.$eval('#ind-tilloeb-felt', e => e.offsetParent !== null);
  assert.strictEqual(await tilloebVist(), false); ok('tilløbsdistance er skjult ved andre starttyper');
  await s.fill('#ind-distance', '30'); await s.fill('#ind-tid', '3,10'); await s.selectOption('#ind-starttype', 'Flyvende start');
  assert.strictEqual(await tilloebVist(), true); ok('tilløbsdistance vises ved flyvende start');
  await s.click('#ind-gem');
  assert.ok((await s.textContent('#ind-fejl')).includes('Tilløbsdistance')); ok('flyvende start uden tilløb afvises');
  await s.fill('#ind-tilloeb', '20'); await s.click('#ind-gem');
  assert.strictEqual(await s.textContent('#ind-fejl'), '');
  await s.click('nav button[data-fane="pas"]');
  raekker = await s.$$eval('#pas-liste tbody tr', r => r.map(x => Array.from(x.cells).map(c => c.innerText)));
  assert.deepStrictEqual(raekker[0].slice(0, 6), ['1', '30 m', '3,10 s', '9,68', 'Flyvende start (20 m tilløb)', 'Bakkesprint: 5,0° (8,7 %)']); ok('passet: ' + raekker[0].join(' | '));

  // Program (0.4.0)
  await s.click('nav button[data-fane="program"]');
  assert.strictEqual(await s.$eval('#pr-dato-felt', e => e.offsetParent !== null), false); ok('program: konkurrencedato er skjult');
  await s.click('#pr-lav');
  assert.deepStrictEqual(await s.$$eval('#pr-fejl li', e => e.map(x => x.textContent)), ['Vælg niveau.', 'Vælg fokus.', 'Vælg periode.', 'Vælg træningsdage pr. uge (2-6).']); ok('program: manglende oplysninger afvises');
  await s.selectOption('#pr-niveau', 'oevet'); await s.selectOption('#pr-fokus', 'acc'); await s.selectOption('#pr-periode', 'ned');
  assert.strictEqual(await s.$eval('#pr-dato-felt', e => e.offsetParent !== null), true); ok('program: konkurrencedato vises ved nedtrapning');
  await s.selectOption('#pr-periode', 'forb'); await s.selectOption('#pr-dage', '3');
  await s.check('#pr-u-slaede'); await s.check('#pr-u-blok');
  await s.click('#pr-lav');
  assert.strictEqual(await s.textContent('#pr-fejl'), '');
  const uger = await s.$$eval('#pr-plan .pr-uge', e => e.map(x => x.textContent));
  assert.deepStrictEqual(uger, ['Uge 1', 'Uge 2', 'Uge 3', 'Uge 4 (let uge, ca. 40 % mindre volumen)']); ok('program: ' + uger.join(', '));
  const foerste = await s.$eval('#pr-plan .pr-pas', e => e.innerText);
  assert.ok(foerste.startsWith('Mandag: Hårdt sprintpas')); assert.ok(foerste.includes('Teknik i opvarmningen'));
  assert.ok(foerste.includes('Acceleration: 5 × 30 m, pause 4 min. Blokstart. Maksimal (mindst 95 % af topfart).'), foerste);
  assert.ok(foerste.includes('Slædetræk: 5 × 20 m, pause 4-5 min. Tungere belastning: mere end 10 % langsommere end uden slæde. Trepunktsstart. Maksimal indsats.'), foerste);
  ok('program: første pas viser teknik, acceleration fra blok og slædetræk');
  await s.reload(); await s.click('nav button[data-fane="program"]');
  assert.strictEqual(await s.$$eval('#pr-plan .pr-pas', e => e.length), 12); assert.strictEqual(await s.inputValue('#pr-niveau'), 'oevet');
  assert.strictEqual(await s.isChecked('#pr-u-slaede'), true); ok('program: forslaget og valgene er gemt efter genindlæsning');
  const navBredde = await s.evaluate(() => [document.querySelector('nav').scrollWidth, document.querySelector('nav').clientWidth]);
  assert.ok(navBredde[0] <= navBredde[1], JSON.stringify(navBredde)); ok('program: de fem faner passer i bredden');

  // Offline
  const cache = await s.evaluate(async () => { await navigator.serviceWorker.ready; return caches.keys(); });
  assert.ok(cache.includes('sprint-0.4.0')); ok('offline-cache oprettet: ' + cache.join(','));

  // Solo-siden passer i skærmen (0.3.3)
  for (const [w, h] of [[411, 914], [411, 870], [393, 851]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    const sp = await ctx.newPage(); await sp.goto(url);
    const m = await sp.evaluate(() => { const k = document.querySelector('#fane-solo .kamera').getBoundingClientRect(); const kn = [...document.querySelectorAll('#fane-solo .knapper button')].map(x => x.getBoundingClientRect()); return { doc: document.documentElement.scrollHeight, vh: innerHeight, k, kn, start: document.getElementById('solo-start').textContent }; });
    assert.strictEqual(m.doc, m.vh, JSON.stringify(m)); ok(w + ' x ' + h + ': Solo-siden er ikke højere end skærmen (' + m.doc + ' px)');
    assert.strictEqual(m.start, 'Tænd kameraet først');
    assert.ok(m.kn.every(r => Math.round(r.top) === Math.round(m.kn[0].top) && Math.abs(r.width - m.kn[0].width) < 1), JSON.stringify(m.kn)); ok(w + ' x ' + h + ': de tre knapper står på én række og er lige brede (' + Math.round(m.kn[0].width) + ' px), også når Start viser "Tænd kameraet først"');
    assert.ok(Math.abs(m.kn[0].top - m.k.bottom - 9.6) < 1); ok(w + ' x ' + h + ': kamerabilledet fylder pladsen over knapperne: ' + Math.round(m.k.width) + ' x ' + Math.round(m.k.height) + ' px');
    await sp.click('nav button[data-fane="pas"]');
    assert.strictEqual(await sp.evaluate(() => getComputedStyle(document.body).display), 'block'); ok(w + ' x ' + h + ': de andre sider er uændrede');
    await ctx.close();
  }

  assert.deepStrictEqual(fejl, []); ok('ingen fejl i konsollen');
  await b.close();
  console.log('\nAlle ende-til-ende-test bestået.');
})().catch(e => { console.error('FEJL: ' + e.message); process.exit(1); });
