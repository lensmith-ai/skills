/* The contract test. It proves, in the browser and with no app, that the engine keeps its promise:
   1. Rebuilding gives the same picture, letter for letter (night, twice).
   2. Switching to day paint and drawing again gives the same picture each time (day, twice).
   3. Switching back to night gives the first night pictures again (nothing was kept from the day paint), and day again after that.
   4. Every picture is different in the two paints.
   5. No scene throws.
   6. A scene's entry animation keeps its place when the picture is shown in a box of another shape: every pivot and every clip edge it gives a
      layer in pixels lands on the same point of the picture as when the box has the picture's own size.
   7. A scene that returns boxes: { subject: [x, y, w, h], avoid: [[x, y, w, h], ...] } (picture pixels) keeps the subject clear of every avoid box
      (2 px apart) at 390x532, 1280x800, 390x520 and 960x540. A scene that returns none is not checked.
   The pictures compared are: every registered scene at a phone width and a wide width, the five small crops (bands) at three
   steps and both widths and the one square picture. The result is one line, PASS with the counts or FAIL with the first difference.
   To test a scene file of your own, add a script tag for it in contract-test.html, above contract-test.js. */
(function () {
  'use strict';
  const S = window.Scenes, root = document.documentElement;
  const SIZES = [[390, 532], [1280, 800]];
  function dump() {
    const out = {};
    S.ids().forEach((id) => SIZES.forEach(([w, h]) => {
      try { out['scene ' + id + ' ' + w + 'x' + h] = S.plate(id, w, h).outerHTML; } catch (e) { out['scene ' + id + ' ' + w + 'x' + h] = 'THREW ' + e.message; }
    }));
    for (let v = 0; v < 5; v += 1) [0, 3, 6].forEach((step) => SIZES.forEach(([w]) => { out['strip ' + v + '/' + step + ' ' + w] = S.bandEl(v, w, 92, step).outerHTML; }));
    out['square picture'] = S.pictureSvg('test');
    return out;
  }
  const paint = (day) => { if (day) root.setAttribute('data-paint', 'day'); else root.removeAttribute('data-paint'); };
  function firstDifference(a, b) {
    for (const k of Object.keys(a)) if (a[k] !== b[k]) { let i = 0; while (i < a[k].length && a[k][i] === b[k][i]) i += 1; return k + ' differs at character ' + i; }
    return null;
  }
  function run() {
    paint(false); const n1 = dump(); const n2 = dump();
    paint(true); const d1 = dump(); const d2 = dump();
    paint(false); const n3 = dump();
    paint(true); const d3 = dump();
    paint(false);
    const keys = Object.keys(n1);
    let bad = null;
    const threw = keys.find((k) => /^THREW/.test(n1[k]) || /^THREW/.test(d1[k]));
    if (threw) bad = 'a scene threw: ' + threw + ' ' + (n1[threw] + d1[threw]);
    bad = bad || (firstDifference(n1, n2) && 'night built twice: ' + firstDifference(n1, n2));
    bad = bad || (firstDifference(d1, d2) && 'day built twice: ' + firstDifference(d1, d2));
    bad = bad || (firstDifference(n1, n3) && 'night, day, night again: ' + firstDifference(n1, n3));
    bad = bad || (firstDifference(d1, d3) && 'day, night, day again: ' + firstDifference(d1, d3));
    const same = keys.filter((k) => n1[k] === d1[k]);
    bad = bad || (same.length && 'same in both paints: ' + same[0]);
    const scenes = S.ids().length;
    return bad ? 'FAIL ' + bad : 'PASS ' + keys.length + ' pictures (' + scenes + ' scenes x ' + SIZES.length + ' sizes, ' + (keys.length - scenes * SIZES.length - 1) + ' strips, 1 square picture): rebuilt twice equal, night-day-night equal, day-night-day equal, all different between paints';
  }
  /* Point 6. The entry hooks are run with a recorder instead of real animations. The numbers from a box of the picture's own size are the truth;
     those from other boxes must be the same points after the picture has been scaled to cover the box and centred. */
  const BOXES = [[1, 1], [1, 1.3], [1.4, 1], [2, 2], [1, .75]];
  function entries(id, w, h, bw, bh) {
    const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:0;width:' + bw + 'px;height:' + bh + 'px';
    const plate = S.plate(id, w, h); plate.style.cssText = 'position:absolute;inset:0'; host.appendChild(plate); document.body.appendChild(host);
    const pw = Number(plate.dataset.w), ph = Number(plate.dataset.h), found = [];
    const layer = (n) => n && n.classList && n.classList.contains('pl');
    const px = (name, text) => {
      let m;
      if ((m = /^circle\(([\d.-]+)px at ([\d.-]+)px ([\d.-]+)px\)$/.exec(text))) {
        found.push([name + ' centre', 'x', +m[2]], [name + ' centre', 'y', +m[3]]);
        if (/frame 1 /.test(name) && +m[1] < Math.hypot(Math.max(+m[2], bw - m[2]), Math.max(+m[3], bh - m[3]))) found.push([name + ' stops before the farthest corner', 'bad', 0]);
      }
      else if ((m = /^inset\(([\d.-]+)(px|%)? 0 ([\d.-]+)(px|%)? 0\)$/.exec(text))) {
        if ((m[2] === '%' && +m[1] % 100) || (m[4] === '%' && +m[3] % 100)) found.push([name + ' uses a share of the box', 'bad', 0]);
        if (m[2] === 'px') found.push([name + ' top', 'y', +m[1]]);
        if (m[4] === 'px') found.push([name + ' bottom', 'y', bh - m[3]]);
      } else if ((m = /^([\d.-]+)px ([\d.-]+)px/.exec(text))) found.push([name + ' pivot', 'x', +m[1]], [name + ' pivot', 'y', +m[2]]);
    };
    const anim = (n, frames) => { if (layer(n)) frames.forEach((f, i) => ['clipPath', 'transformOrigin'].forEach((k) => f[k] && px(n.className + ' frame ' + i + ' ' + k, f[k]))); return null; };
    S.enterFor(id)(plate, 0, { w: pw, h: ph, wide: w >= 760, lay: (n) => plate.querySelector('.pl-' + n), anim });
    plate.querySelectorAll('.pl').forEach((n) => { if (n.style.transformOrigin) px(n.className + ' style', n.style.transformOrigin); });
    host.remove();
    return { pw, ph, found };
  }
  /* The parts this check must have seen: if a scene stops naming one, or names it in a form the reader above does not know, the check says so. */
  const MUST_SEE = { strike: ['pl-gush', 'pl-fans'], doorstep: ['pl-trail'], onepath: ['pl-lit'], millwheel: ['pl-wheel', 'pl-pour'], twosigns: ['pl-rays'] };
  function entryPlaces() {
    let scenes = 0, points = 0;
    for (const [id, parts] of Object.entries(MUST_SEE)) {
      if (!S.enterFor(id)) return 'entry of ' + id + ' is gone';
      const seen = entries(id, 390, 532, 390, 532).found;
      const lost = parts.find((part) => !seen.some(([name, , v]) => name.includes(part) && Number.isFinite(v)));
      if (lost) return 'entry of ' + id + ': no pivot or clip edge was read for ' + lost;
    }
    for (const id of S.ids()) {
      if (!S.enterFor(id)) continue;
      scenes += 1;
      for (const [w, h] of [[390, 532], [960, 540]]) {
        const size = S.plate(id, w, h), pw = Number(size.dataset.w), ph = Number(size.dataset.h), truth = entries(id, w, h, pw, ph).found;
        for (const [sx, sy] of BOXES) {
          const bw = pw * sx, bh = ph * sy, k = Math.max(sx, sy), got = entries(id, w, h, bw, bh).found;
          if (got.length !== truth.length) return 'entry of ' + id + ': other steps in another box';
          for (let i = 0; i < got.length; i += 1) {
            const [name, axis, v] = got[i];
            if (axis === 'bad') return 'entry of ' + id + ': ' + name;
            const want = axis === 'x' ? (bw - pw * k) / 2 + truth[i][2] * k : (bh - ph * k) / 2 + truth[i][2] * k;
            points += 1;
            if (Math.abs(v - want) > 1 + k / 2) return 'entry of ' + id + ' in a box of ' + Math.round(bw) + 'x' + Math.round(bh) + ': ' + name + ' ' + axis + ' is ' + v.toFixed(1) + ', should be ' + want.toFixed(1);
          }
        }
      }
    }
    return { scenes, points };
  }
  /* a doubled attribute or a bad character makes the browser draw an error page in place of a layer; comparing text does not catch that */
  function broken() {
    for (const id of S.ids()) for (const [w, h] of [[390, 532], [960, 540]]) {
      const bad = S.plate(id, w, h).querySelector('parsererror');
      if (bad) return id + ' at ' + w + 'x' + h + ': a layer is not valid SVG: ' + bad.textContent.replace(/\s+/g, ' ').slice(0, 160);
    }
    return null;
  }
  function boxChecks() {
    let scenes = 0;
    for (const id of S.ids()) {
      let had = false;
      for (const [w, h] of [[390, 532], [1280, 800], [390, 520], [960, 540]]) {
        const b = S.plate(id, w, h).__scene.boxes;
        if (!b) continue;
        had = true;
        if (!Array.isArray(b.subject) || b.subject.length !== 4 || !b.subject.every(Number.isFinite)) return id + ': boxes.subject must be [x, y, w, h]';
        for (const a of b.avoid || []) {
          if (!Array.isArray(a) || a.length !== 4 || !a.every(Number.isFinite)) return id + ': every boxes.avoid entry must be [x, y, w, h]';
          const [sx, sy, sw, sh] = b.subject, [ax, ay, aw, ah] = a, m = 2;
          if (sx < ax + aw + m && ax < sx + sw + m && sy < ay + ah + m && ay < sy + sh + m) return id + ' at ' + w + 'x' + h + ': the subject [' + b.subject.map(Math.round) + '] overlaps an avoid box [' + a.map(Math.round) + ']';
        }
      }
      if (had) scenes += 1;
    }
    return scenes;
  }
  let line;
  try {
    line = run();
    const placed = boxChecks();
    if (typeof placed === 'string') line = 'FAIL ' + placed;
    else if (placed && /^PASS/.test(line)) line += '; ' + placed + ' scene(s) keep the subject clear of their avoid boxes';
    const bad = broken();
    if (bad) line = 'FAIL ' + bad;
    const places = entryPlaces();
    if (typeof places === 'string' && !bad) line = 'FAIL ' + places;
    else if (/^PASS/.test(line)) line += '; ' + places.points + ' pivots and clip edges of ' + places.scenes + ' entry animations keep their place in ' + BOXES.length + ' box shapes';
  } catch (e) { line = 'FAIL exception: ' + e.message; }
  window.__contract = line;
  const box = document.getElementById('result');
  if (box) { box.textContent = line; box.className = /^PASS/.test(line) ? 'pass' : 'fail'; }
  console.log(line);
})();
