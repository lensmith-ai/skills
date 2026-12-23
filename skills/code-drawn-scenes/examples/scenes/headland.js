/* Example 1: layers and the kit.
   A lighthouse on a headland at sunset. A scene is one function of the width and the height. It returns a list of layers, back to front,
   and each layer is a string of SVG shapes built from numbers. Most of the work is done by the shared kit (Scenes.kit). */
(function () {
  'use strict';
  const K = window.Scenes.kit, C = K.C;
  const { F, rect, circ, fillP, strokeP, pts, lerp, unit, rnd, skyBands, stars, birds, glow, sunDiscs, streaks, ridge, fillRidge, rims, strata, figLit, shadow } = K;

  function build(w, h) {
    const u = unit(w, h);                        // one number that scales every size with the picture
    const R = rnd(12);                           // seeded random: the same w and h always draw the same picture
    const hy = h * .5;                           // the horizon
    const sr = Math.min(w * .17, h * .17), sx = w * .7, sy = hy - sr * .1;
    const sun = { x: sx, y: sy, r: sr };         // rims() lights every edge that faces this point
    const step = Math.max(5, w / 90);
    const at = (p, x) => p[Math.max(0, Math.min(p.length - 1, Math.round((x + step) / step)))][1];   // height of a ridge at x
    const L = [];

    // 1. sky: seven hard bands, a few stars (the kit draws none by day), three birds
    L.push({ cls: 'sky', inner: skyBands(w, hy * 1.02, [1.6, 1.3, 1.1, .95, .85, .8, .75])
      + stars(R, w, hy, Math.round(26 * Math.min(2, w / 390)), { x: sx, y: sy, r: sr * 2 }, u)
      + birds([[w * .5, hy * .4, 1], [w * .56, hy * .33, 0], [w * .45, hy * .5, 0]], u) });

    // 2. sun: glow rings, long flat clouds lit from below, four stepped discs
    L.push({ cls: 'sun', inner: glow(sx, sy + sr * .05, sr, .82) + streaks(R, w, hy, sx, sr, u, 6, w * .7) + sunDiscs(sx, sy, sr, u) });

    // 3. sea: bands that grow toward the viewer, a far island, the sun's reflection as stacked bars
    const isle = ridge(w, hy, 9 * u, 7, { sharp: .5, step });
    let sea = rect(0, hy, w, h - hy, C.n2);
    for (let i = 0; i < 12; i += 1) {
      const y0 = hy + (h - hy) * Math.pow(i / 12, 1.5), y1 = hy + (h - hy) * Math.pow((i + 1) / 12, 1.5);
      sea += rect(0, y0, w, y1 - y0 + .5, i % 2 ? C.n1 : C.n2);
    }
    sea += fillP(pts(isle.filter((p) => p[0] > w * .5).concat([[w + step, hy + 3 * u], [w * .5, hy + 3 * u]]), true), C.n3) + rims(isle, sun, u, { reach: sr * 3 });
    for (let i = 0; i < 9; i += 1) {
      const y = hy + 3 + (h - hy) * Math.pow(i / 9, 1.45), len = sr * (1.5 - i * .1);
      sea += rect(sx - len / 2, y, len, 1.4 + i * .3, i % 2 ? C.a3 : C.a2, 'opacity=".75"');
    }
    L.push({ cls: 'sea', inner: sea });

    // 4. headland: two ridge lines, each filled below. The back one is lighter and shows a rim of light on the side facing the sun.
    const ex = w * .5;
    const cut = (p) => p.filter((q) => q[0] <= ex);
    const back = cut(ridge(w, hy + h * .08, h * .14, 31, { slope: -.9, rough: .05, step }));
    const front = cut(ridge(w, hy + h * .2, h * .1, 53, { slope: -.7, rough: .06, step }));
    const close = (p, drop) => pts(p.concat([[ex + drop * u, p[p.length - 1][1] + 40 * u], [ex - 20 * u, h + 10], [-10, h + 10]]), true);
    let land = fillP(close(back, 12), C.n3) + rims(back, sun, u, { reach: sr * 4 }) + strata(back, [6, 13, 21], u, .09);
    land += fillP(close(front, 6), '#07090d') + rims(front, sun, u, { reach: sr * 3 });
    for (let i = 0; i < 5; i += 1) { const y = front[front.length - 1][1] + 16 * u + i * 12 * u; land += strokeP(pts([[ex - (10 - i * 2) * u, y], [ex + (18 + i * 6) * u, y + 2 * u]]), '#fff', .9, 'stroke-opacity=".3"'); }
    L.push({ cls: 'land', inner: land });

    // 5. beam: three wedges of amber, each one wider and fainter than the one before
    const tx = w * .27, gy = at(back, tx) + 3 * u;
    const th = 92 * u, bw = 17 * u, tw = 11 * u;
    const lx = tx + tw / 2, ly = gy - th - 8 * u;
    let beam = '';
    [[6, .2], [15, .13], [26, .08]].forEach(([s, op]) => { beam += fillP(pts([[lx, ly - u], [w, ly - s * u * 1.5], [w, ly + s * u * 1.5 + 8 * u]], true), C.a1, `opacity="${op}"`); });
    L.push({ cls: 'beam', inner: beam });

    // 6. tower: dark body, a lit side toward the sun, two bands, windows, a gallery, a lamp room, a roof, and one small figure with its shadow
    const edge = (k, s) => lerp(tx + s * bw / 2, tx + s * tw / 2, k);         // x of the tower's left or right edge at height k (0 to 1)
    const slab = (k0, k1, a, b, fill, ex) => fillP(pts([[lerp(edge(k0, -1), edge(k0, 1), a), gy - th * k0], [lerp(edge(k0, -1), edge(k0, 1), b), gy - th * k0], [lerp(edge(k1, -1), edge(k1, 1), b), gy - th * k1], [lerp(edge(k1, -1), edge(k1, 1), a), gy - th * k1]], true), fill, ex);
    let t = slab(0, 1, 0, 1, C.n3) + slab(0, 1, .66, 1, C.a3, 'opacity=".85"') + slab(.3, .38, 0, 1, '#fff', 'opacity=".16"') + slab(.62, .7, 0, 1, '#fff', 'opacity=".16"');
    t += rect(tx - bw * .12, gy - th * .2, bw * .24, th * .13, C.a1) + rect(tx - bw * .1, gy - th * .52, bw * .2, th * .08, C.a1);
    t += rect(tx - tw / 2 - 3 * u, gy - th - 3 * u, tw + 6 * u, 3 * u, C.n3) + rect(tx - tw / 2 + u, gy - th - 13 * u, tw - 2 * u, 10 * u, C.a1);
    t += fillP(pts([[tx - tw / 2 - u, gy - th - 13 * u], [tx, gy - th - 22 * u], [tx + tw / 2 + u, gy - th - 13 * u]], true), C.n3) + circ(tx, gy - th - 23 * u, 1.4 * u, C.a1);
    const fx = tx + 30 * u, fy = at(back, fx) + 2 * u;
    t += shadow(fx, fy, 12 * u, -1, .3, 2.6, '#05070a', .5) + figLit(fx, fy, 12 * u, -1);
    L.push({ cls: 'tower', inner: t });

    return { layers: L };
  }

  window.Scenes.register('headland', { build });
})();
