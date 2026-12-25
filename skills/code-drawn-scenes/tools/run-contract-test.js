#!/usr/bin/env node
/* Opens tools/contract-test.html in a real browser with Playwright and prints the one result line. Exit code 0 on PASS, 1 on FAIL, 2 on bad usage.
   Needs Node and an already available Playwright browser; it never installs or downloads either dependency.
   It starts its own small web server on 127.0.0.1 only, serves only real files inside this folder (a path that leaves the folder, by ../, by an
   encoded ../ or by a symbolic link, is refused), and closes the browser and the server whatever happens.
   usage: node tools/run-contract-test.js [--browser chromium|webkit|firefox] [--port 0] [--scene path/to/scene.js ...] [--test rebuild|palette]
   --scene adds a scene file that lives anywhere (your project, not this folder) to the test page, so no script tag has to be edited; give it once per file,
   helper files first. Only the files you name are served, under /__scene/. --test palette runs the palette test instead of the rebuild test.
   Without Playwright it reports that the authorized browser check was not run. */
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
/* extras: real files outside root that the page may load, as ['/__scene/0/name.js', realPath]; the test page gets a script tag for each */
function createServer(root, extras) {
  const extra = new Map(extras || []);
  return http.createServer((req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
      const urlPath = (req.url || '').split('?')[0].split('#')[0];
      if (extra.has(urlPath)) { res.writeHead(200, { 'content-type': TYPES['.js'] }); fs.createReadStream(extra.get(urlPath)).on('error', () => res.destroy()).pipe(res); return; }
      const r = resolveInside(root, urlPath);
      if (r.file && extra.size && /\/tools\/[a-z-]+-test\.html$/.test(urlPath)) {
        const tags = [...extra.keys()].map((u) => '<script src="' + u + '"></script>\n').join('');
        res.writeHead(200, { 'content-type': TYPES['.html'] }); res.end(fs.readFileSync(r.file, 'utf8').replace(/(<script src="[a-z-]+-test\.js">)/, tags + '$1')); return;
      }
      if (!r.file) { res.writeHead(r.status); res.end(); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(r.file)] || 'application/octet-stream' });
      fs.createReadStream(r.file).on('error', () => res.destroy()).pipe(res);
    } catch (e) { try { res.writeHead(500); res.end(); } catch (_) { /* connection already gone */ } }
  });
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : dflt; };
  const bad = args.filter((a) => a.startsWith('--') && !['--browser', '--port', '--scene', '--test'].includes(a));
  const port = Number(opt('port', '0')), name = opt('browser', 'chromium'), which = opt('test', 'rebuild');
  const scenes = args.reduce((a, x, i) => (x === '--scene' ? a.concat(args[i + 1] || '') : a), []);
  const usage = (why) => { console.error('usage: node tools/run-contract-test.js [--browser chromium|webkit|firefox] [--port 0..65535] [--scene path/to/scene.js ...] [--test rebuild|palette]  (' + why + ')'); process.exitCode = 2; };
  if (bad.length || !Number.isInteger(port) || port < 0 || port > 65535 || !['chromium', 'webkit', 'firefox'].includes(name) || !['rebuild', 'palette'].includes(which)) return usage(bad.length ? 'unknown option ' + bad[0] : 'a value is not allowed');
  const extras = [];
  for (const f of scenes) {
    let real; try { real = fs.realpathSync(path.resolve(f)); if (!fs.statSync(real).isFile() || path.extname(real) !== '.js') throw new Error(); } catch (_) { return usage('--scene needs a .js file that exists: ' + f); }
    extras.push(['/__scene/' + extras.length + '/' + path.basename(real).replace(/[^A-Za-z0-9._-]/g, '_'), real]);
  }
  let pw;
  try { pw = require('playwright'); } catch (_) { console.error('Playwright is not available to Node. Nothing was installed or downloaded, and this check was not run.'); process.exitCode = 2; return; }
  const server = createServer(fs.realpathSync(path.resolve(__dirname, '..')), extras);
  let browser, code = 1;
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); });
    browser = await pw[name].launch({ chromiumSandbox: true });   // Playwright leaves Chromium's sandbox off unless asked; no option here turns it off
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    const response = await page.goto('http://127.0.0.1:' + server.address().port + '/tools/' + (which === 'palette' ? 'palette-test' : 'contract-test') + '.html');
    if (!response || !response.ok()) throw new Error('the ' + (which === 'palette' ? 'palette' : 'contract') + ' test page did not load (HTTP ' + (response ? response.status() : 'no response') + ')');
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
