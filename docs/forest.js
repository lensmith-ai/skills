// Assuming: time of day: dawn; light: low sun just rising behind the far ridge, right of centre.
// Assuming: main subject: a pine forest with a small cabin and one warm window; colours: cool slate blue and violet with a peach dawn and a warm amber window (my pick; no site CSS given); shape: tall on a phone, wide as a website header on a laptop; headline: none in the picture; the upper left of the wide picture is kept quiet for one.
// forest: a pine forest and a small cabin at dawn. The light theme (day paint) is the dawn; the dark theme is the same place by moonlight.
(function () {
  'use strict';
  const K = Scenes.kit;

  /* ---------- settings: change these first ---------- */
  const SET = {
    mist: 1,          // how much mist lies between the tree rows: 0 none, 1 as drawn, 2 a lot
    cabinWide: .635,  // where the cabin stands on a wide screen: 0 is the left edge, 1 the right
    cabinPhone: .55,  // the same on a phone
    autumn: 0,        // share of the trees turned gold and rust: 0 is all evergreen
  };
  const palette = {
    day: { sky: '#7885bd', horizon: '#ffc6a0', light: '#fff1d2', far: '#948fb8', near: '#2c4659', ground: '#152633', accent: '#ffa832', ink: '#16212c', line: '#fff3df' },
    night: { sky: '#0b1330', horizon: '#35527f', light: '#dde7f8', far: '#2b406a', near: '#11213a', ground: '#081120', accent: '#ffa832', ink: '#050b16', line: '#c8d6f0' },
  };

  const F = K.F;
  const at = (p, x) => p[Math.max(0, Math.min(p.length - 1, Math.round((x + 5) / 5)))][1];    // ridge points are 5 px apart, from x = -5

  /* one pine as a path: tiers of drooping branches, each a little different, narrowing to a leader at the top */
  function pine(x, base, H, half, seed) {
    const R = K.rnd(seed), n = Math.max(6, Math.min(13, Math.round(H / 17))), step = .9 / n;
    const side = (s) => {
      const out = [];
      for (let i = 0; i < n; i += 1) {
        const t = i / n, y = base - H * (.08 + .9 * t), r = half * Math.pow(1 - t, .82) * (.78 + R() * .42) + H * .008;
        out.push({ tip: [x + s * r, y + H * step * (.15 + R() * .3)], mid: [x + s * r * .66, y - H * step * .08], in: [x + s * r * (.24 + R() * .12), y - H * step * .72] });
      }
      return out;
    };
    const L = side(-1), Rt = side(1), P = (p) => F(p[0]) + ' ' + F(p[1]);
    let d = `M${F(x - H * .012)} ${F(base)}L${F(x - H * .012)} ${F(base - H * .07)}`;
    L.forEach((b) => { d += `L${P(b.tip)}Q${P(b.mid)} ${P(b.in)}`; });
    d += `L${F(x)} ${F(base - H)}`;
    let right = '';
    for (let i = n - 1; i >= 0; i -= 1) right += `L${P(Rt[i].in)}Q${P(Rt[i].mid)} ${P(Rt[i].tip)}`;
    let left = `M${F(x)} ${F(base - H)}`;
    for (let i = n - 1; i >= 0; i -= 1) left += `L${P(L[i].in)}Q${P(L[i].mid)} ${P(L[i].tip)}`;
    const lit = `M${F(x)} ${F(base - H)}` + right;                                            // the right-hand edge
    return { d: d + right + `L${F(x + H * .012)} ${F(base - H * .07)}L${F(x + H * .012)} ${F(base)}Z`, lit, litL: left };
  }

  function build(w, h) {
    const wide = w > h * 1.15, u = K.unit(w, h), P = K.pal, day = K.isDay();
    const s = h / (wide ? 540 : 520);                                                          // size of things in the picture
    const hy = h * (wide ? .55 : .49);                                                         // foot of the mountains
    const cx = w * (wide ? SET.cabinWide : SET.cabinPhone), cy = h * (wide ? .80 : .765);      // cabin: middle and ground
    const cs = s * (wide ? 1.34 : 1.24);
    /* the two mountain lines come first: the dawn sun rises out of the farther one */
    const m1 = K.ridge(w, hy - h * (wide ? .085 : .09), h * .085, 62, { sharp: .75, rough: .12 });
    const m2 = K.ridge(w, hy - h * .005, h * .055, 27, { sharp: .5, rough: .11 });
    const lx = w * (wide ? .79 : .76), sr = (wide ? 30 : 25) * s;
    const sun = day ? { x: lx, y: at(m1, lx) - sr * .42, r: sr } : { x: lx, y: h * (wide ? .17 : .13), r: sr * .78 };
    const warm = K.mix(P.accent, P.light, day ? .3 : .75);
    const sunSide = (t, x) => (x < lx ? t.lit : t.litL);
    const mistC = day ? K.mix(P.horizon, P.light, .42) : K.mix(P.horizon, P.light, .2);
    const L = [];

    /* sky: many thin bands, so dawn turns from blue to peach without steps that shout */
    let sky = '';
    const top = hy + 30 * s, NB = 22;
    for (let i = 0; i < NB; i += 1) {
      const t = i / (NB - 1);
      sky += K.rect(0, top * Math.pow(i / NB, .9), w, top * (Math.pow((i + 1) / NB, .9) - Math.pow(i / NB, .9)) + 1, K.mix(P.sky, P.horizon, Math.pow(t, 1.35)));
    }
    sky += K.rect(0, top, w, h - top, P.horizon);
    sky += K.stars(K.rnd(5), w, hy, wide ? 70 : 40, { x: sun.x, y: sun.y, r: sun.r * 3 }, u);
    L.push({ cls: 'sky', inner: sky });

    /* the light: a low sun at dawn, a moon at night, and a few long clouds */
    let orb = '';
    for (let i = 8; i >= 1; i -= 1) orb += K.circ(sun.x, sun.y, sun.r * (1 + i * (day ? .42 : .28)), P.light, `opacity="${day ? .045 : .016}"`);
    orb += day ? K.circ(sun.x, sun.y, sun.r, P.light) : K.moon(sun.x, sun.y, sun.r * .8);
    const CR = K.rnd(8), cloudC = day ? K.mix(P.horizon, P.light, .3) : K.mix(P.sky, P.horizon, .62);
    const lens = (x, y, l, t, op) => K.fillP(`M${F(x - l / 2)} ${F(y)}C${F(x - l * .2)} ${F(y - t * .5)} ${F(x - l * .05)} ${F(y - t * 1.7)} ${F(x + l * .14)} ${F(y - t)}S${F(x + l * .4)} ${F(y - t * .2)} ${F(x + l / 2)} ${F(y)}Z`, cloudC, `opacity="${op}"`);
    [[.57, .175, 190], [.90, .27, 160], [.36, .365, 130]].forEach(([fx, fy, len]) => {
      const x = fx * w, y = fy * h, l = len * s * (wide ? 1 : .75), t = (6 + CR() * 3) * s;
      orb += lens(x, y, l, t, day ? .8 : .45) + lens(x + l * .22, y + 8 * s, l * .62, t * .7, day ? .5 : .28);
    });
    L.push({ cls: 'light', inner: orb });

    /* the mountains, far away and pale */
    L.push({ cls: 'peaks', inner: K.fillRidge(m1, h, K.mix(P.far, P.horizon, .42)) + K.rims(m1, sun, u, { reach: sun.r * 7 })
      + K.fillRidge(m2, h, K.mix(P.far, P.horizon, .14)) });

    /* mist: stacked thin washes with wavy edges, so it has no hard border */
    const mist = (y, depth, seed, strength) => {
      const R = K.rnd(seed), a = R() * 6, b = R() * 6, amount = SET.mist;
      let out = '';
      if (!amount) return out;
      for (let k = 0; k < 7; k += 1) {
        const lift = depth * s * (1 - k * .15) * (.55 + .45 * amount);
        let d = `M-5 ${F(h)}`;
        for (let x = -5; x <= w + 15; x += 14) d += `L${F(x)} ${F(y - lift + (Math.sin(x / (110 * s) + a + k * .35) * 7 + Math.sin(x / (47 * s) + b - k * .5) * 3) * s)}`;
        out += K.fillP(d + `L${F(w + 15)} ${F(h)}Z`, mistC, `opacity="${F(Math.min(.3, strength * amount) * 100) / 100}"`);
      }
      return out;
    };

    /* long wisps of mist that lie over the ground: nested lens shapes, so the edges stay soft */
    const wisps = (list) => {
      let out = '';
      if (!SET.mist) return out;
      list.forEach(([fx, y, len, t]) => {
        for (let k = 0; k < 5; k += 1) {
          const l = len * s * (1 - k * .14) * (.7 + .3 * SET.mist), th = t * s * (1 - k * .16) * SET.mist, x = fx * w;
          out += K.fillP(`M${F(x - l / 2)} ${F(y)}C${F(x - l * .25)} ${F(y - th * 1.3)} ${F(x + l * .2)} ${F(y - th * .7)} ${F(x + l / 2)} ${F(y)}C${F(x + l * .2)} ${F(y + th * .8)} ${F(x - l * .25)} ${F(y + th * .5)} ${F(x - l / 2)} ${F(y)}Z`, mistC, `opacity="${F(Math.min(.16, .07 * SET.mist) * 100) / 100}"`);
        }
      });
      return out;
    };

    /* a row of pines standing on its own ground line; the ground is painted over their feet */
    const row = (o) => {
      const g = K.ridge(w, o.y, o.amp, o.seed, { rough: .06 });
      let out = '';
      const gap = o.gap * s, R = K.rnd(o.seed + 100), A = K.rnd(o.seed + 200);
      for (let x = -gap; x < w + gap; x += gap) {
        const px = x + (R() - .5) * gap * .9;
        const big = .55 + R() * .6 + (R() < .12 ? .25 : 0), seed = Math.floor(R() * 1e6), slim = R();
        const turned = A() < SET.autumn, gold = A() < .6;
        let H = o.H * s * big * (.82 + .3 * Math.sin(px / (61 * s) + o.seed) * Math.sin(px / (143 * s) + 2));
        let wid = .19 + slim * .06;
        if (o.stands) {                                                                       // groups of trees with low gaps between
          const g1 = Math.sin(px / (37 * s) + o.seed * 1.7) + Math.sin(px / (89 * s) + o.seed * .9) * .8 + Math.sin(px / (19 * s) + o.seed) * .35;
          H *= Math.max(.42, Math.min(1.42, .9 + g1 * .34 * o.stands));
          wid = slim < .3 ? .13 + slim * .1 : .17 + slim * .12;                                // some narrow spires, some broad trees
          if (g1 < -1.05 && big < .95) continue;
        }
        const near = o.clear ? Math.abs(px - cx) / (o.clear * cs) : 1;                        // the clearing round the cabin
        if (near < 1) { if (near < .55) continue; H *= .45 + .55 * (near - .55) / .45; }
        const leaf = gold ? P.accent : K.mix(P.accent, P.ink, .4);
        const fill = turned ? K.mix(leaf, o.fill, day ? o.haze : .55 + o.haze * .4) : o.fill;    // gold is dim by moonlight
        const base = at(g, px) + 5 * s;
        const t = pine(px, base, H, H * wid, seed);
        out += K.fillP(t.d, fill);
        const close = Math.max(.25, 1 - Math.abs(px - lx) / (w * .6));                         // strongest near the sun
        if (o.glow && day) out += K.strokeP(sunSide(t, px), warm, Math.max(.8, u) * 1.2, `stroke-opacity="${F(o.glow * close * 100) / 100}"`);
        else if (o.rim) out += K.strokeP(sunSide(t, px), P.light, Math.max(.8, u), `stroke-opacity="${o.rim}"`);
      }
      return out + K.fillRidge(g, h, o.ground || o.fill);
    };

    const c1 = K.mix(P.far, P.near, .12), c2 = K.mix(P.far, P.near, .38), c3 = K.mix(P.far, P.near, .68), c4 = K.mix(P.near, P.ground, .25);
    L.push({ cls: 'mist m0', inner: mist(hy + 8 * s, 34, 41, .07) });
    L.push({ cls: 'trees far', inner: row({ y: hy + h * .035, amp: h * .025, seed: 3, gap: 9, H: 34, fill: c1, haze: .62, stands: 1, glow: .35 }) });
    L.push({ cls: 'mist m1', inner: mist(hy + h * .09, 36, 17, .085) });
    L.push({ cls: 'trees mid', inner: row({ y: hy + h * .105, amp: h * .026, seed: 14, gap: 16, H: 62, fill: c2, haze: .48, stands: .85, glow: .45 }) });
    L.push({ cls: 'mist m2', inner: mist(hy + h * .165, 44, 23, .085) });
    L.push({ cls: 'trees close', inner: row({ y: hy + h * (wide ? .20 : .215), amp: h * .02, seed: 29, gap: 27, H: wide ? 108 : 100, fill: c3, haze: .34, rim: .2, glow: .6, clear: 92, ground: K.mix(c3, P.far, .6) }) });
    L.push({ cls: 'mist m3', inner: mist(cy - 22 * s, 30, 31, .075) });

    /* the clearing: a meadow in three tones, pale with haze at the back, and a low rise the cabin stands on */
    const floor = [];
    for (let x = -5; x <= w + 10; x += 5) floor.push([x, cy + 5 * s - 9 * s * Math.exp(-Math.pow((x - cx) / (150 * s), 2)) + Math.sin(x / (90 * s)) * 3 * s]);
    const grass = K.mix(K.mix(c4, P.far, day ? .3 : .12), K.mix(P.accent, P.ink, .5), Math.min(1, SET.autumn * (day ? 1.4 : .7)));
    const nightLand = () => {
    let old = K.fillRidge(floor, h, grass);
    [[.075, .28, 5], [.14, .6, 9]].forEach(([drop, deep, seed]) => {
      const fold = K.ridge(w, cy + h * drop, h * .014, seed, { rough: .07 });
      old += K.fillRidge(fold, h, K.mix(grass, P.ground, deep)) + K.strokeP(K.pts(fold), P.light, Math.max(.8, u), `stroke-opacity="${day ? .16 : .1}"`);
    });
        const doorX = cx - 17 * cs, foot = at(floor, doorX);
    const bend = wide ? -1 : -.6;
    const track = (k) => K.fillP(`M${F(doorX - 6 * cs * k)} ${F(foot)}C${F(doorX - 10 * cs)} ${F(foot + 30 * s)} ${F(doorX + (50 * bend - 20 * k) * s)} ${F(h - 60 * s)} ${F(doorX + (40 * bend - 46 * k) * s)} ${F(h + 5)}L${F(doorX + (40 * bend + 46 * k) * s)} ${F(h + 5)}C${F(doorX + (50 * bend + 24 * k) * s)} ${F(h - 60 * s)} ${F(doorX + 14 * cs * k)} ${F(foot + 28 * s)} ${F(doorX + 6 * cs * k)} ${F(foot)}Z`, K.mix(grass, P.horizon, day ? .34 : .16), 'opacity=".6"');
    old += track(1) + track(.6);
    /* tufts of dry grass catch the light */
    const R = K.rnd(33);
    let marks = '';
    for (let i = 0; i < (wide ? 70 : 34); i += 1) {
      const x = R() * w, y = cy + 14 * s + R() * (h - cy - 30 * s), t = (2.5 + (y - cy) * .045) * (.6 + R() * .6);
      if (Math.abs(x - cx) < 80 * cs && y < cy + 45 * s) continue;
      marks += `M${F(x - t * .6)} ${F(y - t * .7)}L${F(x)} ${F(y)}L${F(x + t * .1)} ${F(y - t)}M${F(x)} ${F(y)}L${F(x + t * .7)} ${F(y - t * .6)}`;
    }
    old += K.strokeP(marks, K.mix(grass, P.ground, .7), Math.max(.8, u), 'stroke-opacity=".8"');
      return old;
    };
    const far = K.mix(grass, P.horizon, day ? .2 : .1), near = K.mix(grass, P.ground, .72);
    /* a soft strip of light under a crest, strongest below the sun */
    const crest = (line, thick, strength, seed) => {
      let out = '';
      for (let k = 0; k < 8; k += 1) {
        const low = line.map(([x, y]) => [x, y + thick * s * (1 - k * .115) * (.12 + Math.exp(-Math.pow((x - lx) / (w * .34), 2))) * (.85 + .15 * Math.sin(x / (53 * s) + seed + k))]);
        out += K.fillP('M' + line.map((p) => F(p[0]) + ' ' + F(p[1])).join('L') + 'L' + low.reverse().map((p) => F(p[0]) + ' ' + F(p[1])).join('L') + 'Z', warm, `opacity="${F(strength * 55) / 100}"`);
      }
      return out;
    };
    let land = K.fillRidge(floor, h, far) + crest(floor, 17, .085, 1);
    /* each fold tilts its own way, so the ground rolls instead of lying in level bands */
    [[.038, .16, 11, .006, .03], [.085, .46, 5, .012, -.05], [.14, .95, 9, .016, .065]].forEach(([drop, deep, seed, amp, tilt], i) => {
      const fold = K.ridge(w, cy + h * drop, h * amp, seed, { rough: .05 }).map(([x, y]) => [x, y + h * tilt * (x / w - .5) + Math.sin(x / (w * (.11 + i * .03)) + seed) * h * .011]);
      land += K.fillRidge(fold, h, K.mix(far, near, deep)) + crest(fold, 24 - i * 4, .075 - i * .012, seed);
      /* only the stretch of the crest that looks at the sun is drawn */
      const lit = fold.filter(([x]) => Math.abs(x - lx) < w * (.3 - i * .05));
      if (day && lit.length > 2) land += K.strokeP(K.pts(lit), warm, Math.max(.8, u), `stroke-opacity="${.3 - i * .06}"`);
    });
    /* the cabin's long shadow, thrown toward the viewer by the low sun behind */
    const sh = at(floor, cx) + 3 * s;
    land += K.fillP(`M${F(cx - 80 * cs)} ${F(sh)}L${F(cx + 50 * cs)} ${F(sh)}L${F(cx - 10 * cs)} ${F(sh + 30 * s)}L${F(cx - 132 * cs)} ${F(sh + 25 * s)}Z`, P.ground, `opacity="${day ? .2 : .24}"`);
    const doorX = cx - 17 * cs, foot = at(floor, doorX);
    const bend = wide ? -1 : -.6;
    const path = (k) => K.fillP(`M${F(doorX - 6 * cs * k)} ${F(foot)}C${F(doorX - 10 * cs)} ${F(foot + 30 * s)} ${F(doorX + (50 * bend - 20 * k) * s)} ${F(h - 60 * s)} ${F(doorX + (40 * bend - 46 * k) * s)} ${F(h + 5)}L${F(doorX + (40 * bend + 46 * k) * s)} ${F(h + 5)}C${F(doorX + (50 * bend + 24 * k) * s)} ${F(h - 60 * s)} ${F(doorX + 14 * cs * k)} ${F(foot + 28 * s)} ${F(doorX + 6 * cs * k)} ${F(foot)}Z`, K.mix(grass, P.horizon, day ? .34 : .16), 'opacity=".6"');
    land += path(1) + path(.6);
    /* dry grass in clumps, small far off and taller close by; a few tips catch the sun */
    const M = K.rnd(33);
    let blades = '', tips = '';
    for (let i = 0; i < (wide ? 46 : 22); i += 1) {
      const x = M() * w, y = cy + 12 * s + Math.pow(M(), .75) * (h - cy - 28 * s), t = (3 + (y - cy) * .085) * (.7 + M() * .55);
      if (Math.abs(x - cx) < 90 * cs && y < cy + 50 * s) continue;
      [-.95, -.55, -.18, .2, .6, 1].forEach((k) => {
        const l = t * (1.15 - Math.abs(k) * .5) * (.8 + M() * .4), tx = x + k * t * .8, ty = y - l;
        blades += `M${F(x + k * t * .22 - t * .1)} ${F(y)}Q${F(x + k * t * .3)} ${F(y - l * .7)} ${F(tx)} ${F(ty)}Q${F(x + k * t * .42)} ${F(y - l * .55)} ${F(x + k * t * .22 + t * .1)} ${F(y)}Z`;
        if (k > 0 && k < .9 && x < lx + w * .08) tips += `M${F(x + k * t * .5)} ${F(y - l * .72)}L${F(tx)} ${F(ty)}`;
      });
    }
    land += K.fillP(blades, K.mix(grass, P.ground, .66)) + K.strokeP(tips, warm, Math.max(.8, u), 'stroke-opacity=".3"');
    if (!day) land = nightLand();                                                             // by moonlight the plainer meadow reads better
    L.push({ cls: 'clearing', inner: land });
    L.push({ cls: 'mist m4', inner: wisps([[.22, cy - 3 * s, 420, 15], [.50, cy - 14 * s, 300, 13], [.80, cy + 1 * s, 380, 15]]) });

    /* the cabin: a long log wall in shade, a gable end that faces the light, a chimney, one lit window */
    const X = (v) => F(cx + v * cs), Y = (v) => F(foot + 2 * s + v * cs);
    const poly = (a, fill, ex) => K.fillP('M' + a.map(([x, y]) => X(x) + ' ' + Y(y)).join('L') + 'Z', fill, ex);
    const line = (a, col, sw, ex) => K.strokeP('M' + a.map(([x, y]) => X(x) + ' ' + Y(y)).join('L'), col, sw * cs, ex);
    const wall = K.mix(P.ink, P.accent, day ? .14 : .07), face = K.mix(P.ink, P.accent, day ? .25 : .12);
    const roof = K.mix(P.ink, P.far, .18), eave = K.mix(P.ink, P.horizon, .5);
    /* the grove: a few pines just behind the cabin, so it is tucked in; they go where the cabin goes */
    const GA = K.rnd(52);
    let grove = '';
    [[-92, 92, 1], [-70, 128, 2], [-51, 80, 3], [62, 106, 4], [84, 74, 5]].forEach(([dx, H, seed]) => {
      const gx = cx + dx * cs, t = pine(gx, at(floor, gx) + 3 * s, H * cs, H * cs * .22, seed * 313);
      const fill = GA() < SET.autumn * .5 ? K.mix(P.accent, c4, day ? .5 : .72) : K.mix(c3, c4, .75);
      grove += K.fillP(t.d, fill) + K.strokeP(sunSide(t, gx), day ? warm : P.light, Math.max(.8, u), `stroke-opacity="${day ? .5 : .22}"`);
    });
    L.push({ cls: 'grove', inner: grove });
    let cab = K.ell(cx - 2 * cs, foot + 2 * s, 64 * cs, 6 * cs, P.ink, 'opacity=".55"');
    cab += poly([[-52, 0], [2, 0], [2, -31], [-52, -31]], wall);                                // long wall
    cab += poly([[2, 0], [50, 0], [50, -31], [26, -57], [2, -31]], face);                       // gable end
    for (let i = 1; i < 6; i += 1) cab += line([[-52, -i * 5.3], [2, -i * 5.3], [50, -i * 5.3]], P.ink, .9, 'stroke-opacity=".5"');
    cab += poly([[-31, -46], [-22, -46], [-22, -68], [-31, -68]], K.mix(P.ink, P.far, .3)) + poly([[-33, -68], [-20, -68], [-20, -72], [-33, -72]], roof);
    cab += poly([[-59, -28], [-34, -59], [26, -59], [-2, -28]], roof);                           // roof over the long wall
    cab += line([[-2, -28], [26, -58], [54, -28]], roof, 5.5);                                  // roof edge on the gable
    cab += line([[-34, -59], [26, -59], [55.5, -29.5]], eave, 1.2) + line([[-59, -28], [-2, -28]], eave, 1, 'stroke-opacity=".6"');
    cab += line([[50, -31], [50, 0]], P.light, .8, 'stroke-opacity=".35"');
    const frame = K.mix(P.horizon, P.ink, day ? .3 : .66), plank = K.mix(P.accent, P.ink, day ? .46 : .7);
    cab += poly([[-25.5, 0], [-8.5, 0], [-8.5, -26], [-25.5, -26]], frame) + poly([[-23, 0], [-11, 0], [-11, -23.5], [-23, -23.5]], plank)
      + line([[-19, -23], [-19, 0]], P.ink, .9, 'stroke-opacity=".6"') + line([[-15, -23], [-15, 0]], P.ink, .9, 'stroke-opacity=".6"')
      + K.circ(cx - 13.2 * cs, foot + 2 * s - 11 * cs, 1.3 * cs, K.mix(P.accent, P.light, .5))
      + poly([[-28, 0], [-6, 0], [-5, 3.4], [-29, 3.4]], K.mix(frame, P.ink, .25));
    /* the window and its light: many faint ovals, so the glow fades with no edge */
    const wx = cx + 26 * cs, wy = foot + 2 * s - 18 * cs;
    for (let i = 10; i >= 1; i -= 1) cab += K.ell(wx, wy, (9 + i * 3.4) * cs, (9 + i * 2.6) * cs, P.accent, `opacity="${day ? .022 : .019}"`);
    cab += poly([[17, -27], [35, -27], [35, -10], [17, -10]], P.ink) + poly([[18.6, -25.4], [33.4, -25.4], [33.4, -11.6], [18.6, -11.6]], P.accent)
      + poly([[21, -23], [31, -23], [31, -14], [21, -14]], K.mix(P.accent, P.light, .55)) + line([[26, -25.4], [26, -11.6]], P.ink, 1.5) + line([[18.6, -18.5], [33.4, -18.5]], P.ink, 1.5)
      + line([[15.5, -9.5], [36.5, -9.5]], eave, 1.8);
    for (let i = 3; i >= 1; i -= 1) cab += poly([[17, 1], [35, 1], [38 + i * 8, 9 + i * 5], [12 - i * 6, 9 + i * 5]], P.accent, `opacity="${day ? .07 : .09}"`);   // light on the ground
    /* the woodpile stands clear of the wall end, so its pale log ends show against the dark trees */
    const bark = K.mix(P.ink, P.accent, day ? .3 : .12), end = day ? K.mix(K.mix(P.accent, P.horizon, .7), P.ink, .2) : K.mix(K.mix(P.accent, P.light, .55), P.ink, .6);
    cab += K.ell(cx - 66 * cs, foot + 3 * s, 19 * cs, 3 * cs, P.ink, 'opacity=".5"');
    const LR = K.rnd(61);
    [[-78, -3.6], [-70, -3.6], [-62, -3.6], [-54, -3.6], [-74, -10.4], [-66, -10.4], [-58, -10.4], [-77, -16.6], [-69, -17], [-61, -16.8], [-53.5, -13]].forEach(([x, y]) => {
      const turn = LR() * 6.28, n = 5 + Math.floor(LR() * 3), tone = LR();
      const ring = (r, dx, dy) => Array.from({ length: n }, (_, k) => [x + dx + Math.cos(turn + k * 6.283 / n) * r * (.88 + .24 * ((k * 7) % 3) / 3), y + dy + Math.sin(turn + k * 6.283 / n) * r * .92]);
      const grain = K.mix(end, bark, tone * .42);
      cab += poly(ring(4.4, 0, 0), bark) + poly(ring(3.2, .25, -.2), grain) + line([[x + .25, y - .2], [x + .25 + Math.cos(turn) * 3, y - .2 + Math.sin(turn) * 2.8]], bark, .8);
    });
    cab += poly([[-85, -21], [-46, -24.5], [-46, -21.5], [-85, -18]], K.mix(P.ink, P.far, .22)) + line([[-85, -21], [-46, -24.5]], eave, .9, 'stroke-opacity=".7"');
    cab += line([[-83.5, 1], [-83.5, -19]], bark, 2.4) + line([[-48.5, 1], [-48.5, -22]], bark, 2.4);
    const SR = K.rnd(4);
    for (let i = 0; i < 30; i += 1) {
      const t = i / 29;
      cab += K.ell(cx + (-26.5 - 30 * t * t + Math.sin(t * 9) * 3 + SR() * 2) * cs, foot + 2 * s + (-75 - 58 * t) * cs, (2.5 + 8 * t) * cs, (2.5 + 4.5 * t) * cs, mistC, `opacity="${F((day ? .2 : .11) * (1 - t * .85) * 100) / 100}"`);
    }
    L.push({ cls: 'cabin', inner: cab });

    /* near ground and the tall pines that frame the view; they stay put whatever the settings say */
    const bank = [];
    for (let x = -5; x <= w + 10; x += 5) bank.push([x, h - (wide ? 24 : 20) * s - Math.pow(Math.abs(x / w - .5) * 2, 3) * (wide ? 58 : 44) * s + Math.sin(x / (37 * s)) * 4 * s + Math.sin(x / (13 * s)) * 1.6 * s]);
    let front = '';
    const tall = wide
      ? [[.005, 300, 1], [.075, 225, 2], [.135, 128, 3], [.185, 66, 4], [.995, 345, 5], [.93, 230, 6], [.875, 118, 7]]
      : [[-.01, 250, 1], [.085, 150, 2], [.165, 72, 3], [1.01, 282, 5], [.915, 160, 6]];
    const dark = K.mix(P.ground, P.ink, .35);
    tall.forEach(([fx, H, seed]) => {
      const x = fx * w;
      const t = pine(x, at(bank, x) + 10 * s, H * s, H * s * .2, seed * 991);
      front += K.fillP(t.d, dark) + K.strokeP(sunSide(t, x), day ? warm : P.light, 1.1 * Math.max(.8, u), `stroke-opacity="${day ? .26 : .24}"`);
    });
    front += K.fillRidge(bank, h + 2, dark) + (day ? K.strokeP(K.pts(bank), warm, Math.max(.8, u), 'stroke-opacity=".2"') : '');
    const G = K.rnd(19);
    let tufts = '';
    for (let i = 0; i < (wide ? 90 : 44); i += 1) {
      const x = G() * w, y = at(bank, x) + 3 * s, th = (4 + G() * 9) * s;
      tufts += `M${F(x - 3 * s)} ${F(y)}L${F(x - 1 * s)} ${F(y - th * .7)}L${F(x)} ${F(y)}L${F(x + 2 * s)} ${F(y - th)}L${F(x + 3.5 * s)} ${F(y)}Z`;
    }
    L.push({ cls: 'front', inner: front + K.fillP(tufts, dark) });

    return { layers: L, boxes: { subject: [cx - 85 * cs, foot - 72 * cs, 140 * cs, 76 * cs], avoid: [[0, 0, w * .02, h * .3]] } };
  }

  Scenes.register('forest', { build, palette });
})();
