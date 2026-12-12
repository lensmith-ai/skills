#!/usr/bin/env node
/* Measures what the engine weighs against the same pictures as image files, and how long a picture takes to draw.
   For each of the 21 Zero to scale claim scenes, at a phone size (390x532) and a wide size (1280x800), in night and day paint:
   the size of the SVG text, its gzip size, the build time, and a screenshot of the picture as PNG and as JPEG (quality 82) at device scale 1.
   The screenshots stand in for image files: nobody drew image files for these pictures.
   Needs Playwright (npm i playwright && npx playwright install chromium). usage: node tools/measure-weight.js [out.json]
   Prints a table and writes the raw numbers as JSON. The screenshot sizes depend on the browser build: expect small differences between machines. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = fs.realpathSync(path.resolve(__dirname, '..'));
const IDS = ['reach', 'story', 'facade', 'raft', 'onepath', 'stakes', 'doorstep', 'listening', 'hollow-queue', 'strike', 'rollcall', 'twofields', 'millwheel', 'twosigns', 'barge', 'crew', 'threecamps', 'firstup', 'threelines', 'harborrings', 'beacons'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

/* Real-path containment (same rule as tools/run-contract-test.js): decode (a malformed escape is refused), resolve through symbolic links,
   serve only a real file inside the real root directory. */
function resolveInside(rootDir, urlPath) {
  if (typeof urlPath !== 'string' || urlPath[0] !== '/') return { status: 400 };
  let decoded;
  try { decoded = decodeURIComponent(urlPath); } catch (e) { return { status: 400 }; }
  if (decoded.indexOf('\0') >= 0) return { status: 400 };
  let real;
  try { real = fs.realpathSync(path.resolve(rootDir, '.' + path.sep + decoded.replace(/^\/+/, ''))); } catch (e) { return { status: 404 }; }
  const rel = path.relative(rootDir, real);
  if (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel)) return { status: 403 };
  if (rel === '' || !fs.statSync(real).isFile()) return { status: 404 };
  return { file: real };
}
function createServer(rootDir) {
  return http.createServer((req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
      const r = resolveInside(rootDir, (req.url || '').split('?')[0].split('#')[0]);
      if (!r.file) { res.writeHead(r.status); res.end(); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(r.file)] || 'application/octet-stream' });
      fs.createReadStream(r.file).on('error', () => res.destroy()).pipe(res);
    } catch (e) { try { res.writeHead(500); res.end(); } catch (_) { /* connection already gone */ } }
  });
}
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

async function main() {
  let pw;
  try { pw = require('playwright'); } catch (_) { console.error('Playwright is not installed. Run: npm i playwright && npx playwright install chromium'); process.exitCode = 2; return; }
  const server = createServer(root);
  let browser, code = 1;
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const port = server.address().port;
    browser = await pw.chromium.launch();
    const rows = [];
    for (const [name, w, h] of [['phone', 390, 532], ['wide', 1280, 800]]) {
      const ctx = await browser.newContext({ viewport: { width: Math.max(w, 400), height: Math.max(h, 600) }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const response = await page.goto('http://127.0.0.1:' + port + '/tools/contract-test.html');
      if (!response || !response.ok()) throw new Error('the test page did not load (HTTP ' + (response ? response.status() : 'no response') + ')');
      await page.waitForFunction(() => window.__contract);
      await page.evaluate(() => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '../engine/plate.css'; document.head.appendChild(l); document.body.innerHTML = '<div id="box" style="position:relative;overflow:hidden"></div>'; });
      await page.waitForTimeout(300);
      for (const paint of ['night', 'day']) {
        await page.evaluate((p) => { if (p === 'day') document.documentElement.setAttribute('data-paint', 'day'); else document.documentElement.removeAttribute('data-paint'); }, paint);
        for (const id of IDS) {
          const m = await page.evaluate(({ id, w, h }) => {
            const box = document.getElementById('box'); box.replaceChildren(); box.style.width = w + 'px'; box.style.height = h + 'px';
            const t0 = performance.now(); const plate = Scenes.plate(id, w, h); const ms = performance.now() - t0; box.appendChild(plate);
            return { html: plate.outerHTML, ms };
          }, { id, w, h });
          await page.waitForTimeout(40);
          const el = await page.$('#box');
          const png = (await el.screenshot({ type: 'png' })).length, jpg = (await el.screenshot({ type: 'jpeg', quality: 82 })).length;
          rows.push({ size: name, paint, id, svg: Buffer.byteLength(m.html), gzip: zlib.gzipSync(m.html).length, png, jpeg: jpg, ms: Math.round(m.ms * 10) / 10 });
        }
      }
      await ctx.close();
    }
    const engineFiles = ['engine/scene.js'].concat(fs.readdirSync(path.join(root, 'engine/scenes')).sort().map((f) => 'engine/scenes/' + f));
    const src = engineFiles.map((f) => fs.readFileSync(path.join(root, f)));
    const out = { measured: new Date().toISOString().slice(0, 10), engineBytes: src.reduce((a, b) => a + b.length, 0), engineGzip: zlib.gzipSync(Buffer.concat(src)).length, engineFiles: engineFiles.length, rows };
    const sum = (size, paint, k) => rows.filter((r) => r.size === size && r.paint === paint).reduce((a, r) => a + r[k], 0);
    console.log('engine (scene.js and the seven scene files): ' + out.engineBytes + ' bytes, ' + out.engineGzip + ' gzipped');
    for (const size of ['phone', 'wide']) for (const paint of ['night', 'day']) console.log('21 claim scenes, ' + size + ', ' + paint + ': PNG ' + sum(size, paint, 'png') + ' B, JPEG q82 ' + sum(size, paint, 'jpeg') + ' B, SVG text ' + sum(size, paint, 'svg') + ' B (' + sum(size, paint, 'gzip') + ' gzipped)');
    for (const size of ['phone', 'wide']) { const ms = rows.filter((r) => r.size === size).map((r) => r.ms); console.log('draw time, ' + size + ': median ' + median(ms) + ' ms, slowest ' + Math.max(...ms) + ' ms (' + ms.length + ' draws)'); }
    fs.writeFileSync(process.argv[2] || path.join(root, 'measure-weight.json'), JSON.stringify(out, null, 1));
    code = 0;
  } catch (e) { console.log('FAIL ' + e.message); } finally {
    if (browser) await browser.close().catch(() => {});
    if (server.listening) await new Promise((r) => { server.close(r); if (server.closeAllConnections) server.closeAllConnections(); });
  }
  process.exitCode = code;
}
module.exports = { resolveInside, createServer };
if (require.main === module) main();
