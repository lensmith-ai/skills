#!/usr/bin/env node
/* Looks at a scene: draws it at phone and wide size, night and day, and saves the four pictures as ONE sheet (a PNG).
   usage: node tools/look.js path/to/scene.js [--id scene-id] [--with helper.js ...] [--out sheet.png] [--replace]
   Run it in your project folder. The scene, the helpers and the sheet must be inside that folder, links followed. Default sheet: looks/<id>.png
   beside the scene file; if that exists the next free name is used (<id>-2.png ...). --out names the sheet and is refused if it exists.
   --replace writes over the existing sheet: use it only when the person asked. --with names helper files that load first.
   It runs the scene file in a browser, so give it only files you trust. The only browser it uses is one Playwright starts, with the browser's
   safety sandbox on; no option turns that off. It never installs or downloads anything. The sheet is drawn into a fresh temporary file and moved
   into place only when the page loaded, reported ready and reported no error. It also reports a big empty block and a day picture that looks like
   the night one. With no Playwright browser it prints "I have not seen this picture", one command to look yourself, and exits 3. Its server is on
   127.0.0.1 only and serves only the engine, your scene files and the preview page. Exit: 0 saw it, 1 no new sheet, 2 bad command line, 3 no browser. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const { within, entry, realTarget, quote } = require('./project-paths.js');
const skill = fs.realpathSync(path.resolve(__dirname, '..'));
const args = process.argv.slice(2);
const usage = (why) => { console.error('look: ' + why + '\nusage: node tools/look.js path/to/scene.js [--id scene-id] [--with helper.js ...] [--out sheet.png] [--replace]'); process.exit(2); };
const files = [], withs = []; let id, out, replace = false;
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--id' || a === '--out' || a === '--with') {
    const value = args[++i];
    if (!value || value.startsWith('--')) usage(a + ' needs a value');
    if (a === '--id') id = value; else if (a === '--out') out = value; else withs.push(value);
  } else if (a === '--replace') replace = true;
  else if (a.startsWith('--')) usage('unknown option ' + a); else files.push(a);
}
if (files.length !== 1) usage('give exactly one scene file');
const project = fs.realpathSync(process.cwd());
const real = (f) => {
  let r;
  try { r = fs.realpathSync(path.resolve(f)); if (!fs.statSync(r).isFile() || path.extname(r) !== '.js') throw new Error(); } catch (_) { usage('not a .js file that exists: ' + f); }
  if (!within(project, r)) usage('that file is outside the project folder (run this from your project): ' + f);
  return r;
};
const sceneFile = real(files[0]), helpers = withs.map(real);
id = id || ((/Scenes\.register\(\s*['"]([a-z][a-z0-9-]*)['"]/.exec(fs.readFileSync(sceneFile, 'utf8')) || [])[1]);
if (!id) usage('could not find Scenes.register(\'id\', ...) in the file; give --id');
if (!/^[a-z][a-z0-9-]*$/.test(id) || id === 'constructor') usage('the id must be lower case letters, digits and hyphens, and not a reserved name');

/* ---- where the sheet goes. Checked before the browser starts, and again when the sheet is put there. ---- */
const given = out !== undefined;
out = path.resolve(out || path.join(path.dirname(sceneFile), 'looks', id + '.png'));
function checkTarget(file) {
  if (!file.endsWith('.png')) usage('the sheet name must end in .png: ' + file);
  if (!given && entry(path.dirname(file)) && entry(path.dirname(file)).isSymbolicLink()) usage('will not write through a linked looks folder: ' + path.dirname(file));
  let where;
  try { where = realTarget(path.dirname(file)); } catch (e) { usage(e.message); }
  if (!within(project, where)) usage('the sheet would be outside the project folder: ' + file);
  const there = entry(file);
  if (there && !there.isFile()) usage('will not write to a link or a folder: ' + file);
}
checkTarget(out);
if (!replace) {
  if (given && entry(out)) usage('will not replace an existing file (add --replace only if the person asked): ' + out);
  for (let n = 2; !given && entry(out); n += 1) { out = path.join(path.dirname(out), id + '-' + n + '.png'); checkTarget(out); }
}
/* Puts the finished sheet in place. link() fails if the name was taken meanwhile and never follows a link there. */
function publish(tmp) {
  const fd = fs.openSync(tmp, 'r'), sig = Buffer.alloc(8);
  try { fs.readSync(fd, sig, 0, 8, 0); } finally { fs.closeSync(fd); }
  if (sig.toString('hex') !== '89504e470d0a1a0a') throw new Error('the browser did not write a PNG sheet');
  if (!within(project, realTarget(path.dirname(out)))) throw new Error('the sheet folder was moved outside the project folder');
  if (replace) { fs.renameSync(tmp, out); return; }
  try { fs.linkSync(tmp, out); } catch (e) {
    if (e.code === 'EEXIST') throw new Error('another file took the name meanwhile and was not replaced: ' + out);
    fs.copyFileSync(tmp, out, fs.constants.COPYFILE_EXCL);      // a file system without hard links
  }
}
const all = helpers.concat(sceneFile).map((f, i) => ['__scene/' + i + '/' + path.basename(f).replace(/[^A-Za-z0-9._-]/g, '_'), f]);
const template = fs.readFileSync(path.join(__dirname, 'preview-template.html'), 'utf8').replace(/__SCENE__/g, all.map((a) => a[0]).join(',')).replace(/__ID__/g, id);
const TYPES = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent((req.url || '').split('?')[0]); } catch (_) { res.writeHead(400); res.end(); return; }
  let file = null, type = TYPES['.js'];
  if (req.method !== 'GET') { res.writeHead(405); res.end(); return; }
  if (p === '/preview.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(template); return; }
  const m = /^\/engine\/(scene\.js|plate\.css|grain\.png)$/.exec(p);
  if (m) { file = path.join(skill, 'engine', m[1]); type = TYPES[path.extname(file)]; } else { const hit = all.find((a) => '/' + a[0] === p); if (hit) file = hit[1]; }
  if (!file) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(res);
});

