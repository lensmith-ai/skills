#!/usr/bin/env node
/* Self-test of the two browser helpers in this folder (run-contract-test.js and measure-contrast.js).
   usage: node tools/test-tools.js [--no-browser]     With --no-browser no browser helper (run-contract-test.js, measure-contrast.js, look.js) is started at all; their cases are listed as NOT RUN. The page cases need Node and a Playwright that is
   already there (this never installs one). The file and tool safety cases that need no browser are in tools/test-safety.js.
   Prints one line per case, then TOOLS PASS with the count or TOOLS FAIL with the number that failed. Exit 0 only when every case passes.
   It works on a copy of this folder in the system's temporary folder (fixtures are written there, never here) and removes the copy at the end.
   Cases:
   1. contrast tool fails closed: a page with no text, a missing page, a bad --min (nope, 0, -1, 99), a bad --scheme, a page error, a failed resource,
      an unsupported colour, a text-clip gradient, text only below the fold; and passes a good page and fails a low-contrast one;
      lists every failing box and prints the count when more than five fail; warns about a canvas it cannot read.
   2. each helper's server serves only real files inside the real folder: an encoded parent path to a sibling that starts with the folder's name,
      a symbolic link to a file outside, a symbolic link to a folder outside, a malformed escape, a NUL byte, a folder and a wrong method are refused,
      the server stays up after a malformed address, and it listens on 127.0.0.1 only.
   3. each helper ends (does not hang) when something fails: a port already taken, a browser that cannot start.
   4. exit status on every way out: the helper's own server is made to answer a real 500, 404 or 403 for a page that exists (a preloaded hook wraps
      http.createServer in the child process only), and Playwright is made unavailable; every branch must end non-zero (1 for a failed measurement,
      2 for a bad command line or a missing Playwright). The old contrast tool printed "did not load (HTTP 500)" and exited 0. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), cp = require('child_process');
const PKG = fs.realpathSync(path.resolve(__dirname, '..'));
const results = []; let current = '';
/* --no-browser: none of the three helpers that can start a browser is started. Their cases are listed as NOT RUN. A case missing from this
   list would get an empty result from run() and FAIL, so none can pass without having run. */
const NO_BROWSER = process.argv.includes('--no-browser');
const NEEDS_HELPER = /^(contrast|contrast tool|contract runner|rebuild test|palette test|look)\b|: Playwright not installed/;
const notRun = [];
let started = 0;
if (NO_BROWSER) { process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(os.tmpdir(), 'no-browsers-here'); process.env.CODE_DRAWN_NO_BROWSER = '1'; }
const ok = (name, cond, detail) => { if (NO_BROWSER && NEEDS_HELPER.test(name)) { notRun.push(name); console.log('NOT RUN ' + name); return; } results.push(!!cond); console.log((cond ? 'PASS ' : 'FAIL ') + name + (!cond && detail ? '  [' + String(detail).slice(0, 300).replace(/\n/g, ' / ') + ']' : '')); };

