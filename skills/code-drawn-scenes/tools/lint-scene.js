#!/usr/bin/env node
/* A quick read of scene source files against the rules of the look. It does not run the scene; it only looks for things a scene must not do.
   usage: node tools/lint-scene.js examples/scenes/headland.js [more files]     (no packages needed)
   Rules: no text or numbers drawn in a picture (<text, <tspan), no <image> or foreignObject, no filter or blur, no gradient or pattern or mask or clipPath,
   no element ids (id="), no unseeded random (Math.random, Date, performance.now), no inline style attributes (style=). Exit code 1 if any file breaks one. */
'use strict';
const fs = require('fs');
const RULES = [
  [/<text|<tspan|<textPath/, 'text drawn in a picture'], [/<image|foreignObject/, 'an image or foreignObject'], [/<filter|filter=|filter:|feGaussianBlur|blur\(/, 'a filter or blur'],
  [/Gradient|<pattern|<mask|<clipPath|clip-path=/, 'a gradient, pattern, mask or clip'], [/\sid="/, 'an element id'],
  [/Math\.random|Date\.now|new Date|performance\.now/, 'unseeded randomness or the clock'], [/\sstyle="/, 'an inline style attribute'],
];
let bad = 0;
const files = process.argv.slice(2);
if (!files.length) { console.error('usage: node tools/lint-scene.js <scene file> [more]'); process.exit(2); }
files.forEach((f) => {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  RULES.forEach(([re, what]) => lines.forEach((l, i) => { if (re.test(l.replace(/\/\*.*?\*\//g, '').replace(/^\s*\/\/.*$/, ''))) { bad += 1; console.log(f + ':' + (i + 1) + ': ' + what + ': ' + l.trim().slice(0, 90)); } }));
});
console.log(bad ? 'LINT FAIL ' + bad + ' problem(s)' : 'LINT PASS ' + files.length + ' file(s)');
process.exit(bad ? 1 : 0);
