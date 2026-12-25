#!/usr/bin/env node
/* Contrast of DOM text against the pixels behind it, in a real browser (Chromium).

   WHAT IT MEASURES. For one page in this folder, at one window size, 600 ms after the page loads: every text node that has a visible box inside the
   window. For each box it takes the text colour (with the opacity of the element and its parents multiplied in), makes all text transparent, takes a
   screenshot, reads every second pixel (in reading order) inside the box, and works out the WCAG contrast ratio of the text colour over each of those
   pixels. It reports the ratio at the 3rd percentile: 3 percent of the sampled pixels have a LOWER ratio than the number printed, so a few bright
   pixels under a word (a star) do not fail it, but a word that is unreadable over a tenth of its box does.

   WHAT IT CANNOT SEE. Some of these the tool reports by itself, some it refuses, and some are always manual checks.
   Reported by the tool (a NOT MEASURED line; the page still passes or fails on what was measured): the page has a canvas, an image (img), a video,
   a form field, SVG <text>, text made by ::before or ::after, or text boxes outside the window (scrolled out or below the fold). The tool
   notices that these exist; it does not read any text inside them.
   Refused by the tool (CONTRAST FAIL, instead of guessing): text whose computed colour is not rgb() or rgba() (lab, oklch, color(display-p3 ...)),
   text filled by a background (background-clip: text), a parent with a filter or a blend mode. A plain rgb or rgba -webkit-text-fill-color that
   differs from color IS measured (the fill is used).
   Always manual, never detected: text that appears later (animation, a menu, a state after a click); the change the tool makes to anything drawn in
   currentColor (icons, borders), because it makes all text colour transparent to see the pixels behind it; opacity on a group of elements (it is
   multiplied in per element, not composited as a group) and occlusion by other elements except as the screenshot happens to show them; other window
   sizes; hover and focus states.
   A PASS therefore says only: every measured viewport text box reached the stated ratio at its 3rd-percentile sampled pixel.
   It says nothing about the pictures, the text size, hover or focus states, other window sizes, or the items above.

   FAILS CLOSED (exit 1; exit 2 for a bad command line): zero measured boxes; a page that did not load or answered 4xx/5xx (exit 1, whatever the status); any page error, console
   error, or failed or 4xx/5xx resource; text it cannot measure; a --min that is not a number from above 0 to 21; a path that is not a real file
   inside this folder.

   usage: node tools/measure-contrast.js <path in this folder, e.g. examples/preview.html> [--query "?id=x&w=960&h=540&text=1&paint=day"]
                                         [--width 390] [--height 844] [--scheme light|dark] [--min 4.5] [--root <your project folder>]
   --root serves your project folder instead of this one (the page path is then inside it, e.g. art/preview.html), so a page and a scene that live
   in your project are measured where they are.
   Needs an already available Playwright runtime; it never installs or downloads one. Its own server is on 127.0.0.1 only and serves only real files inside this
   folder (no ../, no encoded ../, no symbolic link out); the browser and the server are closed whatever happens. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const root = fs.realpathSync(path.resolve(__dirname, '..'));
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

const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const USAGE = 'usage: node tools/measure-contrast.js <path in this folder> [--query "?id=x&w=960&h=540&text=1&paint=day"] [--width 390] [--height 844] [--scheme light|dark] [--min 4.5] [--root <your project folder>]';
const usageFail = (why) => { console.error('FAIL input: ' + why + '\n' + USAGE); process.exitCode = 2; };

async function main() {
  const args = process.argv.slice(2);
  const target = args[0];
  const known = ['--query', '--width', '--height', '--scheme', '--min', '--root'];
  const given = {};
  for (let i = 1; i < args.length; i += 2) {
    if (!known.includes(args[i])) return usageFail('unknown or misplaced argument "' + args[i] + '"');
    if (args[i + 1] === undefined) return usageFail(args[i] + ' needs a value');
    given[args[i].slice(2)] = args[i + 1];
  }
  if (!target || target.startsWith('--')) return usageFail('no page given');
  const num = (name, dflt) => (given[name] === undefined ? dflt : (/^\s*[0-9.]+\s*$/.test(given[name]) ? Number(given[name]) : NaN));
  const min = num('min', 4.5), w = num('width', 390), h = num('height', 844);
  const scheme = given.scheme === undefined ? 'dark' : given.scheme, query = given.query === undefined ? '' : given.query;
  if (!Number.isFinite(min) || !(min > 0) || min > 21) return usageFail('--min must be a number above 0 and not above 21 (got "' + given.min + '")');
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 100 || h < 100 || w > 4000 || h > 4000) return usageFail('--width and --height must be whole numbers from 100 to 4000');
  if (scheme !== 'light' && scheme !== 'dark') return usageFail('--scheme must be light or dark (got "' + scheme + '")');
  if (query !== '' && query[0] !== '?') return usageFail('--query must start with ? (got "' + query + '")');
  let base = root;
  if (given.root !== undefined) { try { base = fs.realpathSync(path.resolve(given.root)); if (!fs.statSync(base).isDirectory()) throw new Error(); } catch (_) { return usageFail('--root is not a folder: ' + given.root); } }
  const found = resolveInside(base, '/' + target.split('/').map(encodeURIComponent).join('/'));
  if (!found.file) return usageFail('"' + target + '" is not a real file inside ' + (base === root ? 'this folder' : base) + ' (' + found.status + ')');
  let pw;
  try { pw = require('playwright'); } catch (_) { console.error('Playwright is not available to Node. Nothing was installed or downloaded, and this check was not run.'); process.exitCode = 2; return; }

  const server = createServer(base);
  let browser, code = 1;
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    browser = await pw.chromium.launch({ chromiumSandbox: true });   // Playwright leaves the sandbox off unless asked; no option here turns it off
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: scheme });
    const page = await ctx.newPage();
    const problems = [];
    page.on('pageerror', (e) => problems.push('page error: ' + String(e).split('\n')[0]));
    page.on('console', (m) => { if (m.type() === 'error') problems.push('console error: ' + m.text().slice(0, 120)); });
    page.on('requestfailed', (r) => problems.push('request failed: ' + r.url()));
    page.on('response', (r) => { if (r.status() >= 400) problems.push('HTTP ' + r.status() + ': ' + r.url()); });
    const response = await page.goto('http://127.0.0.1:' + server.address().port + '/' + target.split('/').map(encodeURIComponent).join('/') + query);
    if (!response || !response.ok()) { console.log('CONTRAST FAIL the page did not load (HTTP ' + (response ? response.status() : 'no response') + '): nothing was measured'); return; } // code stays 1; the finally below assigns the exit status, so no return can skip it
    await page.waitForTimeout(600);
    const items = await page.evaluate(() => {
      const out = { boxes: [], unsupported: [], outside: 0, hidden: 0, unseen: {} };
      const rgb = (v) => { const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/.exec(v || ''); return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : (m[5] ? Number(m[4]) / 100 : Number(m[4]))] : null; };
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
      while ((n = walker.nextNode())) {
        const text = n.nodeValue.trim(); const el = n.parentElement;
        if (!text || !el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'OPTION'].includes(el.tagName)) continue;
        if (el.closest('svg')) { out.unseen['svg text'] = (out.unseen['svg text'] || 0) + 1; continue; }
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none') { out.hidden += 1; continue; }
        const r = document.createRange(); r.selectNodeContents(n);
        const all = [...r.getClientRects()].filter((q) => q.width > 2 && q.height > 4);
        const rects = all.map((q) => [Math.max(0, q.left), Math.max(0, q.top), Math.min(innerWidth, q.right) - Math.max(0, q.left), Math.min(innerHeight, q.bottom) - Math.max(0, q.top)]).filter((q) => q[2] > 2 && q[3] > 4);
        if (!rects.length) { if (all.length) out.outside += 1; else out.hidden += 1; continue; }
        const label = text.slice(0, 40);
        let reason = '';
        const fill = cs.webkitTextFillColor, col = rgb(fill) || rgb(cs.color);
        if (!rgb(cs.color) || (fill && !rgb(fill))) reason = 'a colour that is not rgb() once computed (' + (rgb(cs.color) ? fill : cs.color) + ')';
        let op = 1;
        for (let a = el; a; a = a.parentElement) {
          const s = getComputedStyle(a); op *= Number(s.opacity);
          if (s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text') reason = reason || 'text filled by a background (background-clip: text)';
          if (s.filter !== 'none') reason = reason || 'a parent with a filter';
          if (s.mixBlendMode !== 'normal') reason = reason || 'a parent with a blend mode';
        }
        if (reason) { out.unsupported.push('"' + label + '": ' + reason); continue; }
        out.boxes.push({ text: label, color: col, op, size: parseFloat(cs.fontSize), rects });
      }
      const count = (sel) => document.querySelectorAll(sel).length;
      [['canvas', 'canvas'], ['image (img)', 'img'], ['video', 'video'], ['form field', 'input, textarea, select']].forEach(([k, sel]) => { if (count(sel)) out.unseen[k] = count(sel); });
      let pseudo = 0; document.querySelectorAll('body *').forEach((e) => ['::before', '::after'].forEach((p) => { const c = getComputedStyle(e, p).content; if (c && c !== 'none' && c !== 'normal' && c !== '""') pseudo += 1; }));
      if (pseudo) out.unseen['::before/::after text'] = pseudo;
      return out;
    });
    await page.addStyleTag({ content: '* { color: transparent !important; text-decoration-color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important }' });
    await page.waitForTimeout(150);
    const shot = (await page.screenshot()).toString('base64');
    const px = await page.evaluate(async ({ shot, boxes, w, h }) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + shot; await img.decode();
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      return boxes.map((it) => { const all = []; it.rects.forEach(([x, y, rw, rh]) => { const d = g.getImageData(Math.floor(x), Math.floor(y), Math.max(1, Math.ceil(rw)), Math.max(1, Math.ceil(rh))).data; for (let i = 0; i < d.length; i += 8) all.push([d[i], d[i + 1], d[i + 2]]); }); return all; });
    }, { shot, boxes: items.boxes, w, h });
    const rows = items.boxes.map((it, i) => {
      const [r, g, b, a = 1] = it.color, al = a * it.op;
      const rs = px[i].map((bg) => ratio([r * al + bg[0] * (1 - al), g * al + bg[1] * (1 - al), b * al + bg[2] * (1 - al)], bg)).sort((p, q) => p - q);
      return rs.length ? { text: it.text, size: it.size, min: rs[Math.min(rs.length - 1, Math.floor(rs.length * .03))] } : null;
    }).filter(Boolean).sort((p, q) => p.min - q.min);

    console.log(rows.length + ' text boxes measured (window ' + w + 'x' + h + ', ' + scheme + ' scheme, 600 ms after load; every second pixel; ratio at the 3rd-percentile pixel, so 3 percent of the sampled pixels are lower).');
    rows.slice(0, 5).forEach((r) => console.log('  ' + r.min.toFixed(2) + ':1  "' + r.text + '" (' + r.size + ' px)'));
    const low = rows.filter((r) => r.min < min);
    if (low.length > 5) { console.log(low.length + ' boxes are under ' + min + ':1. All of them:'); low.slice(0, 50).forEach((r) => console.log('  ' + r.min.toFixed(2) + ':1  "' + r.text + '"')); if (low.length > 50) console.log('  ... and ' + (low.length - 50) + ' more'); }
    const unseen = Object.entries(items.unseen).map(([k, v]) => v + ' ' + k);
    if (items.outside) unseen.push(items.outside + ' text node(s) outside the window');
    if (unseen.length) console.log('NOT MEASURED (check by eye): ' + unseen.join(', ') + '.');
    if (problems.length) console.log('PAGE PROBLEMS (' + problems.length + '): ' + [...new Set(problems)].slice(0, 5).join(' | '));
    if (items.unsupported.length) console.log('UNSUPPORTED TEXT (' + items.unsupported.length + '): ' + items.unsupported.slice(0, 5).join(' | '));
    if (problems.length) console.log('CONTRAST FAIL the page reported errors or failed resources, so what was painted may not be what you meant; fix them first');
    else if (items.unsupported.length) console.log('CONTRAST FAIL ' + items.unsupported.length + ' text box(es) use something this tool cannot measure; check them by eye or simplify them');
    else if (rows.length === 0) console.log('CONTRAST FAIL measured 0 text boxes: the page shows no text inside the ' + w + 'x' + h + ' window (none, below the fold, or drawn in an image or canvas). Nothing was checked');
    else if (low.length) console.log('CONTRAST FAIL ' + low.length + ' of ' + rows.length + ' text boxes under ' + min + ':1');
    else { console.log('CONTRAST PASS ' + rows.length + ' viewport text box(es), each at ' + min + ':1 or better at its 3rd-percentile sampled pixel. Only that: see the header for what is not measured.'); code = 0; }
  } catch (e) { console.log('CONTRAST FAIL the measurement could not be completed: ' + (e && e.message ? e.message.split('\n')[0] : e)); } finally {
    if (browser) await browser.close().catch(() => {});
    if (server.listening) await new Promise((r) => { server.close(r); if (server.closeAllConnections) server.closeAllConnections(); });
    process.exitCode = code; // set here, in the finally, so every return and every throw above ends with the status of `code` (1 unless the page was measured and passed)
  }
}
module.exports = { resolveInside, createServer };
if (require.main === module) main();
