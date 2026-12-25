#!/usr/bin/env node
/* Sets up a picture folder in YOUR project, so nothing is ever written in the skill's own folder.
   usage: node <skill folder>/tools/start.js <picture folder, e.g. art> <scene id, e.g. harbor> --time "dusk" --light "low sun, right"
          --subject "one red boat" --colours "blue and white, my pick"
   The four answers are what you assume or were told. They are written at the top of the scene as two lines, which lint
   prints again for the start of the final reply. --shape and --headline are optional and are named in the second line either way.
   They are needed when the scene file does not exist yet.
   It makes:   <folder>/engine/      a copy of the engine (scene.js, plate.css, grain.png): copy, do not edit; it is what goes on the real page
               <folder>/<id>.js      the scene: a palette and a first picture that already draws; this is the file you edit
               <folder>/preview.html phone and wide, night and day, on one page
   Run it in your project folder: the picture folder must be inside it, links followed. It never overwrites a file; it says which ones it kept.
   It refuses a folder inside the skill folder, a linked engine folder or file, and a preview.html that shows another scene. No packages needed. */
'use strict';
const fs = require('fs'), path = require('path');
const { within, entry, realTarget, quote } = require('./project-paths.js');
const skill = fs.realpathSync(path.resolve(__dirname, '..'));
const FLAGS = { '--time': 'time of day', '--light': 'light', '--subject': 'main subject', '--colours': 'colours' };
const EXTRA = { '--shape': 'tall on a phone, wide on a laptop', '--headline': 'none' };     // optional; assumed when not given
const fail = (m) => { console.error('start: ' + m + '\nusage: node tools/start.js <picture folder> <scene id: lower case letters, digits, hyphens> --time "..." --light "..." --subject "..." --colours "..."'); process.exit(2); };
const rest = [], said = {};
for (let i = 2; i < process.argv.length; i += 1) {
  const a = process.argv[i];
  if (Object.prototype.hasOwnProperty.call(FLAGS, a) || Object.prototype.hasOwnProperty.call(EXTRA, a)) { if (process.argv[i + 1] === undefined || process.argv[i + 1].startsWith('--')) fail(a + ' needs a value'); said[a] = String(process.argv[++i]); }
  else if (a.startsWith('--')) fail('unknown option ' + a); else rest.push(a);
}
const [dirArg, id] = rest;
if (!dirArg || !id) fail('give a folder and a scene id');
if (!/^[a-z][a-z0-9-]*$/.test(id)) fail('the id "' + id + '" must be lower case letters, digits and hyphens, starting with a letter');
if (id === 'constructor') fail('reserved scene id "constructor"');
const dir = path.resolve(dirArg);
let where;
try { where = realTarget(dir); } catch (e) { fail(e.message); }
if (entry(where) && !entry(where).isDirectory()) fail('that is not a folder: ' + dirArg);
if (within(skill, where)) fail('that folder is inside the skill folder. Make the pictures in your own project (for example ./art), not here.');
if (!within(fs.realpathSync(process.cwd()), where)) fail('that folder is outside the project folder. Run this from your project and name a folder inside it (for example art).');
/* every path this may write or keep, checked before anything is written */
const wanted = ['engine', 'engine/scene.js', 'engine/plate.css', 'engine/grain.png', id + '.js', 'preview.html'];
wanted.forEach((name) => {
  const file = path.join(dir, name), there = entry(file);
  if (there && (name === 'engine' ? !there.isDirectory() : !there.isFile())) fail('will not use a link, or something of the wrong kind: ' + file);
});
const preview = path.join(dir, 'preview.html');
if (entry(preview) && !fs.readFileSync(preview, 'utf8').includes("|| '" + id + "';")) fail('preview.html in that folder shows another scene; use one fresh folder per scene');
const missing = Object.keys(FLAGS).filter((f) => !said[f]);
if (!fs.existsSync(path.join(dir, id + '.js')) && missing.length) fail('nothing written. Say what you assume (or were told) first: ' + missing.join(', ') + '. If the request does not even name the subject, ask the person one short question before you run this.');
if (!fs.existsSync(path.join(dir, id + '.js')) && (fs.existsSync(path.join(dir, 'engine')) || entry(preview))) fail('this picture folder already has an engine or preview for another scene; use one fresh folder per scene');
/* every character that ends a // comment in JavaScript is written out, so an answer stays text */
const comment = (v) => String(v).replace(/[\r\n\u2028\u2029]/g, (c) => ({ '\r': '\\r', '\n': '\\n', '\u2028': '\\u2028', '\u2029': '\\u2029' })[c]);
const ASSUMING = missing.length ? [] : ['Assuming: time of day: ' + comment(said['--time']) + '; light: ' + comment(said['--light']) + '.', 'Assuming: main subject: ' + comment(said['--subject']) + '; colours: ' + comment(said['--colours']) + '; shape: ' + comment(said['--shape'] || EXTRA['--shape']) + '; headline: ' + comment(said['--headline'] || EXTRA['--headline']) + '.'];
const LOW_SUN = /dawn|dusk|sunrise|sunset|twilight|golden|evening|first light|last light|low sun/i.test((said['--time'] || '') + ' ' + (said['--light'] || ''));
const ORB = 'K.glow(sun.x, sun.y, sr, .85) + K.sunDiscs(sun.x, sun.y, sr, u)';
const SCENE = `// ${ASSUMING.join('\n// ')}
// ${id}: a picture drawn in code. Edit the palette, then the shapes.
// Colours: give night and day sets of named colours. sky, ground and accent are needed; the rest are worked out (say so to the person). Hex only.
(function () {
  'use strict';
  const K = Scenes.kit;
  const palette = {
    night: { sky: '#14284f', ground: '#0d1b35', accent: '#d6352f', light: '#dce7f2' },
    day: { sky: '#5f98d6', ground: '#2d4f7c', accent: '#d6352f', light: '#ffffff' },
  };
  function build(w, h) {
    const wide = w > h * 1.15, u = K.unit(w, h), R = K.rnd(11), hy = h * (wide ? .55 : .5);
    const sr = Math.min(w, h) * (wide ? .15 : .12), sun = { x: w * (wide ? .68 : .55), y: hy - sr * .3, r: sr };
    const far = K.ridge(w, hy, 34 * u, 4, { sharp: .5 }), near = K.ridge(w, hy + 56 * u, 26 * u, 11, {});
    const fx = w * (wide ? .28 : .26), fy = near[Math.round((fx + 5) / 5)][1] + 2 * u;      // ridge points are 5 px apart and start at x = -5
    return { layers: [
      { cls: 'sky', inner: K.skyBands(w, hy * 1.02, [1.4, 1.2, 1, .9, .85, .8, .75]) + K.stars(R, w, hy, 30, { x: sun.x, y: sun.y, r: sr * 2 }, u) },
      // ${LOW_SUN ? 'a dawn or dusk picture keeps its sun at night too' : 'sun by day, moon at night'}. Clouds: K.cloud(x, y, width, seed)
      { cls: 'sun', inner: ${LOW_SUN ? ORB : 'K.isDay() ? ' + ORB + ' : K.moon(sun.x, sun.y, sr * .6)'} },
      { cls: 'far', inner: K.rect(0, hy, w, h - hy, K.C.n3) + K.fillRidge(far, h, K.C.n3) + K.rims(far, sun, u, { reach: sr * 4 }) + K.strata(far, [8, 16], u, .07) },
      { cls: 'near', inner: K.fillRidge(near, h, K.C.n1) + K.rims(near, sun, u, { reach: sr * 3 }) + K.hatch(0, hy + 90 * u, w, h - hy - 90 * u, 9 * u, null, .24) + K.shadow(fx, fy, 22 * u, -1, .3, 2.6) + K.figLit(fx, fy, 22 * u, -1) },
    ] };
  }
  Scenes.register('${id}', { build, palette });
})();
`;
const copies = [];
const put = (file, data) => {
  const there = entry(file);
  if (there) { if (!there.isFile()) fail('will not reuse a non-file or link: ' + file); copies.push('kept   ' + path.relative(process.cwd(), file)); return; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  try { fs.writeFileSync(file, data, { flag: 'wx' }); } catch (e) { if (e.code === 'EEXIST') fail('will not overwrite an existing file: ' + file); throw e; }   // wx: create only, never through a link
  copies.push('wrote  ' + path.relative(process.cwd(), file));
};
['scene.js', 'plate.css', 'grain.png'].forEach((f) => put(path.join(dir, 'engine', f), fs.readFileSync(path.join(skill, 'engine', f))));
put(path.join(dir, id + '.js'), SCENE);
put(preview, fs.readFileSync(path.join(__dirname, 'preview-template.html'), 'utf8').replace(/__SCENE__/g, id + '.js').replace(/__ID__/g, id));
console.log(copies.join('\n'));
if (ASSUMING.length && copies.some((c) => c.startsWith('wrote') && c.endsWith(id + '.js'))) console.log('\nYour assumptions, written at the top of the scene. Your final reply to the person opens with them (lint prints them again):\n' + ASSUMING.join('\n') + '\n');
console.log('Next: node ' + quote(path.relative(process.cwd(), path.join(skill, 'tools/look.js'))) + ' ' + quote(path.relative(process.cwd(), path.join(dir, id + '.js'))));
