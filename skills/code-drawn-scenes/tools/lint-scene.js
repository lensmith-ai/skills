#!/usr/bin/env node
/* A quick check of scene files against the rules of the look. It reads every file, and it RUNS your own scene files in Node, so use it only on
   files you trust.
   usage: node tools/lint-scene.js examples/scenes/headland.js [more files]     (no packages, no browser)
   Rules: no text or numbers drawn in a picture (<text, <tspan), no <image> or foreignObject, no filter or blur, no gradient or pattern or mask or clipPath,
   no element ids (id="), no unseeded random (Math.random, Date, performance.now), no inline style attributes (style=), a glow drawn with rect() (use K.glow, which
   draws rings round the light), and dayNative in a file that never asks isDay() (every colour then looks the same by day: give the scene a palette).
   A scene file of your own (one outside the skill folder that calls Scenes.register) must also carry the four assumption lines that start.js
   writes (when it passes they are printed for the start of your reply), and is run by tools/check-scene.js for faults that reading cannot find.
   Give helper files first.
   Exit code 1 if any file breaks one. The scene file may be anywhere: give its path. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { checkScenes } = require('./check-scene.js');
const { within } = require('./project-paths.js');

const skill = fs.realpathSync(path.resolve(__dirname, '..'));
const own = (f) => !within(skill, fs.realpathSync(f));
const KEYS = ['time of day', 'light', 'main subject', 'colours'];
const RULES = [
  [/<text|<tspan|<textPath/, 'text drawn in a picture'], [/<image|foreignObject/, 'an image or foreignObject'], [/<filter|filter=|filter:|feGaussianBlur|blur\(/, 'a filter or blur'],
  [/Gradient|<pattern|<mask|<clipPath|clip-path=/, 'a gradient, pattern, mask or clip'], [/\sid="/, 'an element id'],
  [/Math\.random|Date\.now|new Date|performance\.now/, 'unseeded randomness or the clock'], [/\sstyle="/, 'an inline style attribute'],
  [/\brect\([^;]*\bglow\w*\s*[\[.]/i, 'a glow drawn with rect(): boxes show behind hills; use K.glow(cx, cy, r, squash), which draws rings'],
];
let bad = 0;
const files = process.argv.slice(2);
if (!files.length) { console.error('usage: node tools/lint-scene.js <scene file> [more]'); process.exit(2); }
files.forEach((f) => {
  let source;
  try { source = fs.readFileSync(f, 'utf8'); } catch (e) { console.error('cannot read ' + f + ' (' + e.code + ')'); process.exit(2); }
  try { new vm.Script(source.replace(/^#!.*/, ''), { filename: f }); } catch (e) { bad += 1; console.log(f + ': not valid JavaScript: ' + e.message); }
  const lines = source.split('\n');
  const text = lines.join('\n').replace(/^\s*\/\/.*$|\/\*[\s\S]*?\*\//gm, '');   // one pass: a /* inside a // line opens nothing
  if (/dayNative/.test(text) && !/isDay\(/.test(text)) { bad += 1; console.log(f + ': dayNative without an isDay() test: the picture will look the same in night and day. Give the scene a palette (K.pal, docs/authoring-guide.md#your-own-colours)'); }
  RULES.forEach(([re, what]) => lines.forEach((l, i) => { if (re.test(l.replace(/\/\*.*?\*\//g, '').replace(/^\s*\/\/.*$/, ''))) { bad += 1; console.log(f + ':' + (i + 1) + ': ' + what + ': ' + l.trim().slice(0, 90)); } }));
});
const mine = files.filter(own);
const scenes = mine.filter((f) => /Scenes\.register\(/.test(fs.readFileSync(f, 'utf8')));
scenes.forEach((f) => {
  const said = fs.readFileSync(f, 'utf8').split('\n').filter((l) => /^\W*Assuming:/.test(l)).join(' ; ');
  const miss = KEYS.filter((k) => !new RegExp('[:;]\\s*' + k + ':\\s*[^;.\\s]').test(said));
  if (miss.length) { bad += 1; console.log(f + ': no assumption for ' + miss.join(', ') + '. Keep the two "Assuming:" comment lines that tools/start.js writes.'); }
});

if (scenes.length) checkScenes(mine).forEach((m) => { bad += 1; console.log(m); });
console.log(bad ? 'LINT FAIL ' + bad + ' problem(s)' : 'LINT PASS ' + files.length + ' file(s)');
if (!bad) scenes.forEach((f) => {
  const said = fs.readFileSync(f, 'utf8').split('\n').filter((l) => /^\W*Assuming:/.test(l)).map((l) => l.slice(l.indexOf('Assuming:')).replace(/^\s*\/\//.test(l) ? /$/ : /\s*\*\/.*$/, '').trim());
  console.log('\nStart your reply to the person with:\n' + said.join('\n') + '\nTell me if any of these is wrong.');
});
process.exit(bad ? 1 : 0);
