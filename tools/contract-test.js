/* The contract test. It proves, in the browser and with no app, that the engine keeps its promise:
   1. Rebuilding gives the same picture, letter for letter (night, twice).
   2. Switching to day paint and drawing again gives the same picture each time (day, twice).
   3. Switching back to night gives the first night pictures again (nothing was kept from the day paint), and day again after that.
   4. Every picture is different in the two paints.
   5. No scene throws.
   The pictures compared are: every registered scene at a phone width and a wide width, the question strips (five crops at three
   stages and both widths) and the one square picture. The result is one line, PASS with the counts or FAIL with the first difference.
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
    for (let v = 0; v < 5; v += 1) [0, 3, 6].forEach((stage) => SIZES.forEach(([w]) => { out['strip ' + v + '/' + stage + ' ' + w] = S.bandEl(v, w, 92, stage).outerHTML; }));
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
  let line;
  try { line = run(); } catch (e) { line = 'FAIL exception: ' + e.message; }
  window.__contract = line;
  const box = document.getElementById('result');
  if (box) { box.textContent = line; box.className = /^PASS/.test(line) ? 'pass' : 'fail'; }
  console.log(line);
})();
