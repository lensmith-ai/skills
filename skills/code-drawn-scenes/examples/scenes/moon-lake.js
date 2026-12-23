/* Example 3: a second paint, and one colour the day map gets wrong.
   Night: a pale moon over a lake, a lantern boat, a line of pines. Day: the same picture with a low gold sun.
   The engine turns every colour a scene writes into a day colour when the picture is parsed (night greys become warm taupe, pale
   lines become ink, amber stays). That is right for almost everything. It is wrong for a pale FILLED shape such as a moon: the map
   would make it a black disc. So this scene asks the engine which paint is on (isDay) and writes its own colours for the disc,
   and tells the map to leave those alone (dayNative). */
(function () {
  'use strict';
  const K = window.Scenes.kit, C = K.C;
  const { rect, circ, fillP, strokeP, pts, unit, rnd, skyBands, stars, glow, ridge, rims, figDark } = K;

  const pine = (x, y, H, fill) => [0, 1, 2].map((i) => { const b = y - H * i * .27, t = y - H * (i * .27 + .42), hw = H * (.2 - i * .045); return fillP(pts([[x - hw, b], [x, t], [x + hw, b]], true), fill); }).join('') + rect(x - H * .02, y, H * .04, H * .07, fill);

  function build(w, h) {
    const day = K.isDay();                                        // read at every draw, never stored
    const u = unit(w, h), R = rnd(77);
    const hy = h * .54, mx = w * .3, my = hy * .5, mr = Math.min(w * .09, h * .1);
    const orb = (c) => (day ? K.dayNative(c) : c);                // protect a colour the scene chose for day
    const discs = day ? ['#f2c25e', '#f5cf74', '#f8dc92'].map(orb) : ['#5a6e92', '#8d98aa', '#e8ecf2'];
    const moon = { x: mx, y: my, r: mr };
    const step = Math.max(5, w / 90);
    const L = [];

    L.push({ cls: 'sky', inner: skyBands(w, hy * 1.02, [1.7, 1.35, 1.1, .95, .85, .8, .75]) + stars(R, w, hy, Math.round(46 * Math.min(2, w / 390)), { x: mx, y: my, r: mr * 2.2 }, u) });
    L.push({ cls: 'moon', inner: glow(mx, my, mr, 1, 2) + [1, .78, .56].map((k, i) => circ(mx, my, mr * k, discs[i])).join('') });

    const far = ridge(w, hy - 4 * u, 38 * u, 14, { sharp: .6, step }), near = ridge(w, hy + 6 * u, 14 * u, 3, { step });
    const shut = (p) => pts(p.concat([[w + step, hy + 9 * u], [-step, hy + 9 * u]]), true);
    let land = fillP(shut(far), C.n3) + rims(far, moon, u, { reach: mr * 6 }) + fillP(shut(near), C.n2);
    for (let i = 0; i < 26; i += 1) { const x = w * (.46 + i * .022 + R() * .01); land += pine(x, near[Math.min(near.length - 1, Math.round((x + step) / step))][1] + 2 * u, (20 + R() * 18) * u, C.n1); }
    for (let i = 0; i < 7; i += 1) {                               // a village on the far shore: houses in C.n1, a few lit windows
      const x = w * (.07 + i * .05 + R() * .015), hw = (8 + R() * 7) * u, hh = (9 + R() * 8) * u, y = near[Math.min(near.length - 1, Math.round((x + step) / step))][1] + 2 * u;
      land += fillP(pts([[x - hw, y], [x - hw, y - hh], [x, y - hh - hw * .8], [x + hw, y - hh], [x + hw, y]], true), C.n1);
      if (R() < .75) land += rect(x - 2 * u, y - hh * .6, 4 * u, 4 * u, C.a2, 'opacity=".9"');
    }
    L.push({ cls: 'land', inner: land });

    let lake = rect(0, hy, w, h - hy, C.n2);                       // the lake: bands that grow toward the viewer, and the moon's reflection
    for (let i = 0; i < 12; i += 1) {
      const y0 = hy + (h - hy) * Math.pow(i / 12, 1.5), y1 = hy + (h - hy) * Math.pow((i + 1) / 12, 1.5);
      lake += rect(0, y0, w, y1 - y0 + .5, i % 2 ? C.n1 : C.n2);
    }
    for (let i = 0; i < 8; i += 1) lake += rect(mx - mr * (1.2 - i * .1), hy + 4 + (h - hy) * Math.pow(i / 8, 1.5), mr * (2.4 - i * .2), 1.5 + i * .3, discs[i % 3], 'opacity=".7"');
    L.push({ cls: 'lake', inner: lake });

    const bx = w * .62, by = h * .76, bl = 110 * u;                  // a lantern boat: hull, mast, a lit lantern and its three amber bars
    let boat = fillP(pts([[bx - bl / 2, by], [bx + bl / 2, by], [bx + bl * .36, by + 12 * u], [bx - bl * .4, by + 12 * u]], true), '#05070a') + strokeP(pts([[bx - bl / 2, by], [bx + bl / 2, by]]), C.a2, 1.6 * u);
    boat += strokeP(pts([[bx, by], [bx, by - 54 * u]]), '#05070a', 2.2 * u) + circ(bx, by - 48 * u, 6 * u, C.a1) + circ(bx, by - 48 * u, 12 * u, 'none', `stroke="${C.a2}" stroke-width="1" stroke-opacity=".6"`);
    [0, 1, 2, 3].forEach((i) => { boat += rect(bx - (24 - i * 5) * u, by + (16 + i * 8) * u, (48 - i * 10) * u, 2.2 * u, i % 2 ? C.a3 : C.a2, 'opacity=".8"'); });
    boat += K.figLit(bx - 26 * u, by, 28 * u, 1);
    for (let i = 0; i < 9; i += 1) { const x = w * .05 + i * 7 * u; boat += strokeP(pts([[x, h + 4], [x + (i % 2 ? 2 : -2) * u, h - (30 + (i * 37) % 22) * u]]), '#fff', .8, 'stroke-opacity=".28"'); }
    const bank = ridge(w, h - 24 * u, 12 * u, 5, { step });          // a dark foreground bank with reeds, in front of everything
    L.push({ cls: 'bank', inner: fillP(pts(bank.concat([[w + step, h + 2], [-step, h + 2]]), true), '#07090d') + strokeP(pts(bank), C.a3, 1, 'stroke-opacity=".5"') });
    L.push({ cls: 'boat', inner: boat });

    return { layers: L };
  }

  window.Scenes.register('moon-lake', { build });
})();
