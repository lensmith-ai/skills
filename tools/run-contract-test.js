#!/usr/bin/env node
/* Opens tools/contract-test.html in a real browser with Playwright and prints the one result line. Exit code 0 on PASS, 1 on FAIL, 2 on bad usage.
   Needs: node, and the playwright package with a browser installed (npm i playwright && npx playwright install chromium).
   It starts its own small web server on 127.0.0.1 only, serves only real files inside this folder (a path that leaves the folder, by ../, by an
   encoded ../ or by a symbolic link, is refused), and closes the browser and the server whatever happens.
   usage: node tools/run-contract-test.js [--browser chromium|webkit|firefox] [--port 0]
   Without Playwright: serve this folder on loopback (python3 -m http.server 8000 --bind 127.0.0.1) and open /tools/contract-test.html by hand;
   the page prints the same line. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };

/* Real-path containment: the request path is decoded (a malformed escape is refused), joined to the root, resolved through symbolic links,
   and served only if the real file is inside the real root directory. A name that merely starts with the root's name does not count. */
function resolveInside(root, urlPath) {
  if (typeof urlPath !== 'string' || urlPath[0] !== '/') return { status: 400 };
  let decoded;
  try { decoded = decodeURIComponent(urlPath); } catch (e) { return { status: 400 }; }
  if (decoded.indexOf('\0') >= 0) return { status: 400 };
  let real;
  try { real = fs.realpathSync(path.resolve(root, '.' + path.sep + decoded.replace(/^\/+/, ''))); } catch (e) { return { status: 404 }; }
  const rel = path.relative(root, real);
  if (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel)) return { status: 403 };
  if (rel === '' || !fs.statSync(real).isFile()) return { status: 404 };
  return { file: real };
}
function createServer(root) {
  return http.createServer((req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
      const r = resolveInside(root, (req.url || '').split('?')[0].split('#')[0]);
      if (!r.file) { res.writeHead(r.status); res.end(); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(r.file)] || 'application/octet-stream' });
      fs.createReadStream(r.file).on('error', () => res.destroy()).pipe(res);
    } catch (e) { try { res.writeHead(500); res.end(); } catch (_) { /* connection already gone */ } }
  });
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : dflt; };
  const bad = args.filter((a) => a.startsWith('--') && !['--browser', '--port'].includes(a));
  const port = Number(opt('port', '0')), name = opt('browser', 'chromium');
  if (bad.length || !Number.isInteger(port) || port < 0 || port > 65535 || !['chromium', 'webkit', 'firefox'].includes(name)) {
    console.error('usage: node tools/run-contract-test.js [--browser chromium|webkit|firefox] [--port 0..65535]' + (bad.length ? '  (unknown option ' + bad[0] + ')' : '')); process.exitCode = 2; return;
  }
  let pw;
  try { pw = require('playwright'); } catch (_) { console.error('Playwright is not installed. Run: npm i playwright && npx playwright install chromium\nOr open tools/contract-test.html by hand from a loopback static server.'); process.exitCode = 2; return; }
  const server = createServer(fs.realpathSync(path.resolve(__dirname, '..')));
  let browser, code = 1;
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); });
    browser = await pw[name].launch();
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    const response = await page.goto('http://127.0.0.1:' + server.address().port + '/tools/contract-test.html');
    if (!response || !response.ok()) throw new Error('the contract test page did not load (HTTP ' + (response ? response.status() : 'no response') + ')');
    await page.waitForFunction(() => window.__contract, null, { timeout: 60000 });
    const line = await page.evaluate(() => window.__contract);
    console.log(line + (errors.length ? '  (page errors: ' + errors.join(' | ') + ')' : ''));
    code = /^PASS/.test(line) && !errors.length ? 0 : 1;
  } catch (e) { console.log('FAIL ' + e.message); } finally {
    if (browser) await browser.close().catch(() => {});
    if (server.listening) await new Promise((r) => { server.close(r); if (server.closeAllConnections) server.closeAllConnections(); });
  }
  process.exitCode = code;
}
module.exports = { resolveInside, createServer };
if (require.main === module) main();