/* ---- finding a browser ---- */
function findPlaywright() { try { return { lib: require('playwright'), tried: [] }; } catch (_) { return { lib: null, tried: ['Playwright is not available to Node'] }; } }
const noBrowser = (pw) => {
  const dir = path.dirname(sceneFile), hasPreview = !!entry(path.join(dir, 'preview.html'));
  console.log('I have not seen this picture. No browser was started (' + pw.tried.join(', ') + ').');
  console.log('To look at it yourself, run:  cd ' + quote(dir) + ' && python3 -m http.server 8000 --bind 127.0.0.1');
  console.log(hasPreview ? 'then open  http://127.0.0.1:8000/preview.html  (phone and wide, night and day).' : 'then open  http://127.0.0.1:8000/preview.html  after running, in your project: node ' + quote(path.join(skill, 'tools/start.js')) + ' ' + quote(dir) + ' ' + quote(id) + '  (it keeps your scene file).');
  console.log('Do not call this picture finished until someone has looked at it.');
};

/* ---- what the pixels say (Playwright only) ---- */
async function judge(page, shots) {
  const data = Object.fromEntries(Object.entries(shots).map(([k, b]) => [k, 'data:image/png;base64,' + b.toString('base64')]));
  return page.evaluate(async (d) => {
    const load = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = u; });
    const px = {}; for (const k of Object.keys(d)) { const i = await load(d[k]), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); px[k] = { w: i.width, h: i.height, a: g.getImageData(0, 0, i.width, i.height).data }; }
    const out = [];
    const lumAt = (p, x, y) => { const o = (y * p.w + x) * 4; return .2126 * p.a[o] + .7152 * p.a[o + 1] + .0722 * p.a[o + 2]; };
    for (const size of ['phone', 'wide']) {
      const n = px['night-' + size], dd = px['day-' + size]; if (!n || !dd) continue;
      let s = 0, c = 0; for (let y = 0; y < n.h; y += 3) for (let x = 0; x < n.w; x += 3) { const o = (y * n.w + x) * 4; s += (Math.abs(n.a[o] - dd.a[o]) + Math.abs(n.a[o + 1] - dd.a[o + 1]) + Math.abs(n.a[o + 2] - dd.a[o + 2])) / 3; c += 1; }
      if (s / c < 25) out.push('WARN ' + size + ': the day picture is almost the same as the night one (average difference ' + (s / c).toFixed(0) + ' of 255). Give the scene a day set in its palette.');
    }
    for (const k of Object.keys(px)) {
      const p = px[k], G = 12, cols = Math.floor(p.w / G), rows = Math.floor(p.h / G), flat = new Uint8Array(cols * rows), mean = new Float32Array(cols * rows * 3);
      for (let gy = 0; gy < rows; gy += 1) for (let gx = 0; gx < cols; gx += 1) { let lo = 255, hi = 0, r = 0, g = 0, b = 0, n = 0; for (let y = gy * G; y < gy * G + G; y += 2) for (let x = gx * G; x < gx * G + G; x += 2) { const l = lumAt(p, x, y), o = (y * p.w + x) * 4; r += p.a[o]; g += p.a[o + 1]; b += p.a[o + 2]; n += 1; if (l < lo) lo = l; if (l > hi) hi = l; } const j = gy * cols + gx; flat[j] = hi - lo < 18 ? 1 : 0; mean[j * 3] = r / n; mean[j * 3 + 1] = g / n; mean[j * 3 + 2] = b / n; }
      const seen = new Uint8Array(cols * rows); let best = null;
      for (let s0 = 0; s0 < flat.length; s0 += 1) { if (!flat[s0] || seen[s0]) continue; const st = [s0]; seen[s0] = 1; let n = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; while (st.length) { const v = st.pop(), vx = v % cols, vy = (v / cols) | 0; n += 1; x0 = Math.min(x0, vx); x1 = Math.max(x1, vx); y0 = Math.min(y0, vy); y1 = Math.max(y1, vy); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = vx + dx, ny = vy + dy; if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) return; const j = ny * cols + nx; const same = flat[j] && (Math.abs(mean[j * 3] - mean[v * 3]) + Math.abs(mean[j * 3 + 1] - mean[v * 3 + 1]) + Math.abs(mean[j * 3 + 2] - mean[v * 3 + 2])) / 3 < 9; if (same && !seen[j]) { seen[j] = 1; st.push(j); } }); } if (y1 >= rows * .8 && (!best || n > best.n)) best = { n, x0, x1, y0, y1 }; }
      if (best && best.n / (cols * rows) > .12) out.push('WARN ' + k + ': an empty flat block at the bottom covers ' + Math.round(100 * best.n / (cols * rows)) + '% of the picture (about x ' + best.x0 * G + '-' + (best.x1 + 1) * G + ', y ' + best.y0 * G + '-' + (best.y1 + 1) * G + '). Add shapes, hairlines (K.hatch, K.strata) or move something into it.');
    }
    return out;
  }, data);
}