function get(port, rawPath, method) {
  return new Promise((resolve) => {
    const req = http.request({ host: '127.0.0.1', port, path: rawPath, method: method || 'GET' }, (res) => { let body = ''; res.on('data', (d) => { body += d; }); res.on('end', () => resolve({ status: res.statusCode, body })); });
    req.on('error', (e) => resolve({ error: e.code || e.message })); req.end();
  });
}
const run = (script, args, env, timeout, pre) => {
  if (/(run-contract-test|measure-contrast|look)\.js$/.test(script)) { if (NO_BROWSER) return { status: null, stdout: '', stderr: '' }; started += 1; }
  return cp.spawnSync('node', (pre || []).concat([script], args), { encoding: 'utf8', timeout: timeout || 90000, env: Object.assign({}, process.env, env || {}), cwd: os.tmpdir() });
};

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tools-test-'));
  try {
    /* ---- 2. containment, for each helper ---- */
    const jail = path.join(tmp, 'jail'); fs.mkdirSync(path.join(jail, 'sub'), { recursive: true });
    fs.writeFileSync(path.join(jail, 'ok.html'), '<p>fine</p>'); fs.writeFileSync(path.join(jail, 'sub', 'in.js'), 'x');
    fs.writeFileSync(path.join(tmp, 'jail.sha256'), 'SIBLING-SECRET');     // a sibling whose name starts with the folder's name
    fs.writeFileSync(path.join(tmp, 'secret.txt'), 'OUTSIDE-SECRET');
    fs.symlinkSync(path.join(tmp, 'secret.txt'), path.join(jail, 'link-file')); fs.symlinkSync(tmp, path.join(jail, 'link-dir'));
    fs.symlinkSync(path.join(jail, 'ok.html'), path.join(jail, 'link-inside'));
    for (const tool of ['run-contract-test', 'measure-contrast']) {
      current = tool;
      const mod = require(path.join(PKG, 'tools', tool + '.js'));
      const server = mod.createServer(fs.realpathSync(jail));
      await new Promise((r) => server.listen(0, '127.0.0.1', r));
      const port = server.address().port;
      const g = (p, m) => get(port, p, m);
      let r = await g('/ok.html'); ok(tool + ': serves a real file inside the folder', r.status === 200 && r.body === '<p>fine</p>', JSON.stringify(r));
      r = await g('/sub/in.js'); ok(tool + ': serves a file in a sub folder', r.status === 200, JSON.stringify(r));
      r = await g('/link-inside'); ok(tool + ': a symbolic link that stays inside the folder is served', r.status === 200, JSON.stringify(r));
      for (const [label, p] of [['an encoded parent path to a sibling named like the folder', '/..%2fjail.sha256'], ['the same with %2e%2e', '/%2e%2e/jail.sha256'], ['a plain ../ path', '/../jail.sha256'], ['a double-encoded parent', '/..%252fjail.sha256']]) {
        r = await g(p); ok(tool + ': refuses ' + label + ' (' + p + ')', r.status !== 200 && !/SIBLING-SECRET/.test(r.body || ''), JSON.stringify(r));
      }
      r = await g('/link-file'); ok(tool + ': refuses a symbolic link to a file outside the folder', r.status === 403 && !/OUTSIDE-SECRET/.test(r.body || ''), JSON.stringify(r));
      r = await g('/link-dir/secret.txt'); ok(tool + ': refuses a path through a symbolic link to a folder outside', r.status === 403 && !/OUTSIDE-SECRET/.test(r.body || ''), JSON.stringify(r));
      r = await g('/%E0%A4%A'); ok(tool + ': a malformed escape is answered 400, not a crash', r.status === 400, JSON.stringify(r));
      r = await g('/%00'); ok(tool + ': a NUL byte is answered 400', r.status === 400, JSON.stringify(r));
      r = await g('/ok.html'); ok(tool + ': the server is still up after the malformed requests', r.status === 200, JSON.stringify(r));
      r = await g('/sub/'); ok(tool + ': a folder is not served', r.status === 404, JSON.stringify(r));
      r = await g('/ok.html', 'POST'); ok(tool + ': a POST is refused (405)', r.status === 405, JSON.stringify(r));
      ok(tool + ': the test server is bound to 127.0.0.1', server.address().address === '127.0.0.1', JSON.stringify(server.address()));
      await new Promise((rr) => { server.close(rr); if (server.closeAllConnections) server.closeAllConnections(); });
      const src = fs.readFileSync(path.join(PKG, 'tools', tool + '.js'), 'utf8');
      ok(tool + ': source has no startsWith(root) containment and every listen() names 127.0.0.1', !/startsWith\((?:root|rootDir)\)/.test(src) && (src.match(/\.listen\(/g) || []).length === (src.match(/\.listen\([^)]*'127\.0\.0\.1'/g) || []).length && /listen\(/.test(src), '');
    }

    /* ---- a copy of the package for the page cases ---- */
    const copy = path.join(tmp, 'pkg'); fs.cpSync(PKG, copy, { recursive: true });
    const fx = (name, html) => fs.writeFileSync(path.join(copy, name), '<!doctype html><html><head><meta charset="utf-8"><title>t</title></head><body style="margin:0;background:#fff;color:#000;font:20px system-ui">' + html + '</body></html>');
    fx('good.html', '<p style="margin:20px">Black text on white.</p>');
    fx('low.html', '<p style="margin:20px;color:#777;background:#888">Grey on grey.</p>');
    fx('seven.html', Array.from({ length: 7 }, (_, i) => '<p style="margin:6px;color:#777;background:#888">Grey line ' + i + '</p>').join(''));
    fx('lab.html', '<p style="margin:20px;color:lab(50% 40 59)">Text in a colour space the tool cannot read.</p>');
    fx('clip.html', '<p style="margin:20px;color:transparent;background:linear-gradient(90deg,#000,#f00);-webkit-background-clip:text;background-clip:text">Gradient text.</p>');
    fx('below.html', '<p style="position:absolute;top:3000px;left:20px">Far below the window.</p>');
    fx('canvas.html', '<p style="margin:20px">Black text on white.</p><canvas width="50" height="50"></canvas>');
    fx('err.html', '<p style="margin:20px">Black text on white.</p><script>nothing_here_is_defined();</script>');
    fx('fill-ok.html', '<p style="margin:20px;color:#fff;-webkit-text-fill-color:#000">Fill is black on white; color is white.</p>');
    fx('fill-low.html', '<p style="margin:20px;color:#000;-webkit-text-fill-color:#777;background:#888">Fill is grey on grey; color is black.</p>');
    fx('res.html', '<link rel="stylesheet" href="missing-style.css"><p style="margin:20px">Black text on white.</p>');
    const C = path.join(copy, 'tools', 'measure-contrast.js');
    const cc = (args, env) => run(C, args, env);
    const exp = (name, r, code, re) => ok(name, r.status === code && re.test(r.stdout + r.stderr), 'exit ' + r.status + ' ' + (r.stdout + r.stderr).trim().split('\n').slice(-2).join(' / '));

    /* ---- 1. the contrast tool fails closed ---- */
    current = 'contrast';
    exp('contrast: a page with no text FAILs (the old tool printed PASS all 0)', cc(['examples/preview.html']), 1, /CONTRAST FAIL measured 0 text boxes/);
    exp('contrast: text only below the window FAILs and says so', cc(['below.html']), 1, /NOT MEASURED \(check by eye\): [^\n]*outside the window[\s\S]*CONTRAST FAIL measured 0 text boxes/);
    exp('contrast: a missing page is refused with a reason', cc(['no-such-page.html']), 2, /not a real file inside this folder \(404\)/);
    exp('contrast: a path outside the folder is refused', cc(['../pkg.sha256']), 2, /not a real file inside this folder/);
    exp('contrast: an absolute path is refused', cc(['/etc/hostname']), 2, /not a real file inside this folder/);
    for (const bad of ['nope', '0', '-1', '99', 'NaN', '1e3']) exp('contrast: --min ' + bad + ' is refused', cc(['good.html', '--min', bad]), 2, /--min must be a number above 0/);
    exp('contrast: --min with no value is refused', cc(['good.html', '--min']), 2, /needs a value/);
    exp('contrast: an unknown option is refused', cc(['good.html', '--mni', '4']), 2, /unknown or misplaced argument/);
    exp('contrast: a bad --scheme is refused', cc(['good.html', '--scheme', 'sepia']), 2, /--scheme must be light or dark/);
    exp('contrast: a query without ? is refused', cc(['good.html', '--query', 'paint=day']), 2, /--query must start with \?/);
    exp('contrast: a page error FAILs', cc(['err.html']), 1, /PAGE PROBLEMS[\s\S]*page error[\s\S]*CONTRAST FAIL the page reported errors/);
    exp('contrast: a failed resource (HTTP 404 for a style sheet) FAILs', cc(['res.html']), 1, /PAGE PROBLEMS[\s\S]*HTTP 404[\s\S]*CONTRAST FAIL/);
    exp('contrast: an unsupported colour space (lab) FAILs instead of guessing', cc(['lab.html']), 1, /UNSUPPORTED TEXT[\s\S]*not rgb\(\)[\s\S]*CONTRAST FAIL 1 text box/);
    exp('contrast: gradient text (background-clip: text) FAILs instead of guessing', cc(['clip.html']), 1, /UNSUPPORTED TEXT[\s\S]*background-clip: text/);
    exp('contrast: a good page PASSes, and the PASS line says only what was measured', cc(['good.html']), 0, /1 text boxes measured[\s\S]*CONTRAST PASS 1 viewport text box\(es\), each at 4\.5:1 or better at its 3rd-percentile sampled pixel\. Only that/);
    exp('contrast: a low-contrast page FAILs with its ratio', cc(['low.html']), 1, /CONTRAST FAIL 1 of 1 text boxes under 4\.5:1/);
    exp('contrast: the same page PASSes at a lower --min (the threshold is used)', cc(['low.html', '--min', '1.1']), 0, /CONTRAST PASS/);
    let r = cc(['seven.html']);
    ok('contrast: with seven failing boxes it prints the count and lists all seven', r.status === 1 && /7 boxes are under 4\.5:1\. All of them:/.test(r.stdout) && (r.stdout.match(/^ {2}\d+\.\d\d:1 {2}"Grey line/gm) || []).length >= 7 && /CONTRAST FAIL 7 of 7/.test(r.stdout), r.stdout);
    exp('contrast: a page with a canvas PASSes but says the canvas is NOT MEASURED', cc(['canvas.html']), 0, /NOT MEASURED \(check by eye\): 1 canvas[\s\S]*CONTRAST PASS/);
    exp('contrast: the demo page still fails its camouflaged line and reads its quiet one', cc(['examples/text-demo.html']), 1, /\n {2}1(?:3\.[5-9]|4\.\d|5\.[0-4])\d:1 {2}"Readable text[\s\S]*CONTRAST FAIL 1 of 2 text boxes under 4\.5:1/);
    exp('contrast: the preview page with text=1 measures its line (the documented command)', cc(['examples/preview.html', '--query', '?id=headland&w=390&h=520&text=1', '--width', '390', '--height', '520']), 0, /1 text boxes measured[\s\S]*CONTRAST PASS 1 viewport/);
    exp('contrast: the documented day command works as one copyable line', cc(['examples/preview.html', '--query', '?id=moon-lake&w=960&h=540&text=1&paint=day', '--width', '960', '--height', '540', '--scheme', 'light']), 0, /CONTRAST PASS 1 viewport/);

    /* ---- 4. exit status on every way out ---- */
    current = 'exit status';
    const hook = path.join(tmp, 'force-status.js');
    fs.writeFileSync(hook, "const http = require('http'); const orig = http.createServer;\nhttp.createServer = function (...a) { const l = a[a.length - 1]; a[a.length - 1] = (req, res) => { if ((req.url || '').split('?')[0] === process.env.FORCE_PATH) { res.writeHead(Number(process.env.FORCE_STATUS), { 'content-type': 'text/html' }); res.end('<p>forced</p>'); return; } return l(req, res); }; return orig.apply(this, a); };\n");
    const nopw = path.join(tmp, 'no-playwright.js');
    fs.writeFileSync(nopw, "const M = require('module'); const load = M._load; M._load = function (request, ...rest) { if (request === 'playwright') throw new Error(\"Cannot find module 'playwright'\"); return load.call(this, request, ...rest); };\n");
    for (const st of ['500', '404', '403']) {
      r = run(C, ['examples/preview.html', '--query', '?id=headland&w=390&h=520&text=1'], { FORCE_STATUS: st, FORCE_PATH: '/examples/preview.html' }, 90000, ['-r', hook]);
      ok('contrast: the server answers a real HTTP ' + st + ' for an existing page: prints the failure and exits non-zero (the old tool exited 0)', r.status === 1 && new RegExp('CONTRAST FAIL the page did not load \\(HTTP ' + st + '\\)').test(r.stdout) && !r.error, 'exit ' + r.status + ' ' + r.stdout.trim() + (r.error || ''));
    }
    r = run(path.join(copy, 'tools/run-contract-test.js'), [], { FORCE_STATUS: '500', FORCE_PATH: '/tools/contract-test.html' }, 90000, ['-r', hook]);
    ok('contract runner: the server answers a real HTTP 500 for the test page: FAIL and exit 1', r.status === 1 && /^FAIL the contract test page did not load \(HTTP 500\)/.test(r.stdout) && !r.error, 'exit ' + r.status + ' ' + r.stdout.trim());
    for (const t of ['run-contract-test', 'measure-contrast']) {
      r = run(path.join(copy, 'tools', t + '.js'), t === 'measure-contrast' ? ['good.html'] : [], {}, 30000, ['-r', nopw]);
      ok(t + ': Playwright not installed: says so and exits 2', r.status === 2 && /Playwright is not available to Node\. Nothing was installed or downloaded/.test(r.stderr) && !r.error, 'exit ' + r.status + ' ' + r.stderr.trim());
    }
    exp('contrast: no page given exits 2', cc([]), 2, /no page given/);
    exp('contrast: a bad --width exits 2', cc(['good.html', '--width', '50']), 2, /--width and --height must be whole numbers/);
    exp('contrast: a bad --height exits 2', cc(['good.html', '--height', 'tall']), 2, /--width and --height must be whole numbers/);
    exp('contrast: a plain rgb -webkit-text-fill-color override is measured (the fill is used, not the colour), here a pass', cc(['fill-ok.html']), 0, /1 text boxes measured[\s\S]*CONTRAST PASS 1 viewport/);
    exp('contrast: a plain rgb -webkit-text-fill-color override is measured, here a fail, and it is not refused as unsupported', cc(['fill-low.html']), 1, /CONTRAST FAIL 1 of 1 text boxes under 4\.5:1/);

    /* ---- 3. every helper ends when something fails ---- */
    current = 'cleanup';
    const blocker = http.createServer(() => {}); await new Promise((rr) => blocker.listen(0, '127.0.0.1', rr));
    const taken = blocker.address().port;
    r = run(path.join(copy, 'tools/run-contract-test.js'), ['--port', String(taken)], {}, 60000);
    ok('contract runner: a port already taken ends with FAIL and exit 1 (does not hang)', r.status === 1 && /FAIL/.test(r.stdout) && !r.error, 'exit ' + r.status + ' ' + r.stdout + (r.error || ''));
    r = run(path.join(copy, 'tools/run-contract-test.js'), [], { PLAYWRIGHT_BROWSERS_PATH: path.join(tmp, 'no-browsers') }, 60000);
    ok('contract runner: a browser that cannot start ends with FAIL and exit 1 (server and browser closed, process ends)', r.status === 1 && /^FAIL/.test(r.stdout) && !r.error, 'exit ' + r.status + ' ' + r.stdout.slice(0, 120) + (r.error || ''));
    for (const [args, re] of [[['--port', 'abc'], /usage/], [['--port', '70000'], /usage/], [['--browser', 'opera'], /usage/], [['--nope'], /unknown option/]]) {
      r = run(path.join(copy, 'tools/run-contract-test.js'), args, {}, 30000); ok('contract runner: bad usage ' + args.join(' ') + ' exits 2 with a usage line', r.status === 2 && re.test(r.stderr), 'exit ' + r.status + ' ' + r.stderr);
    }
    r = cc(['good.html'], { PLAYWRIGHT_BROWSERS_PATH: path.join(tmp, 'no-browsers') });
    ok('contrast tool: a browser that cannot start ends with CONTRAST FAIL and exit 1 (does not hang)', r.status === 1 && /CONTRAST FAIL the measurement could not be completed/.test(r.stdout) && !r.error, 'exit ' + r.status + ' ' + r.stdout.slice(0, 160) + (r.error || ''));
    /* ---- 5. working on a scene that lives in the project, not in the skill folder ---- */
    current = 'project scene';
    const proj = path.join(tmp, 'project');
    const SAID = ['--time', 'dusk', '--light', 'low sun', '--subject', 'one boat', '--colours', 'blue and white'];
    r = run(path.join(copy, 'tools/start.js'), [path.join(proj, 'art'), 'my-pic'], {}, 30000);
    ok('start: without the four assumptions it writes nothing and names them', r.status === 2 && /--time, --light, --subject, --colours/.test(r.stderr) && !fs.existsSync(path.join(proj, 'art')), r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/start.js'), [path.join(proj, 'art'), 'my-pic'].concat(SAID), {}, 30000);
    ok('start: prints the two assumption lines and writes them into the scene', r.status === 0 && /final reply[\s\S]*Assuming: time of day: dusk; light: low sun\.[\s\S]*shape: tall on a phone, wide on a laptop; headline: none\./.test(r.stdout) && /^\/\/ Assuming: time of day: dusk/.test(fs.readFileSync(path.join(proj, 'art', 'my-pic.js'), 'utf8')), r.stdout + r.stderr);
    ok('start: makes engine copy, scene and preview in the project folder', r.status === 0 && ['engine/scene.js', 'engine/plate.css', 'engine/grain.png', 'my-pic.js', 'preview.html'].every((f) => fs.existsSync(path.join(proj, 'art', f))), r.stdout + r.stderr);
    fs.writeFileSync(path.join(proj, 'art', 'my-pic.js'), fs.readFileSync(path.join(proj, 'art', 'my-pic.js'), 'utf8') + '\n// my edit\n');
    r = run(path.join(copy, 'tools/start.js'), [path.join(proj, 'art'), 'my-pic'], {}, 30000);
    ok('start: a second run keeps the scene file the person edited', r.status === 0 && /kept .*my-pic\.js/.test(r.stdout) && /my edit/.test(fs.readFileSync(path.join(proj, 'art', 'my-pic.js'), 'utf8')), r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/start.js'), [path.join(copy, 'inside'), 'x-pic'], {}, 30000);
    ok('start: refuses a folder inside the skill folder', r.status === 2 && /inside the skill folder/.test(r.stderr) && !fs.existsSync(path.join(copy, 'inside')), r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/start.js'), [path.join(proj, 'art'), 'Bad_Id'], {}, 30000);
    ok('start: refuses a bad scene id', r.status === 2, r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/start.js'), [path.join(proj, 'reserved'), 'constructor'].concat(SAID), {}, 30000);
    ok('start: refuses the reserved constructor scene id', r.status === 2 && /reserved scene id/.test(r.stderr), r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/start.js'), [path.join(proj, 'missing-value'), 'missing', '--time'].concat(SAID.slice(2)), {}, 30000);
    ok('start: a missing option value is refused by that option', r.status === 2 && /--time needs a value/.test(r.stderr), r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/start.js'), [path.join(proj, 'answers'), 'answers', '--time', 'dusk; */\nnext', '--light', 'low sun', '--subject', 'one boat', '--colours', 'blue'], {}, 30000);
    const answerScene = path.join(proj, 'answers', 'answers.js');
    ok('start: assumptions are line comments and preserve comment-like answer text', r.status === 0 && /^\/\/ Assuming:/.test(fs.readFileSync(answerScene, 'utf8')) && /dusk; \*\//.test(fs.readFileSync(answerScene, 'utf8')), r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/lint-scene.js'), [path.join(proj, 'art', 'my-pic.js')], {}, 30000);
    ok('lint: a scene file outside the skill folder is linted by its path', r.status === 0 && /LINT PASS 1 file/.test(r.stdout), r.stdout + r.stderr);
    ok('lint: on a pass it prints the lines the reply starts with, read from the scene', /Start your reply to the person with:\nAssuming: time of day: dusk; light: low sun\.\nAssuming: main subject: one boat; colours: blue and white; shape: [^\n]*\.\nTell me if any of these is wrong\./.test(r.stdout), r.stdout);
    const pic = (name, body) => { const f = path.join(proj, 'art', name + '.js'); fs.writeFileSync(f, '/* Assuming: time of day: dusk; light: low.\n   Assuming: main subject: boat; colours: blue. */\n' + body); return run(path.join(copy, 'tools/lint-scene.js'), [f], {}, 30000); };
    const reg = (id, inner, more) => `Scenes.register('${id}', { build(w, h) { const K = Scenes.kit; return { layers: [{ cls: 'sky', inner: ${inner} }]${more || ''} }; } });\n`;
    r = run(path.join(copy, 'tools/lint-scene.js'), [(fs.writeFileSync(path.join(proj, 'art', 'silent.js'), reg('silent', "K.rect(0, 0, w, h, '#123456')")), path.join(proj, 'art', 'silent.js'))], {}, 30000);
    ok('lint: a project scene with no assumption lines fails', r.status === 1 && !/Start your reply/.test(r.stdout) && /no assumption for time of day, light, main subject, colours/.test(r.stdout), r.stdout);
    r = pic('dup', reg('dup', `K.rect(0, 0, w, h, '#123456', 'fill="none"')`));
    ok('lint: an attribute written twice is found without a browser', r.status === 1 && /dup at 390x520 night: an attribute is written twice/.test(r.stdout), r.stdout);
    r = pic('lap', reg('lap', "K.rect(0, 0, w, h, '#123456')", ', boxes: { subject: [10, 10, 50, 50], avoid: [[20, 20, 50, 50]] }'));
    ok('lint: a subject on an avoid box is found without a browser', r.status === 1 && /overlaps an avoid box/.test(r.stdout), r.stdout);
    r = pic('mast', `Scenes.register('mast', { palette: { day: { sky: '#5f98d6', ground: '#2d4f7c', accent: '#d6352f', light: '#ffffff' } }, build(w, h) { const K = Scenes.kit; return { layers: [{ cls: 'sky', inner: K.sunDiscs(200, 200, 60, 1) + K.rect(200, 100, 4, 150, '#ffffff') }] }; } });\n`);
    ok('lint: a pale mast against the sun by day is found', r.status === 1 && /upright at x 202 stands against/.test(r.stdout), r.stdout);
    r = pic('moonlit', reg('moonlit', "K.moon(100, 80, 30) + K.cloud(10, 200, 160, 1) + K.cloud(200, 200, 160, 2)"));
    const two = require(path.join(copy, 'tools/check-scene.js')).checkScenes([path.join(proj, 'art', 'moonlit.js')]);
    ok('kit: moon and cloud draw, rebuild the same, and lint passes', r.status === 0 && two.length === 0, r.stdout + two.join(' '));
    const sunny = (name, hour, orb) => { const f = path.join(proj, 'art', name + '.js'); fs.writeFileSync(f, '/* Assuming: time of day: ' + hour + '; light: overhead.\n   Assuming: main subject: hill; colours: blue. */\n' + reg(name, orb)); return run(path.join(copy, 'tools/lint-scene.js'), [f], {}, 30000); };
    r = sunny('noon', 'midday', 'K.sunDiscs(100, 100, 30, 1)');
    ok('lint: a sun with rings in the night theme of a midday picture is found', r.status === 1 && /noon at 390x520 night: a sun with rings/.test(r.stdout) && !/ day: a sun/.test(r.stdout), r.stdout);
    r = sunny('eve', 'dusk', 'K.sunDiscs(100, 100, 30, 1)');
    ok('lint: a dusk picture keeps its sun', r.status === 0, r.stdout);
    r = sunny('swap', 'midday', 'K.isDay() ? K.sunDiscs(100, 100, 30, 1) : K.moon(100, 100, 20)');
    ok('lint: sun by day and moon at night passes', r.status === 0, r.stdout);
    r = run(path.join(copy, 'tools/start.js'), [path.join(proj, 'noon'), 'noon-pic', '--time', 'midday', '--light', 'high sun', '--subject', 'a meadow', '--colours', 'green'], {}, 30000);
    const r2 = run(path.join(copy, 'tools/lint-scene.js'), [path.join(proj, 'noon', 'noon-pic.js')], {}, 30000);
    ok('start: a midday first picture has a moon at night and passes lint', r.status === 0 && r2.status === 0 && /K\.moon\(/.test(fs.readFileSync(path.join(proj, 'noon', 'noon-pic.js'), 'utf8')), r.stdout + r2.stdout);
    fs.writeFileSync(path.join(proj, 'glow.js'), "const x = rect(0, 0, 9, 9, c.glow[0]);\nK.dayNative('#123456');\n");
    r = run(path.join(copy, 'tools/lint-scene.js'), [path.join(proj, 'glow.js')], {}, 30000);
    ok('lint: a glow drawn with rect() and dayNative without isDay() are both named', r.status === 1 && /glow drawn with rect/.test(r.stdout) && /dayNative without an isDay/.test(r.stdout), r.stdout);
    r = run(path.join(copy, 'tools/run-contract-test.js'), [], {}, 90000); const before = Number((/(\d+) scenes/.exec(r.stdout) || [])[1]);
    r = run(path.join(copy, 'tools/run-contract-test.js'), ['--scene', path.join(proj, 'art', 'my-pic.js')], {}, 90000);
    ok('rebuild test: --scene adds a scene from the project and the scene count goes up by one', r.status === 0 && Number((/(\d+) scenes/.exec(r.stdout) || [])[1]) === before + 1, r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/run-contract-test.js'), ['--scene', path.join(proj, 'nope.js')], {}, 30000);
    ok('rebuild test: --scene with a missing file exits 2 with a usage line', r.status === 2 && /usage/.test(r.stderr), r.stdout + r.stderr);
    fs.writeFileSync(path.join(proj, 'overlap.js'), "Scenes.register('overlap', { build(w, h) { return { layers: [{ cls: 'sky', inner: Scenes.kit.skyBands(w, h * .5, [1, 1, 1, 1, 1, 1, 1]) }], boxes: { subject: [100, 100, 50, 50], avoid: [[120, 120, 60, 60]] } }; } });\n");
    r = run(path.join(copy, 'tools/run-contract-test.js'), ['--scene', path.join(proj, 'overlap.js')], {}, 90000);
    ok('rebuild test: a subject that overlaps an avoid box fails and names both', r.status === 1 && /^FAIL overlap at 390x532: the subject \[100,100,50,50\] overlaps an avoid box \[120,120,60,60\]/.test(r.stdout), r.stdout);
    r = run(path.join(copy, 'tools/run-contract-test.js'), ['--test', 'palette'], {}, 90000);
    ok('palette test passes in the copy', r.status === 0 && /^PASS \d+ palette checks/.test(r.stdout), r.stdout);
    r = run(path.join(copy, 'tools/look.js'), [path.join(proj, 'art', 'my-pic.js')], { CODE_DRAWN_NO_BROWSER: '1' }, 60000);
    ok('look: with no browser it says it has not seen the picture, gives the command, and exits 3', r.status === 3 && /I have not seen this picture/.test(r.stdout) && /python3 -m http\.server 8000 --bind 127\.0\.0\.1/.test(r.stdout) && /preview\.html/.test(r.stdout) && /Do not call this picture finished/.test(r.stdout), r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/look.js'), [path.join(proj, 'art', 'my-pic.js')], {}, 90000);
    ok('look: with a browser it saves one sheet and exits 0', r.status === 0 && /I looked with/.test(r.stdout) && fs.existsSync(path.join(proj, 'art', 'looks', 'my-pic.png')) && fs.statSync(path.join(proj, 'art', 'looks', 'my-pic.png')).size > 20000, r.stdout + r.stderr);
    fs.writeFileSync(path.join(proj, 'art', 'broken.js'), "Scenes.register('broken', { build() { throw new Error('no sun today'); } });\n");
    r = run(path.join(copy, 'tools/look.js'), [path.join(proj, 'art', 'broken.js')], {}, 90000);
    ok('look: a scene that throws is reported as not drawn, exit 1', r.status === 1 && /did not draw.*no sun today/.test(r.stdout), r.stdout + r.stderr);
    fs.writeFileSync(path.join(proj, 'art', 'twice.js'), `Scenes.register('twice', { build(w, h) { return { layers: [{ cls: 'sky', inner: Scenes.kit.rect(0, 0, w, h, '#123456', 'fill="none"') }] }; } });\n`);
    r = run(path.join(copy, 'tools/look.js'), [path.join(proj, 'art', 'twice.js')], {}, 90000);
    ok('look: a layer that is not valid SVG is reported as not drawn, exit 1', r.status === 1 && /did not draw.*not valid SVG/.test(r.stdout), r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/run-contract-test.js'), ['--scene', path.join(proj, 'art', 'twice.js')], {}, 90000);
    ok('rebuild test: a layer that is not valid SVG fails and names the scene', r.status === 1 && /^FAIL twice at .*not valid SVG/.test(r.stdout), r.stdout + r.stderr);
    r = run(path.join(copy, 'tools/measure-contrast.js'), ['art/preview.html', '--query', '?w=390&h=520&text=1', '--width', '390', '--height', '520', '--root', proj], {}, 90000);
    ok('contrast: --root measures the text box of a scene page that lives in the project', /^1 text boxes measured/.test(r.stdout) && /\n {2}\d+\.\d\d:1 {2}"A line of text over/.test(r.stdout) && /CONTRAST (PASS 1 viewport|FAIL 1 of 1 text boxes)/.test(r.stdout), r.stdout + r.stderr);
    fs.writeFileSync(path.join(proj, 'art', 'known.html'), '<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff;font:20px system-ui"><p style="margin:20px;color:#767676">Known grey on white.</p>');
    r = run(path.join(copy, 'tools/measure-contrast.js'), ['art/known.html', '--root', proj], {}, 90000);
    ok('contrast: --root gives the expected number, 4.54:1, for #767676 on white in the project', r.status === 0 && /^1 text boxes measured/.test(r.stdout) && /\n {2}4\.54:1 {2}"Known grey on white\."/.test(r.stdout) && /CONTRAST PASS 1 viewport/.test(r.stdout), r.stdout + r.stderr);

    await new Promise((rr) => { blocker.close(rr); if (blocker.closeAllConnections) blocker.closeAllConnections(); });
  } catch (e) {
    ok('the self-test itself ran to the end', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' / ') : e);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const failed = results.filter((x) => !x).length;
  if (notRun.length) console.log('NOT RUN ' + notRun.length + ' cases that start a browser helper (listed above).');
  console.log('browser helpers started: ' + started);
  console.log(failed ? 'TOOLS FAIL ' + failed + ' of ' + results.length + ' cases' : 'TOOLS PASS ' + results.length + ' cases');
  process.exitCode = failed ? 1 : 0;
})();
