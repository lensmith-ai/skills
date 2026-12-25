#!/usr/bin/env node
/* Tests of the tools' file handling, browser settings, lint and written rules. NO BROWSER is started: the tools get a stand-in for Playwright,
   and a preloaded hook refuses every child process inside them.
   usage: node tools/test-safety.js [skill folder to test, default: this one]
   It works in the system's temporary folder on a copy of the skill and removes it at the end. Prints one line per case, then SAFETY PASS with the
   count or SAFETY FAIL with the number that failed. Needs node and a POSIX system (symbolic and hard links). */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), cp = require('child_process');

const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'safety-test-')));
const skill = path.join(tmp, 'skill'); fs.cpSync(fs.realpathSync(process.argv[2] || path.join(__dirname, '..')), skill, { recursive: true });
const results = [];
const ok = (name, fn) => {
  let pass = false, detail = '';
  try { const r = fn(); pass = r === true || (r && r[0] === true); detail = r && r[1]; } catch (e) { detail = e.message; }
  results.push(pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (!pass && detail ? '  [' + String(detail).replace(/\n/g, ' / ').slice(0, 220) + ']' : ''));
};

/* ---- the stand-in ---- */
const stand = path.join(tmp, 'stand', 'node_modules', 'playwright'); fs.mkdirSync(stand, { recursive: true });
fs.writeFileSync(path.join(stand, 'index.js'), `
const fs = require('fs'), path = require('path'), http = require('http');
const log = (o) => fs.appendFileSync(process.env.STAND_LOG, JSON.stringify(o) + '\\n');
const how = () => process.env.STAND || 'ok';
const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.from('NEW SHEET')]);
const get = (u) => new Promise((done) => http.get(u, (res) => { res.resume(); res.on('end', () => done(res.statusCode)); }).on('error', () => done(0)));
const page = {
  on() {},
  async goto(u) {
    if (how() === 'badurl') { log({ bad: await get(new URL('/%zz', u).href) }); log({ after: await get(u) }); }
    const status = how() === 'httpfail' ? 500 : 200; return { ok: () => status === 200, status: () => status };
  },
  async waitForFunction() { if (how() === 'timeout') throw new Error('Timeout 30000ms exceeded.'); },
  async waitForTimeout() {},
  async evaluate(fn) { return String(fn).includes('__errors') && how() === 'pageerror' ? ['boom in the scene'] : []; },
  locator(sel) {
    return { all: async () => [], screenshot: async (o) => {
      if (how() === 'race') fs.writeFileSync(process.env.RACE_FILE, 'SOMEONE ELSE');
      if (how() !== 'noshot' && o && o.path) { fs.mkdirSync(path.dirname(o.path), { recursive: true }); fs.writeFileSync(o.path, PNG); }
      return PNG;
    } };
  },
};
const type = { async launch(o) { log({ launch: o || {} }); if (how() === 'launchfail') throw new Error('stand-in: cannot start'); return { newPage: async () => page, newContext: async () => ({ newPage: async () => page }), close: async () => log({ closed: true }) }; } };
module.exports = { chromium: type, webkit: type, firefox: type };
`);
const hook = path.join(tmp, 'hook.js');
fs.writeFileSync(hook, `const M = require('module'), cp = require('child_process'), load = M._load;
M._load = function (request, ...rest) { if (/(^|[\\\\/])playwright(-core)?([\\\\/]|$)/.test(request)) return load.call(this, ${JSON.stringify(path.join(stand, 'index.js'))}, ...rest); return load.call(this, request, ...rest); };
['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork'].forEach((k) => { cp[k] = () => { throw new Error('no child process in this test'); }; });
`);
let logs = 0;
function tool(name, args, cwd, how, more) {
  const logFile = path.join(tmp, 'log-' + (logs += 1));
  const env = Object.assign({}, process.env, { NODE_PATH: path.join(tmp, 'stand', 'node_modules'), STAND: how || 'ok', STAND_LOG: logFile, PLAYWRIGHT_BROWSERS_PATH: path.join(tmp, 'none') }, more || {});
  delete env.CODE_DRAWN_NO_BROWSER;
  const r = cp.spawnSync(process.execPath, ['-r', hook, path.join(skill, 'tools', name + '.js')].concat(args), { cwd, env, encoding: 'utf8', timeout: 60000 });
  r.all = 'exit ' + r.status + ' ' + r.stdout + r.stderr;
  r.log = fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8').trim().split('\n').map(JSON.parse) : [];
  return r;
}

