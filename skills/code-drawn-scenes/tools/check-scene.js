/* Runs a scene in plain Node (no browser, no page) and reports faults that reading the source cannot find. lint-scene.js calls it for your own
   scene files. It builds each scene twice at phone and wide size, night and day, and reports:
   - a scene that throws, or gives other markup the second time (unseeded randomness);
   - a shape with one attribute written twice (the browser then draws an error page instead of the layer);
   - a sun with rings in the night theme, unless the assumed hour is dawn or dusk;
   - boxes.subject overlapping a boxes.avoid box;
   - a thin upright thing (mast, pole, stem) standing against the sun, moon or low sky in nearly the same lightness, so it is lost.
   It does not see the picture: passing here says nothing about how it looks. It runs the scene's code, so give it only files you trust. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ENGINE = path.join(__dirname, '..', 'engine', 'scene.js');
const SIZES = [[390, 520], [960, 540]];

function load(files) {
  let day = false;
  const ctx = { document: { documentElement: { getAttribute: () => (day ? 'day' : null) } } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(ENGINE, 'utf8'), ctx, { filename: ENGINE, timeout: 10000 });
  const before = new Set(ctx.Scenes.ids());
  files.forEach((f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f, timeout: 10000 }));
  return { S: ctx.Scenes, ids: ctx.Scenes.ids().filter((i) => !before.has(i)), paint: (d) => { day = d; } };
}
const lum = (hex) => {
  const h = hex.length === 4 ? '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3] : hex;
  const [r, g, b] = [1, 3, 5].map((i) => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); });
  return .2126 * r + .7152 * g + .0722 * b;
};
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const attrs = (tag) => [...tag.matchAll(/\s([A-Za-z_:][\w:.-]*)\s*=\s*("[^"]*"|'[^']*')/g)].map((m) => [m[1], m[2].slice(1, -1)]);
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/* upright thin shapes: narrow tall rects, and near-upright single lines; each as { x, top, bottom, colour } */
function uprights(tag, u) {
  const a = Object.fromEntries(attrs(tag));
  if (Number(a.opacity || 1) < .5 || Number(a['stroke-opacity'] || 1) < .5) return null;
  if (/^<rect/.test(tag)) {
    const w = +a.width, h = +a.height;
    return w <= 10 * u && h >= 30 * u && h >= 4 * w && HEX.test(a.fill || '') ? { x: +a.x + w / 2, top: +a.y, bottom: +a.y + h, colour: a.fill } : null;
  }
  const m = /^M\s*([\d.-]+)[ ,]+([\d.-]+)\s*(?:L\s*[\d.-]+[ ,]+|V\s*)([\d.-]+)\s*$/.exec(a.d || '');
  if (!m || !HEX.test(a.stroke || '') || +a['stroke-width'] < 1 || Math.abs(m[3] - m[2]) < 30 * u) return null;
  return { x: +m[1], top: Math.min(+m[2], +m[3]), bottom: Math.max(+m[2], +m[3]), colour: a.stroke };
}

/* a sun may stay in the night theme only when the picture is set at a low-sun hour */
const LOW_SUN = /dawn|dusk|sunrise|sunset|twilight|golden|evening|first light|last light|low sun/i;

function faults(S, id, w, h, night, said) {
  const out = [], a = S.layers(id, w, h), b = S.layers(id, w, h), text = a.layers.map((l) => l.inner).join('');
  if (text !== b.layers.map((l) => l.inner).join('')) out.push('two builds differ (use K.rnd, never Math.random or the clock)');
  const u = S.kit.unit(w, h), tags = text.match(/<[A-Za-z][^<>]*>/g) || [];
  const twice = tags.find((t) => { const n = attrs(t).map((x) => x[0]); return new Set(n).size !== n.length; });
  if (twice) out.push('an attribute is written twice, so the layer will not draw: ' + twice.slice(0, 110));
  const box = a.boxes;
  if (box && Array.isArray(box.subject)) {
    const [sx, sy, sw, sh] = box.subject;
    (box.avoid || []).forEach(([ax, ay, aw, ah]) => { if (sx < ax + aw + 2 && ax < sx + sw + 2 && sy < ay + ah + 2 && ay < sy + sh + 2) out.push('the subject box overlaps an avoid box [' + [ax, ay, aw, ah].map(Math.round) + ']'); });
  }
  const thin = tags.map((t) => uprights(t, u)).filter(Boolean);
  const lost = thin.map((p) => ({ p, s: a.lights.find((s) => {
    if (!HEX.test(s.colour) || contrast(p.colour, s.colour) >= 1.5) return false;
    let y0 = s.top, y1 = s.bottom;
    if (s.r) { if (Math.abs(p.x - s.x) >= s.r) return false; const half = Math.sqrt(s.r * s.r - (p.x - s.x) * (p.x - s.x)); y0 = s.y - half; y1 = s.y + half; }
    return Math.min(p.bottom, y1) - Math.max(p.top, y0) > (s.r ? s.r * .5 : 16 * u);
  }) })).find((x) => x.s);
  if (lost) out.push('a thin ' + lost.p.colour + ' upright at x ' + Math.round(lost.p.x) + ' stands against ' + (lost.s.r ? 'the sun or moon' : 'the low sky') + ' (' + lost.s.colour + ') and is lost: draw it darker, or move it');
  if (night && said && !LOW_SUN.test(said) && a.lights.some((s) => s.kind === 'sun')) out.push('a sun with rings (K.sunDiscs) in the night theme of a picture that is not set at dawn or dusk: draw it only when K.isDay(), and K.moon(x, y, r) otherwise');
  return out;
}

/* files: helpers first, then scenes. Returns a list of messages; empty means nothing was found. */
function checkScenes(files) {
  const found = [];
  let env;
  try { env = load(files); } catch (e) { return [files[files.length - 1] + ': does not run: ' + e.message.split('\n')[0]]; }
  const said = files.map((f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => /^\W*Assuming:/.test(l)).join(' ')).join(' ');
  const hour = (said.match(/(?:time of day|light):[^;.]*/g) || []).join(' ');
  env.ids.forEach((id) => SIZES.forEach(([w, h]) => [false, true].forEach((day) => {
    env.paint(day);
    const where = id + ' at ' + w + 'x' + h + (day ? ' day' : ' night') + ': ';
    try { faults(env.S, id, w, h, !day, hour).forEach((f) => found.push(where + f)); } catch (e) { found.push(where + 'throws: ' + e.message); }
  })));
  return found;
}
module.exports = { checkScenes };
