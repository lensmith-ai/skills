#!/usr/bin/env node
/* Self-test of the three browser helpers in this folder (run-contract-test.js, measure-contrast.js, measure-weight.js).
   usage: node tools/test-tools.js     Needs node and Playwright (npm i playwright && npx playwright install chromium) for the page cases.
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
const ok = (name, cond, detail) => { results.push(!!cond); console.log((cond ? 'PASS ' : 'FAIL ') + name + (!cond && detail ? '  [' + String(detail).slice(0, 300).replace(/\n/g, ' / ') + ']' : '')); };

function get(port, rawPath, method) {
  return new Promise((resolve) => {
    const req = http.request({ host: '127.0.0.1', port, path: rawPath, method: method || 'GET' }, (res) => { let body = ''; res.on('data', (d) => { body += d; }); res.on('end', () => resolve({ status: res.statusCode, body })); });
    req.on('error', (e) => resolve({ error: e.code || e.message })); req.end();
  });
}
const run = (script, args, env, timeout, pre) => cp.spawnSync('node', (pre || []).concat([script], args), { encoding: 'utf8', timeout: timeout || 90000, env: Object.assign({}, process.env, env || {}), cwd: os.tmpdir() });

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
    for (const tool of ['run-contract-test', 'measure-contrast', 'measure-weight']) {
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
    exp('contrast: the demo page still fails its camouflaged line and reads its quiet one', cc(['examples/text-demo.html']), 1, /\n {2}14\.36:1 {2}"Readable text[\s\S]*CONTRAST FAIL 1 of 2 text boxes under 4\.5:1/);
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
    r = run(path.join(copy, 'tools/measure-weight.js'), [path.join(tmp, 'w2.json')], { FORCE_STATUS: '404', FORCE_PATH: '/tools/contract-test.html' }, 90000, ['-r', hook]);
    ok('weight tool: the server answers a real HTTP 404 for the test page: FAIL and exit 1', r.status === 1 && /^FAIL the test page did not load \(HTTP 404\)/.test(r.stdout) && !r.error, 'exit ' + r.status + ' ' + r.stdout.trim());
    for (const t of ['run-contract-test', 'measure-contrast', 'measure-weight']) {
      r = run(path.join(copy, 'tools', t + '.js'), t === 'measure-contrast' ? ['good.html'] : [], {}, 30000, ['-r', nopw]);
      ok(t + ': Playwright not installed: says so and exits 2', r.status === 2 && /Playwright is not installed/.test(r.stderr) && !r.error, 'exit ' + r.status + ' ' + r.stderr.trim());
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
    r = run(path.join(copy, 'tools/measure-weight.js'), [path.join(tmp, 'w.json')], { PLAYWRIGHT_BROWSERS_PATH: path.join(tmp, 'no-browsers') }, 60000);
    ok('weight tool: a browser that cannot start ends with FAIL and exit 1 (does not hang)', r.status === 1 && /^FAIL/.test(r.stdout) && !r.error, 'exit ' + r.status + ' ' + r.stdout.slice(0, 120) + (r.error || ''));
    await new Promise((rr) => { blocker.close(rr); if (blocker.closeAllConnections) blocker.closeAllConnections(); });
  } catch (e) {
    ok('the self-test itself ran to the end', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' / ') : e);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const failed = results.filter((x) => !x).length;
  console.log(failed ? 'TOOLS FAIL ' + failed + ' of ' + results.length + ' cases' : 'TOOLS PASS ' + results.length + ' cases');
  process.exitCode = failed ? 1 : 0;
})();