/* ---- fixtures ---- */
let n = 0;
const SCENE = "Scenes.register('pic', { build(w, h) { return { layers: [{ cls: 'sky', inner: Scenes.kit.rect(0, 0, w, h, '#123456') }] }; } });\n";
function project(name) {
  const dir = path.join(tmp, name || 'p' + (n += 1)); fs.mkdirSync(path.join(dir, 'art'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'art', 'pic.js'), SCENE);
  const out = path.join(tmp, 'outside' + (n += 1)); fs.mkdirSync(out);
  return { dir, art: path.join(dir, 'art'), out, sheet: path.join(dir, 'art', 'looks', 'pic.png') };
}
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'latin1') : null);
const list = (d) => (fs.existsSync(d) ? fs.readdirSync(d).sort().join(',') : '');
const old = (p, text) => { fs.mkdirSync(path.dirname(p.sheet), { recursive: true }); fs.writeFileSync(p.sheet, text || 'OLD SHEET'); };
const look = (p, how, args, more) => tool('look', ['art/pic.js'].concat(args || []), p.dir, how, more);
const closed = (r) => r.log.some((l) => l.closed);
const SAID = ['--time', 'dusk', '--light', 'low sun', '--subject', 'one boat', '--colours', 'blue and white'];
const start = (cwd, dir, id, said) => tool('start', [dir, id].concat(said || SAID), cwd);
const refused = (r) => r.status === 2 && !/\n {4}at /.test(r.stderr);

