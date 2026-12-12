/* Example 2: two compositions, not one stretched picture.
   A ploughed field running to the horizon. The engine gives the scene the real width and height, and the scene decides what to draw.
   On a phone (tall) the field fills the bottom and the sun sits small above its far end. On a wide screen the sun is large, low and at
   the right, the furrows sweep toward it, and the left side is left quiet so that words can go there. */
(function () {
  'use strict';
  const K = window.Scenes.kit, C = K.C;
  const { F, rect, fillP, strokeP, pts, lerp, unit, rnd, skyBands, stars, birds, glow, sunDiscs, streaks, ridge, rims, strata, pylon, wire, figLit, shadow } = K;

  function build(w, h) {
    const wide = w > h * 1.15;                         // the one question this scene asks of its size
    const u = unit(w, h), R = rnd(40);
    const hy = h * (wide ? .52 : .36);                 // horizon
    const sx = w * (wide ? .76 : .55), sr = wide ? h * .24 : w * .11, sy = hy - sr * (wide ? .05 : .3);
    const sun = { x: sx, y: sy, r: sr };
    const step = Math.max(5, w / 100);
    const L = [];

    L.push({ cls: 'sky', inner: skyBands(w, hy * 1.02, [1.6, 1.3, 1.1, .95, .85, .8, .75]) + stars(R, w, hy, Math.round((wide ? 60 : 30) * Math.min(2, w / 390)), { x: sx, y: sy, r: sr * 2 }, u)
      + birds(wide ? [[w * .36, hy * .5, 1], [w * .42, hy * .42, 0]] : [[w * .2, hy * .45, 1], [w * .27, hy * .38, 0], [w * .16, hy * .6, 0]], u) });
    L.push({ cls: 'sun', inner: glow(sx, sy, sr, .86) + streaks(R, w, hy, sx, sr, u, wide ? 8 : 5, w * .6) + sunDiscs(sx, sy, sr, u) });

    // two hill lines on the horizon, the far one lighter, with rim light and pylons standing on the far one
    const far = ridge(w, hy, (wide ? 20 : 16) * u, 5, { sharp: .5, step }), near = ridge(w, hy + 2 * u, (wide ? 12 : 9) * u, 19, { step });
    const shut = (p) => pts(p.concat([[w + step, hy + 6 * u], [-step, hy + 6 * u]]), true);
    let hills = fillP(shut(far), C.n3) + rims(far, sun, u, { reach: sr * 5 }) + strata(far, [5, 10], u, .07);
    [wide ? [.14, 34] : [.12, 26], wide ? [.3, 24] : [.24, 18]].forEach(([fx, hh]) => { hills += pylon(fx * w, far[Math.round(fx * w / step + 1)][1] + 2 * u, hh * u, '#fff', .55); });
    hills += wire(w * (wide ? .14 : .12), hy - 26 * u, w * (wide ? .3 : .24), hy - 18 * u, 3 * u, '#fff', .35) + fillP(shut(near), C.n2) + rims(near, sun, u, { reach: sr * 4 });
    L.push({ cls: 'hills', inner: hills });

    // the field: furrows run from the vanishing point (on the sun's line) to the bottom edge; bands alternate in hard steps
    const vx = sx, gap = w * (wide ? .12 : .16), line = (i) => [vx + i * gap * 1.6, h + 20];
    let field = rect(0, hy, w, h - hy + 2, '#1b130a');
    for (let i = -14; i < 14; i += 1) {
      const a = line(i), b = line(i + 1);
      field += fillP(pts([[vx, hy + 2 * u], a, b], true), i % 2 ? '#2e2010' : '#1b130a');
      if (i % 2) field += strokeP(pts([[vx, hy + 2 * u], a]), C.a2, 1.1 * u, 'stroke-opacity=".6"');
    }
    for (let k = 1; k < 11; k += 1) { const y = hy + (h - hy) * Math.pow(k / 11, 1.8); field += strokeP(pts([[0, y], [w, y]]), '#fff', .7, 'stroke-opacity=".06"'); }
    const s = .55, fx = lerp(vx, line(0)[0] + gap * .8, s), fy = lerp(hy, h, s), fh = lerp(5, 30, s) * u;
    field += shadow(fx, fy, fh, wide ? -1 : -.5, .15, 3, '#05070a', .55) + figLit(fx, fy, fh, wide ? 1 : -1);
    if (wide) [.2, .32, .44].forEach((k) => { field += rect(0, hy, w * k, h, C.n1, 'opacity=".28"'); });   // three hard steps of shade keep the left side quiet
    L.push({ cls: 'field', inner: field });

    return { layers: L };
  }

  window.Scenes.register('furrows', { build });
})();