(async () => {
  const none = !!process.env.CODE_DRAWN_NO_BROWSER;               // set this to see the no-browser message (the self-test does)
  const pw = none ? { lib: null, tried: ['turned off by CODE_DRAWN_NO_BROWSER'] } : findPlaywright();
  await new Promise((r, j) => { server.once('error', j); server.listen(0, '127.0.0.1', r); });
  const url = 'http://127.0.0.1:' + server.address().port + '/preview.html';
  let code = 3, browser = null, scratch = null;
  try {
    let how = '';
    if (pw.lib) {
      const cr = pw.lib.chromium, why = [];
      for (const channel of [undefined, 'chrome']) {
        try { browser = await cr.launch(Object.assign({ chromiumSandbox: true }, channel && { channel })); how = 'Playwright' + (channel ? ' with installed Chrome' : ' Chromium'); break; } catch (e) { why.push((channel || 'chromium') + ' did not start: ' + e.message.split('\n')[0].slice(0, 160)); }
      }
      if (!browser) pw.tried = why;
    }
    if (browser) {
      const page = await browser.newPage({ viewport: { width: 1420, height: 1200 } }), errs = [];
      page.on('pageerror', (e) => errs.push(String(e).split('\n')[0]));
      const response = await page.goto(url);
      if (!response || !response.ok()) throw new Error('the preview page did not load (HTTP ' + (response ? response.status() : 'no response') + ')');
      await page.waitForFunction(() => window.__ready, null, { timeout: 30000 }); await page.waitForTimeout(400);
      const pageErrors = async () => errs.concat(await page.evaluate(() => window.__errors));
      let bad = await pageErrors(), shots = null;
      if (!bad.length) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        scratch = fs.mkdtempSync(path.join(path.dirname(out), '.look-'));
        await page.locator('#sheet').screenshot({ path: path.join(scratch, 'sheet.png') });
        shots = {}; for (const el of await page.locator('[data-shot]').all()) shots[await el.getAttribute('data-shot')] = await el.screenshot();
        bad = await pageErrors();
      }
      if (bad.length) { console.log('The picture did not draw: ' + bad.join(' | ')); code = 1; } else {
        const notes = await page.evaluate(() => window.__notes), warnings = await judge(page, shots);
        publish(path.join(scratch, 'sheet.png'));
        console.log('I looked with ' + how + '. Sheet: ' + out + '  (phone and wide, night and day)');
        notes.forEach((n) => console.log('COLOURS ' + n));
        warnings.forEach((x) => console.log(x)); if (!warnings.length) console.log('The two automatic checks (day not like night, no big empty block) found nothing. They are not a judgement: look at the sheet.');
        code = 0;
      }
    } else noBrowser(pw);
  } catch (e) { console.log('The look failed: ' + e.message.split('\n')[0]); code = 1; } finally {
    if (scratch) fs.rmSync(scratch, { recursive: true, force: true });
    if (browser) await browser.close().catch(() => {});
    server.close();
  }
  if (code === 1) console.log('No new sheet was written; a sheet already there is from an earlier run.');
  process.exit(code);
})();