try {
  /* ---- the sandbox ---- */
  for (const [name, args] of [['look', ['art/pic.js']], ['run-contract-test', []], ['measure-contrast', ['examples/preview.html']]]) {
    ok('sandbox: ' + name + ' asks Playwright for the browser with its sandbox on', () => {
      const p = project(), r = tool(name, args, name === 'look' ? p.dir : skill, 'launchfail');
      const l = r.log.filter((x) => x.launch);
      return [l.length > 0 && l.every((x) => x.launch.chromiumSandbox === true), JSON.stringify(r.log) + r.all];
    });
  }

  ok('sandbox: no tool starts a browser of its own or can turn the sandbox off', () => {
    const hits = fs.readdirSync(path.join(skill, 'tools')).filter((f) => f.endsWith('.js') && !/^test-/.test(f)).filter((f) => /child_process|--no-sandbox|chromiumSandbox: false|findChrome/.test(fs.readFileSync(path.join(skill, 'tools', f), 'utf8')));
    return [!hits.length, hits.join(' ')];
  });

  /* ---- the sheet ---- */
  ok('sheet: a good look publishes a PNG, leaves no temporary file and closes the browser', () => { const p = project(), r = look(p); return [r.status === 0 && /NEW SHEET/.test(read(p.sheet)) && list(path.dirname(p.sheet)) === 'pic.png' && closed(r), r.all]; });
  ok('sheet: a second look keeps the first sheet and writes pic-2.png', () => { const p = project(); old(p); const r = look(p); return [r.status === 0 && read(p.sheet) === 'OLD SHEET' && /NEW SHEET/.test(read(path.join(p.art, 'looks', 'pic-2.png'))) && r.stdout.includes('pic-2.png'), r.all]; });
  for (const [how, what] of [['timeout', 'a page that never gets ready'], ['pageerror', 'a page with an error'], ['httpfail', 'a page that answers HTTP 500']]) {
    ok('sheet: ' + what + ' exits 1, keeps the old sheet, writes none and closes the browser', () => {
      const p = project(); old(p); const r = look(p, how);
      return [r.status === 1 && read(p.sheet) === 'OLD SHEET' && list(path.dirname(p.sheet)) === 'pic.png' && closed(r) && !/I looked/.test(r.stdout), r.all];
    });
  }
  ok('sheet: when the browser writes no picture, nothing is published and it does not say it looked', () => { const p = project(), r = look(p, 'noshot'); return [r.status === 1 && !/I looked/.test(r.stdout) && list(path.dirname(p.sheet)) === '' && closed(r), r.all]; });
  ok('sheet: a file that takes the name while looking is not replaced', () => { const p = project(), f = path.join(p.art, 'new.png'), r = look(p, 'race', ['--out', 'art/new.png'], { RACE_FILE: f }); return [r.status === 1 && read(f) === 'SOMEONE ELSE', r.all]; });
  ok('sheet: --out on an existing file is refused; with --replace it is replaced', () => {
    const p = project(); old(p); const a = look(p, 'ok', ['--out', p.sheet]), kept = read(p.sheet) === 'OLD SHEET', b = look(p, 'ok', ['--out', p.sheet, '--replace']);
    return [a.status === 2 && kept && b.status === 0 && /NEW SHEET/.test(read(p.sheet)), a.all + b.all];
  });
  ok('sheet: --replace never writes over a file that is not a .png', () => { const p = project(), r = look(p, 'ok', ['--out', 'art/pic.js', '--replace']); return [r.status === 2 && read(path.join(p.art, 'pic.js')) === SCENE, r.all]; });
  ok('boundary: a linked looks folder is refused and nothing is written outside', () => { const p = project(); fs.symlinkSync(p.out, path.join(p.art, 'looks')); const r = look(p); return [r.status === 2 && list(p.out) === '', r.all + ' outside: ' + list(p.out)]; });
  ok('boundary: a dangling link where the sheet goes is not written through', () => {
    const p = project(); fs.mkdirSync(path.join(p.art, 'looks')); fs.symlinkSync(path.join(p.out, 'gone.png'), p.sheet); const r = look(p);
    return [r.status === 2 && list(p.out) === '', r.all + ' outside: ' + list(p.out)];
  });
  ok('boundary: --out through a linked folder, or outside the project, is refused', () => {
    const p = project(); fs.symlinkSync(p.out, path.join(p.dir, 'link'));
    const a = look(p, 'ok', ['--out', 'link/s.png']), b = look(p, 'ok', ['--out', path.join(p.out, 't.png')]);
    return [a.status === 2 && b.status === 2 && list(p.out) === '', a.all + b.all];
  });
  ok('boundary: a scene file that is a link to outside the project is refused', () => { const p = project(); fs.writeFileSync(path.join(p.out, 'far.js'), SCENE); fs.symlinkSync(path.join(p.out, 'far.js'), path.join(p.art, 'far.js')); const r = tool('look', ['art/far.js'], p.dir); return [r.status === 2 && /outside the project/.test(r.stderr), r.all]; });
  ok('options: look refuses an empty or missing --out, --id and --with', () => {
    const p = project(), rs = [['--out', ''], ['--id', ''], ['--with'], ['--out']].map((a) => look(p, 'ok', a));
    return [rs.every((r) => r.status === 2 && /needs a value/.test(r.stderr)), rs.map((r) => r.status).join(' ')];
  });
  ok('ids: look refuses --id constructor', () => { const r = look(project(), 'ok', ['--id', 'constructor']); return [r.status === 2 && /reserved/.test(r.stderr), r.all]; });
  ok('server: a malformed address is answered 400 and the server stays up', () => { const r = look(project(), 'badurl'); return [r.status === 0 && r.log.some((l) => l.bad === 400) && r.log.some((l) => l.after === 200), JSON.stringify(r.log) + r.all]; });
  ok('message: with no browser the printed command is quoted and exits 3', () => {
    const p = project("it's a $(project)"), r = look(p, 'launchfail'), want = "cd '" + p.art.replace(/'/g, "'\\''") + "' && python3 -m http.server";
    return [r.status === 3 && r.stdout.includes(want) && /I have not seen this picture/.test(r.stdout), r.all];
  });

  /* ---- start.js ---- */
  ok('start: a linked engine folder is refused and nothing is written outside', () => { const p = project(); fs.mkdirSync(path.join(p.dir, 'fresh')); fs.symlinkSync(p.out, path.join(p.dir, 'fresh', 'engine')); const r = start(p.dir, 'fresh', 'boat'); return [refused(r) && list(p.out) === '' && list(path.join(p.dir, 'fresh')) === 'engine', r.all + ' outside: ' + list(p.out)]; });
  ok('start: a picture folder that is a dangling link is refused with a reason', () => { const p = project(); fs.symlinkSync(path.join(p.out, 'gone'), path.join(p.dir, 'd')); const r = start(p.dir, 'd', 'boat'); return [refused(r) && /leads nowhere/.test(r.stderr) && list(p.out) === '', r.all]; });
  ok('start: a scene or preview that is a dangling link is refused before anything is written', () => {
    const p = project(); fs.mkdirSync(path.join(p.dir, 'd')); fs.symlinkSync(path.join(p.out, 'gone.html'), path.join(p.dir, 'd', 'preview.html')); const r = start(p.dir, 'd', 'boat');
    return [refused(r) && list(p.out) === '' && list(path.join(p.dir, 'd')) === 'preview.html', r.all + ' wrote: ' + list(path.join(p.dir, 'd'))];
  });
  ok('start: a folder outside the project, directly or through a link, is refused', () => {
    const p = project(); fs.symlinkSync(p.out, path.join(p.dir, 'link')); const a = start(p.dir, p.out, 'boat'), b = start(p.dir, 'link/art', 'boat');
    return [refused(a) && refused(b) && list(p.out) === '', a.all + b.all];
  });
  ok('start: a folder whose name starts with two dots is inside the project, and inside the skill', () => {
    fs.mkdirSync(path.join(skill, '..art'));
    const p = project(), a = start(p.dir, '..art', 'boat'), b = start(skill, '..art', 'boat');
    return [a.status === 0 && fs.existsSync(path.join(p.dir, '..art', 'boat.js')) && refused(b) && /inside the skill/.test(b.stderr), a.all + b.all];
  });
  ok('start: an old folder whose preview shows another scene is refused', () => {
    const p = project(); start(p.dir, 'one', 'first'); fs.writeFileSync(path.join(p.dir, 'one', 'second.js'), SCENE); const r = start(p.dir, 'one', 'second');
    return [refused(r) && /another scene/.test(r.stderr), r.all];
  });
  ok('start: an empty answer is refused by its option', () => { const p = project(), r = start(p.dir, 'd', 'boat', ['--time', ''].concat(SAID.slice(2))); return [refused(r) && /--time/.test(r.stderr) && !fs.existsSync(path.join(p.dir, 'd')), r.all]; });
  ok('start: constructor is refused', () => { const p = project(), r = start(p.dir, 'd', 'constructor'); return [refused(r) && /reserved/.test(r.stderr), r.all]; });
  ok('start: the printed next command is quoted', () => { const p = project(), r = start(p.dir, "it's art", 'boat'); return [r.status === 0 && r.stdout.includes("'it'\\''s art/boat.js'"), r.all]; });
  ok('start: an answer with a line separator stays inside its comment (nothing runs)', () => {
    const p = project(), r = start(p.dir, 'd', 'boat', ['--time', 'dusk\u2028globalThis.hit = 1;\u2029globalThis.hit = 2;'].concat(SAID.slice(2)));
    const ctx = { document: { documentElement: { getAttribute: () => null } } }; ctx.window = ctx; vm.createContext(ctx);
    for (const f of [path.join(skill, 'engine/scene.js'), path.join(p.dir, 'd', 'boat.js')]) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
    return [r.status === 0 && ctx.hit === undefined, 'hit=' + ctx.hit + ' ' + r.all];
  });
  ok('ids: the engine refuses to register constructor', () => {
    const ctx = { document: { documentElement: { getAttribute: () => null } } }; ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(skill, 'engine/scene.js'), 'utf8'), ctx);
    try { ctx.Scenes.register('constructor', { build: () => ({ layers: [] }) }); } catch (e) { return [/reserved/.test(e.message), e.message]; }
    return [false, 'registered'];
  });

  /* ---- lint ---- */
  const HEAD = '// Assuming: time of day: midday; light: overhead.\n// Assuming: main subject: hill; colours: blue.\n';
  const reg = (inner, more) => `Scenes.register('pic', { build(w, h) { const K = Scenes.kit; return { layers: [{ cls: 'sky', inner: ${inner} }]${more || ''} }; } });\n`;
  const lint = (text) => { const p = project(); fs.writeFileSync(path.join(p.art, 'pic.js'), text); return tool('lint-scene', ['art/pic.js'], p.dir); };
  for (const [what, body, re] of [
    ['a scene that throws', "Scenes.register('pic', { build() { throw new Error('no sun today'); } });\n", /throws: no sun today/],
    ['a doubled attribute', reg(`K.rect(0, 0, w, h, '#123456', 'fill="none"')`), /written twice/],
    ['a subject on an avoid box', reg("K.rect(0, 0, w, h, '#123456')", ', boxes: { subject: [10, 10, 50, 50], avoid: [[20, 20, 50, 50]] }'), /overlaps an avoid box/],
    ['a thin pale upright', "Scenes.register('pic', { palette: { day: { sky: '#5f98d6', ground: '#2d4f7c', accent: '#d6352f', light: '#ffffff' } }, build() { const K = Scenes.kit; return { layers: [{ cls: 'sky', inner: K.sunDiscs(200, 200, 60, 1) + K.rect(200, 100, 4, 150, '#ffffff') }] }; } });\n", /upright at x/],
    ['a sun with rings at night in a midday picture', reg('K.sunDiscs(100, 100, 30, 1)'), /a sun with rings/],
  ]) ok('lint: runs a project scene and finds ' + what, () => { const r = lint(HEAD + body); return [r.status === 1 && re.test(r.stdout), r.all]; });
  ok('lint: on a pass prints the whole assumption lines, even with */ in an answer', () => {
    const r = lint('// Assuming: time of day: dusk */ late; light: low.\n// Assuming: main subject: boat; colours: blue.\n' + reg("K.rect(0, 0, w, h, '#123456')"));
    return [r.status === 0 && r.stdout.includes('Assuming: time of day: dusk */ late; light: low.\nAssuming: main subject: boat; colours: blue.'), r.all];
  });
  ok('lint: a /* inside a // line does not hide the lines after it', () => { const r = lint(HEAD + "// see /*\nScenes.kit.dayNative('#123456');\n/* end */\n" + reg("''")); return [r.status === 1 && /dayNative without an isDay/.test(r.stdout), r.all]; });
  ok('lint: a skill file in a folder that starts with two dots is the skill\'s own', () => {
    fs.mkdirSync(path.join(skill, '..scenes'), { recursive: true }); fs.writeFileSync(path.join(skill, '..scenes', 'pic.js'), reg("''"));
    const r = tool('lint-scene', ['..scenes/pic.js'], skill); return [r.status === 0 && /LINT PASS/.test(r.stdout), r.all];
  });

  /* ---- the preview page ---- */
  ok('preview: a missing engine is recorded as an error on the page', () => {
    const script = /<script>\n([\s\S]*?)<\/script>/.exec(fs.readFileSync(path.join(skill, 'tools/preview-template.html'), 'utf8'))[1];
    const done = cp.spawnSync(process.execPath, ['-e', "const vm=require('vm'),c=" + "{document:{createElement:()=>({}),getElementById:()=>({appendChild(){},style:{}}),body:{appendChild:(s)=>s.onload()}},location:{search:''},URLSearchParams,addEventListener(){}};c.window=c;vm.createContext(c);vm.runInContext(require('fs').readFileSync(0,'utf8'),c);setTimeout(()=>console.log(JSON.stringify([c.__ready,c.__errors])),50)"], { input: script, encoding: 'utf8', timeout: 20000 });
    return [/^\[true,\[.*engine did not load/.test(done.stdout), done.stdout + done.stderr];
  });

  /* ---- the older self-test's own cases ---- */
  ok('self-test: with no Playwright both helpers exit 2 with the message test-tools.js expects, before any browser', () => {
    const none = path.join(tmp, 'none.js'); fs.writeFileSync(none, "const M = require('module'), load = M._load; M._load = function (q, ...r) { if (q === 'playwright') throw new Error('no'); return load.call(this, q, ...r); };\n");
    const rs = [['run-contract-test', []], ['measure-contrast', ['examples/preview.html']]].map(([t, a]) => cp.spawnSync(process.execPath, ['-r', none, path.join(skill, 'tools', t + '.js')].concat(a), { cwd: skill, encoding: 'utf8', timeout: 60000 }));
    const want = /Playwright is not available to Node\. Nothing was installed or downloaded/;
    return [rs.every((r) => r.status === 2 && want.test(r.stderr)) && fs.readFileSync(path.join(skill, 'tools/test-tools.js'), 'utf8').includes(want.source), rs.map((r) => r.status + ' ' + r.stderr).join(' / ')];
  });
  ok('self-test: the --root contrast cases require a measured box and the expected number, not any CONTRAST line', () => {
    const src = fs.readFileSync(path.join(skill, 'tools/test-tools.js'), 'utf8');
    return [!src.includes('/CONTRAST (PASS|FAIL)/.test(r.stdout) && r.status !== 2') && /--root measures the text box[^\n]*\n?[^\n]*1 text boxes measured/.test(src) && src.includes('4\\.54:1 {2}"Known grey on white'), ''];
  });

  /* ---- what is written ---- */
  const text = (f) => fs.readFileSync(path.join(skill, f), 'utf8');
  const RULE = "Never install a browser, and never start one outside these tools. Ask the person before downloading files, running the project's own code or replacing site files.";
  const DOCS = ['SKILL.md', 'README.md', 'docs/authoring-guide.md'];
  ok('words: the one rule is in SKILL.md, README.md and the guide, word for word', () => [DOCS.every((f) => text(f).includes(RULE)), DOCS.filter((f) => !text(f).includes(RULE)).join(' ')]);
  ok('words: no browser or package install recipe anywhere', () => {
    const hits = DOCS.concat(fs.readdirSync(path.join(skill, 'tools')).filter((f) => f !== 'test-safety.js').map((f) => 'tools/' + f)).filter((f) => /playwright install|npm i(nstall)? |run node capture/i.test(text(f)));
    return [!hits.length, hits.join(' ')];
  });
  ok('words: SKILL.md and the guide say lint runs the scene file, for trusted files only', () => [['SKILL.md', 'docs/authoring-guide.md'].every((f) => /runs (your|the) scene file[^\n]*files you trust/i.test(text(f))), '']);
  ok('words: the contrast commands serve only art', () => [!/--root \./.test(DOCS.map(text).join('\n')) && /measure-contrast\.js preview\.html --root art/.test(text('docs/authoring-guide.md')), '']);
  ok('words: SKILL.md is under 9500 bytes', () => [Buffer.byteLength(text('SKILL.md')) < 9500, Buffer.byteLength(text('SKILL.md'))]);
  ok('words: the pale shape limit and the constructor id are stated', () => [/pale filled (shape|subject) can vanish/.test(text('SKILL.md')) && /pale filled (shape|subject) can vanish/.test(text('README.md')) && /constructor/.test(text('README.md')), '']);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
const failed = results.filter((x) => !x).length;
console.log(failed ? 'SAFETY FAIL ' + failed + ' of ' + results.length + ' cases' : 'SAFETY PASS ' + results.length + ' cases');
process.exitCode = failed ? 1 : 0;
