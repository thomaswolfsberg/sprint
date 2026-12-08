// Test af opdatering: ved en ny version skal appen gemme de nye filer, også selv om
// telefonen har de gamle i sin egen cache (GitHub Pages sender Cache-Control: max-age=600).
// Kør: PLAYWRIGHT=<sti til playwright> node test/opdatering.js
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('assert');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
(async () => {
  const kilde = path.join(__dirname, '..');
  const mappe = fs.mkdtempSync(path.join(os.tmpdir(), 'sprint-opd-'));
  for (const f of ['index.html', 'style.css', 'logik.js', 'app.js', 'manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png']) {
    fs.copyFileSync(path.join(kilde, f), path.join(mappe, f));
  }
  const typer = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  const server = http.createServer((req, res) => {
    let f = decodeURIComponent(req.url.split('?')[0]); if (f === '/') f = '/index.html';
    const fil = path.join(mappe, f);
    if (!fs.existsSync(fil)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': typer[path.extname(fil)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
    res.end(fs.readFileSync(fil));
  });
  await new Promise(r => server.listen(0, r));
  const url = 'http://localhost:' + server.address().port + '/';
  const b = await chromium.launch();
  const s = await b.newPage();
  const ok = n => console.log('OK  ' + n);
  try {
    await s.goto(url);
    await s.evaluate(() => navigator.serviceWorker.ready);
    await s.reload();
    const gammel = await s.textContent('#version');
    ok('første version indlæst: ' + gammel);

    // Ny version på serveren
    const html = fs.readFileSync(path.join(mappe, 'index.html'), 'utf8');
    fs.writeFileSync(path.join(mappe, 'index.html'), html.replace('>' + gammel + '<', '>9.9.9<'));
    const sw = fs.readFileSync(path.join(mappe, 'sw.js'), 'utf8');
    fs.writeFileSync(path.join(mappe, 'sw.js'), sw.replace(/var CACHE = '[^']*'/, "var CACHE = 'sprint-9.9.9'"));

    // Telefonen opdager den nye version
    await s.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
    await s.waitForFunction(async () => (await caches.keys()).join() === 'sprint-9.9.9', null, { timeout: 10000, polling: 200 });
    ok('ny cache oprettet, gammel slettet');
    const gemt = await s.evaluate(async () => {
      const c = await caches.open('sprint-9.9.9');
      return Promise.all(['./', 'index.html'].map(async f => (await (await c.match(f)).text()).includes('>9.9.9<')));
    });
    assert.deepStrictEqual(gemt, [true, true], 'den nye version gemte gamle filer: ' + JSON.stringify(gemt));
    ok('den nye version har gemt de nye filer');
    await s.reload();
    assert.strictEqual(await s.textContent('#version'), '9.9.9'); ok('appen viser den nye version efter genåbning');
    console.log('\nOpdateringstest bestået.');
  } catch (e) {
    console.error('FEJL: ' + e.message); process.exitCode = 1;
  } finally {
    await b.close(); server.close(); fs.rmSync(mappe, { recursive: true, force: true });
  }
})();
