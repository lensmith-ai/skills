/* The palette test. It proves, in the browser, that giving a scene its own colours works and cannot be misused:
   good input is used in night and day and kept out of the day colour map; three colours are enough; bad input throws a clear error; two palettes on
   one page do not mix; switching theme and back gives the same picture; nothing leaks into a scene that has no palette; the same input gives the same markup.
   The result is one line: PASS with the number of checks, or FAIL with the first one that broke. */
(function () {
  'use strict';
  const S = window.Scenes, K = S.kit, root = document.documentElement;
  const GOOD = { night: { sky: '#14284f', horizon: '#6d8fb8', light: '#dce7f2', far: '#3f6089', near: '#233f6b', ground: '#0d1b35', accent: '#d6352f', ink: '#10213f', line: '#f4f8fc' },
    day: { sky: '#7fb2e5', horizon: '#cfe6f7', light: '#ffffff', far: '#9db9d6', near: '#5d86b3', ground: '#2d4f7c', accent: '#d6352f', ink: '#1b2f4d', line: '#1b2f4d' } };
  const THREE = { night: { sky: '#102a1c', ground: '#06140c', accent: '#f2c14e' }, day: { sky: '#bfe3c8', ground: '#2f6b45', accent: '#e07a1f' } };
  const OTHER = { night: { sky: '#3a1030', ground: '#12050f', accent: '#38d6c4' }, day: { sky: '#f3c9e2', ground: '#7a2d62', accent: '#0f8f84' } };
  const paint = (day) => { if (day) root.setAttribute('data-paint', 'day'); else root.removeAttribute('data-paint'); };
  function scene(w, h) {
    const P = K.pal, u = K.unit(w, h), R = K.rnd(7), hy = h * .5, sx = w * .6, sr = h * .12, sun = { x: sx, y: hy - sr * .2, r: sr };
    const far = K.ridge(w, hy, 30 * u, 3, {}), near = K.ridge(w, hy + 60 * u, 20 * u, 9, {});
    return { layers: [
      { cls: 'sky', inner: K.skyBands(w, hy * 1.02, [1, 1, 1, 1, 1, 1, 1]) + K.stars(R, w, hy, 20, null, u) + K.birds([[w * .3, hy * .4, 0]], u) },
      { cls: 'sun', inner: K.glow(sun.x, sun.y, sr, .8) + K.streaks(R, w, hy, sx, sr, u, 3, w * .5) + K.sunDiscs(sun.x, sun.y, sr, u) },
      { cls: 'far', inner: K.fillRidge(far, h, K.C.n3) + K.rims(far, sun, u, { reach: sr * 4 }) + K.strata(far, [8], u, .07) },
      { cls: 'near', inner: K.fillRidge(near, h, K.C.n1) + K.rims(near, sun, u, {}) + K.shadow(w * .3, hy + 70 * u, 20 * u, -1, .3, 2.6) + K.figLit(w * .3, hy + 70 * u, 20 * u, -1) + K.rect(0, h - 20 * u, w, 20 * u, K.mix(P.near, P.accent, .5)) },
    ] };
  }
  let n = 0, refused = 0;
  const fail = (m) => { throw new Error(m); };
  const ok = (c, m) => { n += 1; if (!c) fail(m); };
  const throwsWith = (f, frag, m) => { n += 1; refused += 1; try { f(); } catch (e) { if (String(e.message).indexOf(frag) < 0) fail(m + ': wrong message "' + e.message + '"'); return; } fail(m + ': did not throw'); };
  const html = (id, w, h, day, opts) => { paint(day); const t = S.plate(id, w, h, opts).outerHTML; paint(false); return t; };

  function run() {
    S.register('pt-plain', { build: scene });
    S.register('pt-a', { build: scene, palette: GOOD });
    S.register('pt-b', { build: scene, palette: OTHER });
    S.register('pt-three', { build: scene, palette: THREE });
    S.register('pt-throws', { build() { throw new Error('boom'); }, palette: THREE });
    const SZ = [[390, 520], [960, 540]];
    const base = {};                               // pictures made before any palette scene was drawn
    ['headland', 'furrows', 'raft', 'pt-plain'].forEach((id) => SZ.forEach(([w, h]) => [0, 1].forEach((d) => { base[id + w + d] = html(id, w, h, d); })));

    // 1. good palette: night and day use the given colours; the day colours were not sent through the day map
    SZ.forEach(([w, h]) => {
      const nt = html('pt-a', w, h, 0), dy = html('pt-a', w, h, 1);
      ['#14284f', '#6d8fb8', '#233f6b', '#3f6089', '#d6352f'].forEach((c) => ok(nt.indexOf(c) >= 0, 'night picture lacks ' + c));
      ['#7fb2e5', '#cfe6f7', '#d6352f', '#1b2f4d', '#5d86b3', '#9db9d6'].forEach((c) => ok(dy.indexOf(c) >= 0, 'day picture lacks the person\'s day colour ' + c));
      ok(nt !== dy, 'night and day are the same');
      ok(dy.indexOf('#ffb020') < 0 && dy.indexOf('#f6e6c2') < 0 && nt.indexOf('#ffb020') < 0, 'built-in amber leaked into a palette picture');
      ok(dy.indexOf('#2a2117') < 0, 'the day map turned a palette colour into ink');
    });
    // 2. three colours only: it draws, in both themes, and says what it worked out
    SZ.forEach(([w, h]) => { const nt = html('pt-three', w, h, 0), dy = html('pt-three', w, h, 1); ok(nt.indexOf('#102a1c') >= 0 && dy.indexOf('#e07a1f') >= 0, 'three-colour picture lacks its colours'); ok(nt !== dy, 'three-colour night equals day'); });
    const notes = S.paletteNotes('pt-three').join(' ');
    ok(/night: worked out .*horizon/.test(notes) && /day: worked out/.test(notes), 'no note about the colours worked out: ' + notes);
    ok(S.checkPalette({ night: THREE.night }).notes.join(' ').indexOf('day: worked out from your night colours') >= 0, 'no note that day was worked out from night');
    const only = S.checkPalette({ day: THREE.day }); ok(only.night.sky !== only.day.sky && /night: worked out from your day/.test(only.notes.join(' ')), 'night not worked out from day');
    ok(S.paletteNotes('pt-a').every((x) => !/worked out from your/.test(x)), 'a full palette says a theme was worked out');
    // 3. bad input: a clear error that names the problem
    const T = (spec, frag, what) => throwsWith(() => S.checkPalette(spec), frag, what);
    T(null, 'give an object', 'null'); T([], 'give an object', 'array'); T('red', 'give an object', 'string');
    T({}, 'give a night set', 'empty'); T({ dusk: {} }, '"dusk" is not a theme', 'odd theme');
    T({ night: { sky: 'red', ground: '#000', accent: '#f00' } }, '"red" is not a colour', 'colour name');
    T({ night: { sky: '#12', ground: '#000', accent: '#f00' } }, 'night.sky', 'short hex');
    T({ night: { sky: 123, ground: '#000', accent: '#f00' } }, '"123" is not a colour', 'number');
    T({ night: { sky: 'rgb(1,2,3)', ground: '#000', accent: '#f00' } }, 'Write it as #rgb', 'rgb()');
    T({ night: { sky: '#000', ground: '#000', accent: '#f00', skyy: '#fff' } }, '"skyy" is not a colour name (did you mean "sky"?)', 'typo');
    T({ night: { Sky: '#000', ground: '#000', accent: '#f00' } }, 'did you mean "sky"', 'case');
    T({ night: { sky: '#000', ground: '#000' } }, 'needs accent', 'missing accent');
    T({ night: 'blue' }, 'night must be an object', 'theme is a string');
    throwsWith(() => S.register('pt-bad', { build: scene, palette: { night: { sky: 'blue', ground: '#000', accent: '#f00' } } }), 'pt-bad', 'register with a bad palette');
    ok(S.ids().indexOf('pt-bad') < 0, 'a scene with a bad palette stayed registered');
    throwsWith(() => S.plate('pt-plain', 390, 520, { palette: { night: { sky: 'x' } } }), 'palette', 'bad palette in plate()');
    // 4. two palettes on one page do not mix; a repeat gives the same picture
    SZ.forEach(([w, h]) => [0, 1].forEach((d) => {
      const a1 = html('pt-a', w, h, d), b1 = html('pt-b', w, h, d), a2 = html('pt-a', w, h, d), b2 = html('pt-b', w, h, d);
      ok(a1 === a2 && b1 === b2, 'a palette picture changed when the other palette scene was drawn between');
      ok(a1.indexOf(d ? '#f3c9e2' : '#3a1030') < 0 && b1.indexOf(d ? '#7fb2e5' : '#14284f') < 0, 'colours of one palette showed up in the other scene');
      ok(b1.indexOf(d ? '#f3c9e2' : '#3a1030') >= 0, 'second palette missing');
    }));
    // 5. switching theme and back gives the same pictures
    const w0 = html('pt-a', 390, 520, 0), d0 = html('pt-a', 390, 520, 1);
    paint(true); const bx = document.createElement('div'); bx.appendChild(S.plate('pt-a', 390, 520)); paint(false); bx.replaceChildren(S.plate('pt-a', 390, 520));
    ok(bx.firstChild.outerHTML === w0, 'night, day, night again differs'); ok(html('pt-a', 390, 520, 1) === d0, 'day, night, day again differs');
    // 6. nothing leaks into scenes with no palette, before or after, even after an error
    try { S.plate('pt-throws', 390, 520); } catch (e) { ok(e.message === 'boom', 'wrong error from a throwing scene'); }
    ok(K.pal.sky === '#0b0e13' && !root.hasAttribute('data-paint'), 'K.pal is not the built-in set after a scene threw');
    Object.keys(base).forEach((k) => { const id = k.replace(/(390|960)[01]$/, ''); const w = k.indexOf('390') >= 0 ? 390 : 960, h = w === 390 ? 520 : 540, d = Number(k.slice(-1)); ok(html(id, w, h, d) === base[k], 'a scene without a palette changed after palette scenes were drawn: ' + k); });
    ok(K.C.a1 === '#ffb020' && K.C.n1 === '#0e131b' && K.C.ground === '#0b0e13', 'K.C is not built-in after palette scenes');
    // 7. a page-wide palette reaches scenes without their own, loses to a scene's own, and can be taken away
    S.usePalette(OTHER);
    ok(html('pt-plain', 390, 520, 0).indexOf('#3a1030') >= 0, 'the page palette was not used');
    ok(html('pt-a', 390, 520, 0) === w0, 'a scene own palette lost to the page palette');
    ok(html('headland', 390, 520, 0) !== base['headland3900'], 'the page palette did not reach a built-in scene');
    ok(html('pt-plain', 390, 520, 0, { palette: THREE }).indexOf('#102a1c') >= 0, 'a palette given to one plate() call was not used');
    ok(html('pt-plain', 390, 520, 0).indexOf('#3a1030') >= 0, 'a palette given to one plate() call stayed on afterwards');
    S.usePalette(null);
    Object.keys(base).forEach((k) => { const id = k.replace(/(390|960)[01]$/, ''); const w = k.indexOf('390') >= 0 ? 390 : 960, h = w === 390 ? 520 : 540; ok(html(id, w, h, Number(k.slice(-1))) === base[k], 'removing the page palette did not give the old picture back: ' + k); });
    // 8. the input is copied and the result is frozen, so changing the object later changes nothing
    const spec = JSON.parse(JSON.stringify(THREE)), pic = html('pt-plain', 390, 520, 0, { palette: spec });
    spec.night.sky = '#ffffff'; ok(html('pt-plain', 390, 520, 0, { palette: JSON.parse(JSON.stringify(THREE)) }) === pic, 'same input gave different markup');
    const frozen = S.checkPalette(THREE); try { frozen.night.sky = '#fff'; } catch (e) { /* strict mode throws; both are fine */ } ok(frozen.night.sky === '#102a1c', 'a checked palette can be changed');
    GOOD.night.sky = '#14284f'; ok(html('pt-a', 390, 520, 0) === w0, 'changing the object given at register time changed the picture');
    return 'PASS ' + n + ' palette checks: good palette used in night and day and kept out of the day map, three colours enough, ' + refused + ' kinds of bad input refused with a clear message, two palettes on one page do not mix, theme switch and back equal, no leak into scenes without a palette, same input same markup';
  }
  let line;
  try { line = run(); } catch (e) { line = 'FAIL ' + e.message; }
  paint(false);
  window.__contract = line;
  const box = document.getElementById('result');
  if (box) { box.textContent = line; box.className = /^PASS/.test(line) ? 'pass' : 'fail'; }
  console.log(line);
})();
