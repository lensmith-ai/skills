/* Stage: scale. Three plates: threelines, harborrings, beacons. */
(function (S) {
 'use strict';
 const K = S.kit, C = K.C, F = K.F;
 const { rect, circ, ell, fillP, strokeP, pts, lerp } = K;
 const poly = (a, fill, ex) => fillP(pts(a, true), fill, ex || '');
 const line = (a, stroke, sw, ex) => strokeP(pts(a), stroke, sw, ex || '');
 const mx = (a, b) => Math.max(a, b);
 const pl = (a, sw, op) => strokeP(pts(a), '#fff', sw, `stroke-opacity="${op}"`);

 /* ================= PLATE 1: threelines (one-point perspective down three tracks into a low sun) ================= */
 function threelines(w, h) {
  const wide = w >= 760, u = K.unit(w, h), R = K.rnd(47);
  const hy = Math.round(h * (wide ? .405 : .44)), vx = Math.round(wide ? w * .69 : w * .5);
  const s = wide ? h / 680 : Math.pow(Math.min(1, h / 490), .8);
  const Fz = 1104 * s, E = 1.5;
  const P = (X, Y, Z) => { const k = Fz / Z; return [vx + X * k, hy + (E - Y) * k]; };
  const T = wide ? { l: -5.5, p0: -.95, p1: 1.3, c: 2.9, f: 5.7, pl: -12, pr: 9.5 } : { l: -4, p0: -2.6, p1: 1.7, c: 2.6, f: 5.2, pl: -9, pr: 9.5 };
  const sr = Math.min(w * .12, h * .105), sx = vx, sy = hy - sr * .12, sun = { x: sx, y: sy, r: sr };
  const gh = h - hy, L = [];
  const wallQ = (X, z0, z1, y0, y1) => [P(X, y0, z0), P(X, y0, z1), P(X, y1, z1), P(X, y1, z0)];
  const topQ = (X0, X1, Y, z0, z1) => [P(X0, Y, z0), P(X1, Y, z0), P(X1, Y, z1), P(X0, Y, z1)];
  const PALE = '#fff';

  L.push({ cls: 'sky', inner: K.skyBands(w, hy * 1.02, [1.6, 1.3, 1.05, .9, .8, .75, .7]) + K.stars(R, w, hy, wide ? 70 : 34, { x: sx, y: sy, r: sr * 1.9 }, u)
   + K.birds(wide ? [[w * .3, hy * .5, 1], [w * .34, hy * .43, 0], [w * .27, hy * .6, 0]] : [[w * .2, hy * .45, 1], [w * .27, hy * .38, 0]], u) });
  L.push({ cls: 'sun', inner: K.glow(sx, sy, sr, .8, 1) + K.streaks(R, w, hy, sx, sr, u, 7, w * .8) + K.sunDiscs(sx, sy, sr, u) });

  /* far hills, the lit plain, a water tower */
  const far = K.ridge(w, hy - 4 * u, 22 * u, 91, { sharp: .45, rough: .05, dip: { x: sx, w: sr * 1.6, d: sr * .7 } });
  const far2 = K.ridge(w, hy + 1 * u, 9 * u, 12, { rough: .04, dip: { x: sx, w: sr * 1.3, d: sr * .35 } });
  let land = K.fillRidge(far, h, wide ? '#344151' : '#0f151e') + K.rims(far, sun, u, { reach: sr * 3.4 }) + K.strata(far, [5, 10], u, .06);
  land += K.fillRidge(far2, h, wide ? '#2b3644' : '#0c1017') + K.rims(far2, sun, u, { reach: sr * 3 });
  [[0, .05, '#3a260e'], [.05, .12, '#2a1c0c'], [.12, .22, '#1d1509'], [.22, .36, '#141109'], [.36, 1, wide ? '#252e3a' : C.n1]].forEach(([a, b, c]) => { land += rect(0, hy + gh * a, w, gh * (b - a) + 1, c); });
  /* three nested wedges of warm light on the plain, apex at the sun */
  [[.34, '#1d1509'], [.21, '#2a1c0c'], [.1, '#3a260e']].forEach(([k, c]) => { land += poly([[vx, hy], [vx - w * k * 1.1, h], [vx + w * k * 1.1, h]], c, 'opacity=".7"'); });
  /* hairline rows across the plain, scrub, two far pylons */
  {
   let cl = '';
   for (let k = 1; k <= 14; k += 1) {
    const sy2 = Math.pow(k / 14, 1.8), y = hy + 6 * u + (gh - 6 * u) * sy2, ph = R() * 6;
    let d = `M0 ${F(y)}`;
    for (let x = 0; x <= w; x += w / 14) d += `L${F(x)} ${F(y + Math.sin(x / w * 6.283 * 1.4 + ph) * (.6 + sy2 * 3) * u)}`;
    cl += d;
   }
   land += strokeP(cl, PALE, .7, 'stroke-opacity=".055"');
   for (let i = 0; i < (wide ? 46 : 26); i += 1) {
    const Z = 60 + R() * 380, X = (R() - .5) * (wide ? 90 : 40), b = P(X, 0, Z), kk = Fz / Z, sc = (.7 + R() * .8) * kk;
    if (b[0] < -10 || b[0] > w + 10) continue;
    land += `<ellipse cx="${F(b[0])}" cy="${F(b[1] - sc * .12)}" rx="${F(sc * .5)}" ry="${F(sc * .22)}" fill="#0b0e13" opacity=".9"/>`;
   }
   [[wide ? .28 : .16, 26], [wide ? .33 : .27, 16]].forEach(([fx, hh]) => { land += K.pylon(w * fx, hy + 4 * u, hh * u * 1.7, PALE, .5); });
  }
  { // water tower
   const Z = wide ? 110 : 115, X = wide ? 13 : 9, b = P(X, 0, Z), kk = Fz / Z * 1.25;
   const leg = (d) => strokeP(`M${F(b[0] + d * .5 * kk)} ${F(b[1])}L${F(b[0] + d * .36 * kk)} ${F(b[1] - 3.3 * kk)}`, PALE, mx(.7, kk * .05), 'stroke-opacity=".55"');
   let g = leg(-1) + leg(1) + strokeP(`M${F(b[0] - .46 * kk)} ${F(b[1] - 1.1 * kk)}L${F(b[0] + .4 * kk)} ${F(b[1] - 2.2 * kk)}M${F(b[0] + .46 * kk)} ${F(b[1] - 1.1 * kk)}L${F(b[0] - .4 * kk)} ${F(b[1] - 2.2 * kk)}`, PALE, .7, 'stroke-opacity=".35"');
   g += rect(b[0] - .62 * kk, b[1] - 4.5 * kk, 1.24 * kk, 1.2 * kk, '#10161f') + poly([[b[0] - .7 * kk, b[1] - 4.5 * kk], [b[0], b[1] - 5.2 * kk], [b[0] + .7 * kk, b[1] - 4.5 * kk]], '#10161f');
   g += strokeP(`M${F(b[0] - .62 * kk)} ${F(b[1] - 3.3 * kk)}V${F(b[1] - 4.5 * kk)}L${F(b[0])} ${F(b[1] - 5.2 * kk)}`, C.a2, mx(.8, kk * .05), 'stroke-opacity=".85"');
   g += strokeP(`M${F(b[0] - .62 * kk)} ${F(b[1] - 3.9 * kk)}H${F(b[0] + .62 * kk)}`, PALE, .6, 'stroke-opacity=".25"');
   land += g;
  }
  L.push({ cls: 'land', inner: land });

  /* track bed, sleepers, rails: pale near, amber as they run into the sun */
  const trackX = [T.l, T.c, T.f];
  let bed = '', ties = '', rl = '';
  const Zn = 3.2, Zf = 520;
  trackX.forEach((xt) => {
   bed += poly([P(xt - 1.15, 0, Zn), P(xt + 1.15, 0, Zn), P(xt + 1.15, 0, Zf), P(xt - 1.15, 0, Zf)], '#161e2a');
   bed += poly([P(xt - .8, 0, Zn), P(xt + .8, 0, Zn), P(xt + .8, 0, Zf), P(xt - .8, 0, Zf)], '#1d2634');
   for (let Z = 4; Z < 400; Z += mx(.6, 2.2 * Z * Z / Fz)) {
    const a = P(xt - .8, 0, Z), b = P(xt + .8, 0, Z), k = Fz / Z;
    ties += `M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}`;
   }
   [[-.3, 1], [.3, 1]].forEach(([dx]) => {
    [[Zn, 60, PALE, .5], [60, 130, C.a3, .85], [130, 260, C.a2, .95], [260, Zf, C.a1, 1]].forEach(([za, zb, col, op]) => {
     const a = P(xt + dx, 0, za), b = P(xt + dx, 0, zb);
     rl += strokeP(`M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}`, col, za < 60 ? 1.5 * mx(.8, u) : 1.2 * mx(.8, u), `stroke-opacity="${op}"`);
    });
   });
  });
  const ballast = bed + strokeP(ties, '#07090d', 1.5 * mx(.8, u), 'stroke-opacity=".75"');
  L.push({ cls: 'rails', inner: ballast + rl });

  /* line-side poles and wires */
  let pw = '';
  [T.pl, T.pr].forEach((X) => {
   let prev = null;
   for (let Z = wide ? 20 : 26; Z < 330; Z += wide ? 9 : 14) {
    const k = Fz / Z; if (k < .8) break;
    const b = P(X, 0, Z), t = P(X, 3.3, Z), a1 = P(X - .5, 3, Z), a2 = P(X + .5, 3, Z);
    const op = Math.min(.7, .2 + k * .012);
    pw += line([b, t], PALE, mx(.7, k * .05), `stroke-opacity="${F(op)}"`) + line([a1, a2], PALE, mx(.6, k * .03), `stroke-opacity="${F(op)}"`);
    if (prev) {
     pw += K.wire(prev[0][0], prev[0][1], a1[0], a1[1], mx(.5, k * .07), PALE, F(op * .7)) + K.wire(prev[1][0], prev[1][1], a2[0], a2[1], mx(.5, k * .07), PALE, F(op * .7)) + K.wire(prev[2][0], prev[2][1], t[0], t[1], mx(.5, k * .07), PALE, F(op * .6));
    }
    prev = [a1, a2, t];
   }
  });
  L.push({ cls: 'poles', inner: pw });

  /* the freight: twelve wagons from the near edge to the far plain */
  {
   const Xw = T.f - .6, z00 = wide ? 21 : 27, len = 3.4, gap = .35;
   let g = '', rim = '';
   for (let i = 0; i < 12; i += 1) {
    const z0 = z00 + i * (len + gap), z1 = z0 + len, hh = 1.05 + R() * .25, kind = i % 3;
    g += poly(wallQ(Xw, z0, z1, .2, hh), kind === 1 ? '#0f141c' : '#10161f');
    g += poly(topQ(Xw, Xw + 1.2, hh, z0, z1), '#1a2331');
    g += poly([P(Xw, .2, z0), P(Xw + 1.2, .2, z0), P(Xw + 1.2, hh, z0), P(Xw, hh, z0)], '#0b0e13');
    for (let j = 1; j < 5; j += 1) { const zz = z0 + len * j / 5; g += pl([P(Xw, .24, zz), P(Xw, hh - .04, zz)], .6, .08); }
    g += poly(wallQ(Xw, z0 + .35, z0 + .9, .02, .2), '#05070a', 'opacity=".9"') + poly(wallQ(Xw, z1 - .9, z1 - .35, .02, .2), '#05070a', 'opacity=".9"');
    rim += pl([P(Xw, .22, z0), P(Xw, hh, z0)], .8, .3);
    rim += line([P(Xw, hh, z0), P(Xw, hh, z1)], Fz / z0 < 24 ? C.a3 : PALE, mx(.8, u * .9), `stroke-opacity="${Fz / z0 < 24 ? .85 : .42}"`);
   }
   L.push({ cls: 'freight', inner: `<g class="fr" data-css="transform-origin:${F(vx)}px ${F(hy)}px">${g}${rim}</g>` });
  }

  /* the express: low, sharp-nosed, far down its line; hard streaks behind */
  {
   const Xw = T.l + .5, z0 = wide ? 42 : 29, z1 = z0 + (wide ? 27 : 25), hb = .74;
   const prof = [[z0, .2], [z0, .68], [z1 - 10, hb], [z1 - 5, .62], [z1 + .6, .3], [z1 + .3, .2]];
   let g = '', st = '';
   for (let i = 0; i < 14; i += 1) {
    const Xs = Xw - .15 - R() * .95, Ys = .22 + R() * .55, za = z0 - .5 + R() * 2.5, zb = za - (8 + R() * 20);
    const a = P(Xs, Ys, za), b = P(Xs, Ys, mx(zb, 9));
    st += strokeP(`M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}`, i % 4 === 0 ? C.a2 : PALE, (1 + R() * 1.3) * mx(.8, u), `stroke-opacity="${F(i % 4 === 0 ? .5 : .22 + R() * .22)}"`);
   }
   g += st;
   g += poly(topQ(Xw - 1, Xw, hb, z0, z1 - 7), '#222d3e');
   g += poly(prof.map(([z, y]) => P(Xw, y, z)), '#0f151e');
   g += poly([P(Xw - 1, .2, z0), P(Xw, .2, z0), P(Xw, .68, z0), P(Xw - 1, .68, z0)], '#0b0e13');
   g += poly([P(Xw - .75, .38, z0), P(Xw - .25, .38, z0), P(Xw - .25, .56, z0), P(Xw - .75, .56, z0)], '#05070a', 'stroke="#fff" stroke-opacity=".4" stroke-width=".7"');
   g += poly(wallQ(Xw, z0, z1 - 4, .2, .3), '#05070a');
   for (let j = 0; j < 12; j += 1) { const wa = z0 + 1 + j * 1.6; if (wa > z1 - 8) break; g += poly(wallQ(Xw, wa, wa + .9, .46, .6), PALE, 'opacity=".5"'); }
   g += poly([P(Xw, .46, z1 - 7), P(Xw, .6, z1 - 5), P(Xw, .62, z1 - 3.8), P(Xw, .46, z1 - 3.4)], PALE, 'opacity=".62"');
   g += line([P(Xw, .38, z0), P(Xw, .38, z1 - 3)], C.a3, mx(.8, u), 'stroke-opacity=".7"');
   g += pl(prof.slice(1, 5).map(([z, y]) => P(Xw, y, z)), 1.1 * mx(.8, u), .6);
   g += line(prof.slice(2, 5).map(([z, y]) => P(Xw, y, z)), C.a2, 1.1 * mx(.8, u), 'stroke-opacity=".8"');
   L.push({ cls: 'express', inner: `<g class="ex" data-css="transform-origin:${F(vx)}px ${F(hy)}px">${g}</g>` });
  }

  /* the centre train: four cars standing at the platform, windows lit */
  const Xt = T.c - .6, zs = wide ? 15 : 11, cl = 6, cg = .3;
  {
   let g = '', win = '';
   const zEnd = zs + 4 * (cl + cg) - cg;
   g += poly(topQ(Xt, Xt + 1.2, 1, zs, zEnd), '#222d3e');
   g += pl([P(Xt + 1.2, 1, zs), P(Xt + 1.2, 1, zEnd)], .8, .2);
   g += poly([P(Xt, .18, zs), P(Xt + 1.2, .18, zs), P(Xt + 1.2, 1, zs), P(Xt, 1, zs)], '#0e131b');
   g += poly([P(Xt + .3, .5, zs), P(Xt + .9, .5, zs), P(Xt + .9, .86, zs), P(Xt + .3, .86, zs)], '#0b0e13', 'stroke="#fff" stroke-opacity=".5" stroke-width=".8"');
   g += poly([P(Xt + .38, .56, zs), P(Xt + .82, .56, zs), P(Xt + .82, .8, zs), P(Xt + .38, .8, zs)], C.a2);
   g += circ(P(Xt + .15, .3, zs)[0], P(Xt + .15, .3, zs)[1], mx(1.2, Fz / zs * .035), C.a2) + circ(P(Xt + 1.05, .3, zs)[0], P(Xt + 1.05, .3, zs)[1], mx(1.2, Fz / zs * .035), C.a2);
   for (let i = 0; i < 4; i += 1) for (let j = 0; j < 2; j += 1) { const za = zs + i * (cl + cg) + 1.2 + j * 2.6; g += poly(topQ(Xt + .35, Xt + .85, 1.04, za, za + 1.1), '#2e3a4d') + pl([P(Xt + .35, 1.04, za), P(Xt + .85, 1.04, za)], .6, .3); }
   for (let i = 0; i < 4; i += 1) {
    const z0 = zs + i * (cl + cg), z1 = z0 + cl;
    g += poly(wallQ(Xt, z0, z1, .18, 1), '#151c29');
    g += poly(wallQ(Xt, z0, z1, .18, .34), '#0b0e13');
    g += poly(wallQ(Xt, z0, z1, .8, 1), '#1b2433');
    g += poly(wallQ(Xt, z0 + .1, z0 + .55, .34, .82), '#0e131b');
    g += poly(wallQ(Xt, z1 - .55, z1 - .1, .34, .82), '#0e131b');
    for (let j = 0; j < 5; j += 1) {
     const wa = z0 + .75 + j * 1.0;
     win += poly(wallQ(Xt, wa, wa + .72, .46, .74), C.a1) + poly(wallQ(Xt, wa, wa + .72, .46, .54), C.a2);
    }
    g += poly(wallQ(Xt, z0 + .5, z0 + 1.3, .02, .2), '#05070a') + poly(wallQ(Xt, z1 - 1.3, z1 - .5, .02, .2), '#05070a');
    g += line([P(Xt, 1, z0), P(Xt, 1, z1)], C.a2, mx(.9, u), 'stroke-opacity=".7"');
    g += pl([P(Xt, .18, z0), P(Xt, .18, z1)], .6, .18);
   }
   L.push({ cls: 'train', inner: `<g class="tr" data-css="transform-origin:${F(vx)}px ${F(hy)}px">${g}${win}</g>` });
  }

  /* the platform: a plank deck, an edge line, light thrown from the windows, a long shadow */
  const Zp0 = wide ? 5 : 4.6, Zp1 = 27, Yp = .35;
  const Lp = (X, Z) => P(X, Yp, Z);
  {
   let g = poly(topQ(T.p0, T.p1, Yp, Zp0, Zp1), '#171f2b');
   g += pl([P(T.p1, Yp, Zp0), P(T.p1, Yp, Zp1)], 1.2 * mx(.8, u), .6);
   g += pl([P(T.p0, Yp, Zp0), P(T.p0, Yp, Zp1)], mx(.8, u), .28);
   g += poly(topQ(T.p1 - .3, T.p1 - .15, Yp, Zp0, Zp1), PALE, 'opacity=".22"');
   g += poly(topQ(T.p0 + .15, T.p0 + .3, Yp, Zp0, Zp1), PALE, 'opacity=".12"');
   /* the sun's light down the deck, in steps */
   [[-1.5, 1.2, '#1d1a15'], [-1, .8, '#27200f'], [-.55, .45, '#33260f'], [-.22, .2, '#432d10']].forEach(([a0, a1, c]) => { g += poly(topQ(mx(a0, T.p0 + .05), Math.min(a1, T.p1 - .05), Yp, Zp0, Zp1), c, 'opacity=".55"'); });
   for (let Z = Zp0 + .3; Z < Zp1; Z += .9) g += poly(topQ(T.p1 - .62, T.p1 - .34, Yp, Z, Z + .45), PALE, 'opacity=".13"');
   /* puddles that hold the sun, and two drain covers */
   const blob = (X, Z, rx, rz, c, o) => poly(Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 6.2832; return P(X + Math.cos(t) * rx, Yp, Z + Math.sin(t) * rz); }), c, o);
   [[-.15, 7.2, .42, .6], [.35, 9.6, .3, .5], [-.5, 12.5, .28, .55], [.1, 16, .2, .6], [-.1, 21, .14, .7]].forEach(([X, Z, rx, rz]) => { g += blob(X, Z, rx * 1.15, rz * 1.15, '#05070a', 'opacity=".5"') + blob(X, Z, rx, rz, '#2a1c0c') + blob(X + rx * .15, Z, rx * .62, rz * .6, C.a4); });
   [[-.9, 8.4], [.9, 14.5]].forEach(([X, Z]) => { g += poly(topQ(X - .22, X + .22, Yp, Z, Z + .5), '#0b0e13') + pl([P(X - .22, Yp, Z + .25), P(X + .22, Yp, Z + .25)], .7, .3); });
   /* window light on the deck, stepped */
   for (let i = 0; i < 4; i += 1) for (let j = 0; j < 5; j += 1) {
    const wa = zs + i * (cl + cg) + .75 + j;
    if (wa + .72 > Zp1) continue;
    g += poly(topQ(T.p1 - 1.1, T.p1, Yp, wa, wa + .72), C.a4, 'opacity=".75"');
    g += poly(topQ(T.p1 - .55, T.p1, Yp, wa + .1, wa + .62), C.a3, 'opacity=".6"');
   }
   let seams = '';
   for (let j = 1; j < 6; j += 1) { const X = lerp(T.p0, T.p1, j / 6); const a = Lp(X, Zp0), b = Lp(X, Zp1); seams += `M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}`; }
   for (let Z = Zp0 + 1.6; Z < Zp1; Z += 1.6) { const a = Lp(T.p0, Z), b = Lp(T.p1, Z); seams += `M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}`; }
   g += strokeP(seams, PALE, .6, 'stroke-opacity=".11"');
   L.push({ cls: 'plat', inner: g });
  }

  /* people layer: the watcher with a lamp, the signal post, a bench, lamp posts, shadows */
  const fz = wide ? 12.5 : 12, fX = wide ? -.25 : -.3, fk = Fz / fz, fb = P(fX, Yp, fz), FH = .8 * fk;
  const sgz = wide ? 22 : 20, sgX = 1.5, sgb = P(sgX, Yp, sgz), sgk = Fz / sgz, sgTop = P(sgX, 2.15, sgz);
  let hand;
  {
   let g = '';
   const sh = (b, H, k, op) => K.shadow(b[0], b[1], H, b[0] - vx, b[1] - hy, k, '#05070a', op);
   g += sh(fb, FH, 3.4, .7) + sh(sgb, sgb[1] - sgTop[1], 1.6, .6);
   /* platform lamp posts (unlit) and a bench */
   (wide ? [] : [[15, T.p0 + .2], [22, T.p0 + .2]]).forEach(([z, X]) => {
    const b = P(X, Yp, z), t = P(X, Yp + 1.05, z), k = Fz / z;
    g += sh(b, b[1] - t[1], 1.4, .45) + line([b, t], '#0e131b', mx(1.2, k * .05)) + pl([[b[0] + k * .02, b[1]], [t[0] + k * .02, t[1]]], .7, .45);
    g += rect(t[0] - k * .09, t[1] - k * .1, k * .18, k * .12, '#0e131b', `stroke="#fff" stroke-opacity=".5" stroke-width=".7"`);
   });
   /* the watcher: a dark coat, a warm rim on the side that faces the sun, an arm raised with a lantern */
   {
    const x = fb[0], y = fb[1], H = FH, r = H * .075, bd = '#0a0d12', st = `stroke="#fff" stroke-opacity=".22" stroke-width="${F(mx(.5, H * .013) * 100) / 100}"`;
    hand = [x + H * .4, y - H * 1.0];
    const arm = (x0, y0, x1, y1, wd) => strokeP(`M${F(x0)} ${F(y0)}L${F(x1)} ${F(y1)}`, bd, mx(1.6, H * wd), 'stroke-linecap="round"');
    g += arm(x - H * .12, y - H * .74, x - H * .17, y - H * .46, .07) + arm(x + H * .1, y - H * .74, hand[0], hand[1] + H * .04, .075);
    g += strokeP(`M${F(x + H * .12)} ${F(y - H * .76)}L${F(hand[0] + H * .03)} ${F(hand[1] + H * .02)}`, C.a3, .8, 'stroke-opacity=".7" stroke-linecap="round"');
    g += rect(x - H * .1, y - H * .4, H * .075, H * .4, bd, `rx="${F(H * .03)}" ${st}`) + rect(x + H * .025, y - H * .4, H * .075, H * .4, bd, `rx="${F(H * .03)}" ${st}`);
    g += `<path d="M${F(x - H * .12)} ${F(y - H * .76)}Q${F(x - H * .12)} ${F(y - H * .83)} ${F(x)} ${F(y - H * .83)}Q${F(x + H * .12)} ${F(y - H * .83)} ${F(x + H * .12)} ${F(y - H * .76)}L${F(x + H * .17)} ${F(y - H * .34)}L${F(x - H * .17)} ${F(y - H * .34)}Z" fill="${bd}" ${st}/>`;
    g += rect(x - H * .03, y - H * .86, H * .06, H * .05, bd) + circ(x, y - H + r, r, bd, st);
    g += strokeP(`M${F(x + H * .12)} ${F(y - H * .74)}L${F(x + H * .17)} ${F(y - H * .38)}M${F(x + r * .9)} ${F(y - H + r * .5)}A${F(r)} ${F(r)} 0 0 1 ${F(x + r * .8)} ${F(y - H + r * 1.6)}`, C.a2, mx(.9, H * .016), 'stroke-opacity=".85"');
    const lw = H * .13, lh = H * .17;
    g += strokeP(`M${F(hand[0] - lw * .4)} ${F(hand[1] - lh)}Q${F(hand[0])} ${F(hand[1] - lh * 1.5)} ${F(hand[0] + lw * .4)} ${F(hand[1] - lh)}`, PALE, .8, 'stroke-opacity=".6"');
    g += rect(hand[0] - lw / 2, hand[1] - lh, lw, lh, '#0e131b', `rx="${F(lw * .18)}" stroke="#fff" stroke-opacity=".65" stroke-width=".8"`);
   }
   /* the signal post */
   const sw = mx(1.6, sgk * .07), hd = sgk * .3;
   g += line([sgb, [sgTop[0], sgTop[1] + hd * .6]], '#0e131b', sw);
   g += pl([[sgb[0] + sw * .5, sgb[1]], [sgTop[0] + sw * .5, sgTop[1] + hd * .6]], .7, .5);
   for (let q = 1; q < 6; q += 1) { const yy = lerp(sgb[1], sgTop[1] + hd * .6, q / 6.5); g += pl([[sgb[0] - sw * 1.5, yy], [sgb[0] - sw * .5, yy]], .6, .3); }
   g += rect(sgTop[0] - hd * .5, sgTop[1] - hd * .5, hd, hd * 1.15, '#0e131b', `rx="${F(hd * .12)}" stroke="#fff" stroke-opacity=".6" stroke-width=".8"`);
   g += circ(sgTop[0], sgTop[1], hd * .3, '#05070a', 'stroke="#fff" stroke-opacity=".35" stroke-width=".7"');
   g += rect(sgb[0] - sw * 1.4, sgb[1] - sw * 1.2, sw * 2.8, sw * 1.2, '#0e131b', 'stroke="#fff" stroke-opacity=".3" stroke-width=".6"');
   L.push({ cls: 'people', inner: g });
   const lamp = (cx, cy, r) => `<g class="lamp" data-css="transform-origin:${F(cx)}px ${F(cy)}px">${circ(cx, cy, r * 3.2, 'none', `stroke="${C.a4}" stroke-width="${F(mx(.9, u))}"`)}${circ(cx, cy, r * 2.1, 'none', `stroke="${C.a2}" stroke-opacity=".8" stroke-width="${F(mx(.9, u))}"`)}${circ(cx, cy, r * 1.4, C.a3)}${circ(cx, cy, r, C.a1)}</g>`;
   L.push({ cls: 'lamps', inner: lamp(sgTop[0], sgTop[1], mx(2.4, sgk * .09)) + lamp(hand[0], hand[1] - FH * .085, mx(2, FH * .04)) });
  }
  return { layers: L, kind: 'threelines' };
 }

 S.register('threelines', {
  build: threelines,
  enter(plate, d, ctx) {
   const ex = plate.querySelector('.ex'), fr = plate.querySelector('.fr'), tr = plate.querySelector('.tr');
   ctx.anim(ex, [{ transform: 'scale(3.6)', opacity: .9 }, { transform: 'scale(1)', opacity: 1 }], { delay: d + 60, duration: 500, easing: 'cubic-bezier(.5,0,.9,.5)' });
   ctx.anim(fr, [{ transform: 'scale(1.045)' }, { transform: 'scale(1)' }], { delay: d, duration: 2000, easing: 'linear' });
   ctx.anim(tr, [{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { delay: d + 100, duration: 1100, easing: 'cubic-bezier(.1,.7,.2,1)' });
   plate.querySelectorAll('.pl-lamps .lamp').forEach((g, i) => ctx.anim(g, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.2)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { delay: d + 1250 + i * 160, duration: 520 }));
   return d + 2100;
  },
 });

 /* ================= PLATE 2: harborrings (a high view over a round harbour town: tower, four rings, one dark ship) ================= */
 function harborrings(w, h) {
  const wide = w >= 760, u = K.unit(w, h), R = K.rnd(83);
  const sz = wide ? h * .00286 : Math.min(1.1, h / 490 * 1.3);
  const yh = Math.round(h * (wide ? .16 : .2));
  const cx = wide ? w * .742 : w * .5, cy = wide ? h * .432 : h * .6, q = wide ? .61 : .5, Zp = 520 * sz;
  // The foreshortened west bank leaves room for copy and the outer berths stay in frame.
  const G = (X, D) => { const k = 1 / (1 - D / Zp); return [cx + X * k * (wide ? X < 0 ? .83 : .94 : 1), cy + q * D * k, k]; };
  const gp = (r, th) => G(r * Math.cos(th), r * Math.sin(th));
  const V = (c, hg) => { const g = G(c[0], c[1]); return [g[0], g[1] - hg * g[2]]; };
  const circP = (r, up, n) => { const a = []; n = n || 90; for (let i = 0; i < n; i += 1) { const g = gp(r, i / n * 6.2832); a.push([g[0], g[1] - up * g[2]]); } return a; };
  const m = (v) => v * sz;
  const PALE = '#fff';
  const L = [];
  const Rs = { st: m(28), ho: m(58), is: m(76), qi: m(94), qo: m(110), sh: m(124) };
  const th_is = m(5), th_q = m(6.5);

  /* sky: deep, many stars, a thin afterglow */
  let sky = K.skyBands(w, yh * 1.5, [1.7, 1.35, 1.1, .95, .85, .8, .75]) + rect(0, yh * 1.5, w, h, '#0e131b');
  sky += K.stars(R, w, yh * 1.45, wide ? 150 : 64, null, u);
  [['#1d1509', 16], ['#2a1c0c', 11], ['#3a260e', 7], ['#5c3a12', 3.4]].forEach(([c, hh]) => { sky += rect(0, yh - hh * u * (wide ? 1 : .62), w, hh * u * (wide ? 1 : .62) + 1, c); });
  sky += rect(0, yh - 1.2 * u, w, 1.2 * u, C.a3, 'opacity=".8"');
  L.push({ cls: 'sky', inner: sky });

  /* far shore */
  {
   const sh1 = K.ridge(w, yh + .6 * u, 2.4 * u, 61, { sharp: .5, rough: .06 }), sh2 = K.ridge(w, yh + 1.4 * u, 1.4 * u, 17, { rough: .05 });
   let g = K.fillRidge(sh1, yh + 4 * u, '#0c1017') + K.fillRidge(sh2, yh + 5 * u, '#0a0d12');
   if (wide) g = K.farBanks(w, h, .115, 85, ['#37465b', '#435269', '#314052']) + g;
   g += pl(sh1, .7, .12) + strokeP(pts(sh2.filter((p, i) => i % 1 === 0)), C.a3, .8, 'stroke-opacity=".35"');
   L.push({ cls: 'far', inner: g });
  }

  /* the sea, the island, the quay, the bridges */
  {
   let g = rect(0, yh, w, h - yh, wide ? '#2d3a4b' : '#0d1218');
   [['#1a2331', 0, .05], ['#161e2b', .05, .11], ['#131a25', .11, .2], ['#10161f', .2, .33]].forEach(([c, a, b]) => { g += rect(0, yh + (cy - yh) * a, w, (cy - yh) * (b - a) + 1, c); });
   for (let i = 0; i < 9; i += 1) { const x = w * (.3 + R() * .5), y = yh + 3 + i * 3.4 * u; g += rect(x - 20 * u * (1 + i * .1), y, 40 * u * (1 + i * .2), mx(.9, u), C.a3, `opacity="${F(.5 - i * .04)}"`); }
   const water = wide ? ['#202b39', '#273343', '#293747', '#23303f'] : ['#0f151c', '#111820', '#131a22', '#151c25'];
   [330, 250, 205, 172].forEach((r, i) => { g += poly(circP(m(r), 0).map((q) => [q[0], mx(q[1], yh)]), water[i]); });
   for (let i = 0; i < (wide ? 420 : 170); i += 1) {
    const D = (R() - .48) * m(380), X = (R() - .5) * m(wide ? 900 : 620), g0 = G(X, D);
    if (g0[1] < yh + 3 || g0[1] > h - 40) continue;
    const lw = (6 + R() * 16) * sz * g0[2] * .8;
    g += rect(g0[0], g0[1], lw, mx(.7, .9 * g0[2]), PALE, `opacity="${F(.05 + R() * .07)}"`);
   }
   { // swell rows
    let sw = '';
    for (let k = 1; k <= 16; k += 1) {
     const t = Math.pow(k / 16, 1.6), y = yh + 6 * u + (h - yh - 6 * u) * t;
     for (let x = R() * 40; x < w; x += (30 + R() * 70) * (.5 + t * 2.2) * u) { const l = (14 + R() * 40) * (.4 + t * 2) * u; sw += `M${F(x)} ${F(y)}h${F(l)}`; }
    }
    g += strokeP(sw, PALE, .8, 'stroke-opacity=".08"');
   }
   /* quay: stone ring one step above the water, outer wall seen at the front */
   const annulus = (ro, ri, up) => pts(circP(ro, up), true) + pts(circP(ri, up).reverse(), true);
   g += fillP(annulus(Rs.qo, Rs.qi, 0), '#0a0d12', 'fill-rule="evenodd"') + fillP(annulus(Rs.qo, Rs.qi, th_q), wide ? '#384455' : '#18202c', 'fill-rule="evenodd"');
   let rad = '';
   for (let i = 0; i < 48; i += 1) { const t = i / 48 * 6.2832, a = gp(Rs.qi, t), b = gp(Rs.qo, t); rad += `M${F(a[0])} ${F(a[1] - th_q * a[2])}L${F(b[0])} ${F(b[1] - th_q * b[2])}`; }
   g += strokeP(rad, PALE, .6, 'stroke-opacity=".08"');
   g += strokeP(pts(circP(Rs.qo, th_q, 120), true), PALE, mx(.8, u), `stroke-opacity="${wide ? .59 : .35}"`) + strokeP(pts(circP(Rs.qi, th_q, 120), true), PALE, mx(.8, u), 'stroke-opacity=".2"');
   /* arches in the outer quay wall, front half */
   for (let i = 0; i < (wide ? 34 : 22); i += 1) {
    const t = .12 + i / (wide ? 34 : 22) * 2.9, a = gp(Rs.qo, t), aw = m(2.6) * a[2], ah = th_q * a[2] * .78;
    g += `<path d="M${F(a[0] - aw)} ${F(a[1])}V${F(a[1] - ah * .55)}Q${F(a[0] - aw)} ${F(a[1] - ah)} ${F(a[0])} ${F(a[1] - ah)}Q${F(a[0] + aw)} ${F(a[1] - ah)} ${F(a[0] + aw)} ${F(a[1] - ah * .55)}V${F(a[1])}Z" fill="#05070a" opacity=".9"/>`;
   }
   /* island: a round of paving, one step up */
   g += poly(circP(Rs.is, 0), '#0a0d12') + poly(circP(Rs.is, th_is), '#131a25');
   g += strokeP(pts(circP(Rs.is, th_is, 120), true), PALE, mx(.8, u), 'stroke-opacity=".34"');
   [m(30), m(46), m(63)].forEach((r) => { g += strokeP(pts(circP(r, th_is), true), PALE, .6, 'stroke-opacity=".07"'); });
   rad = '';
   for (let i = 0; i < 32; i += 1) { const t = i / 32 * 6.2832, a = gp(m(22), t), b = gp(Rs.is, t); rad += `M${F(a[0])} ${F(a[1] - th_is * a[2])}L${F(b[0])} ${F(b[1] - th_is * b[2])}`; }
   g += strokeP(rad, PALE, .6, 'stroke-opacity=".05"');
   g += poly(circP(m(20), th_is), '#1a2331') + strokeP(pts(circP(m(20), th_is), true), PALE, .7, 'stroke-opacity=".2"');
   /* six arched bridges over the canal */
   for (let i = 0; i < 6; i += 1) {
    const t = i / 6 * 6.2832 + .5, a = gp(Rs.is - 1, t), b = gp(Rs.qi + 1, t), mid = gp((Rs.is + Rs.qi) / 2, t);
    const pa = [a[0], a[1] - th_is * a[2]], pb = [b[0], b[1] - th_q * b[2]], pm = [mid[0], mid[1] - (th_q + m(3)) * mid[2] * 1.5];
    const wd = m(5) * mid[2];
    g += `<path d="M${F(pa[0])} ${F(pa[1] + wd * .35)}Q${F(pm[0])} ${F(pm[1] + wd * .4)} ${F(pb[0])} ${F(pb[1] + wd * .35)}" fill="none" stroke="#05070a" stroke-width="${F(wd * 1.3)}" stroke-linecap="round" opacity=".9"/>`;
    g += `<path d="M${F(pa[0])} ${F(pa[1])}Q${F(pm[0])} ${F(pm[1])} ${F(pb[0])} ${F(pb[1])}" fill="none" stroke="#1d2736" stroke-width="${F(wd)}" stroke-linecap="round"/>`;
    g += `<path d="M${F(pa[0])} ${F(pa[1] - wd * .45)}Q${F(pm[0])} ${F(pm[1] - wd * .45)} ${F(pb[0])} ${F(pb[1] - wd * .45)}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".8"/>`;
   }
   L.push({ cls: 'sea', inner: g });
  }

  /* warm pools laid on the ground: one layer per ring so each ring can light on its own */
  const annP = (ro, ri, up) => pts(circP(ro, up), true) + pts(circP(ri, up).reverse(), true);
  L.push({ cls: 'pool4', inner: fillP(annP(m(wide ? 139 : 150), Rs.qo, 0), '#110e09', 'fill-rule="evenodd" opacity=".9"') + fillP(annP(m(wide ? 132 : 138), Rs.qo, 0), '#17110a', 'fill-rule="evenodd" opacity=".9"') });
  L.push({ cls: 'pool3', inner: fillP(annP(Rs.qi, Rs.is, 0), '#17120a', 'fill-rule="evenodd" opacity=".8"') + fillP(annP(Rs.qo, Rs.qi, th_q), '#2a1c0c', 'fill-rule="evenodd" opacity=".85"') });
  L.push({ cls: 'pool2', inner: poly(circP(Rs.is, th_is), '#1c140a', 'opacity=".85"') });
  L.push({ cls: 'pool1', inner: poly(circP(m(52), th_is), '#2a1c0c') + poly(circP(m(42), th_is), '#3a260e') + poly(circP(m(31), th_is), '#4a3012', 'opacity=".9"') });

  {
   let rf = '';
   const yf = gp(Rs.sh * 1.08, 1.5708)[1];
   for (let y = yf + 2 * u, i = 0; y < h; y += (3.2 + i * .55) * u, i += 1) {
    const ww = (5 + i * 1.5) * sz * (1 + (R() - .5) * .6), off = (R() - .5) * (4 + i * 1.2) * sz;
    rf += rect(cx - ww / 2 + off, y, ww, mx(.9, (.9 + i * .08) * u), i % 3 ? C.a3 : C.a2, `opacity="${F(Math.max(.07, .5 - i * .035))}"`);
   }
   L.push({ cls: 'refl', inner: rf });
  }
  /* shared geometry for oriented boxes */
  const boxAt = (r, th, a, b) => {
   const ur = [Math.cos(th), Math.sin(th)], ut = [-Math.sin(th), Math.cos(th)], bs = [r * ur[0], r * ur[1]];
   return { ur, ut, C: (sa, sb) => [bs[0] + ur[0] * a * sa + ut[0] * b * sb, bs[1] + ur[1] * a * sa + ut[1] * b * sb] };
  };
  const quadV = (cs, h0, h1) => [V(cs[0], h0), V(cs[1], h0), V(cs[1], h1), V(cs[0], h1)];
  const items = { b1: [], b2: [], b3: [], b4: [], f1: [], f2: [], f3: [], f4: [] };
  const put = (ring, th, body, lt) => { const half = Math.sin(th) < 0 ? 'b' : 'f'; items[half + ring].push({ d: Math.sin(th), body, lt }); };
  const dot = (x, y, r, col, halo) => (halo ? circ(x, y, r * 2.5, 'none', `stroke="${C.a4}" stroke-width=".8" stroke-opacity=".9"`) : '') + circ(x, y, r, col);
  const refl = (x, y, k) => { let s = ''; for (let i = 0; i < 3; i += 1) s += rect(x - (2.6 - i * .6) * sz * k, y + (2 + i * 2.6) * sz * k, (5.2 - i * 1.2) * sz * k, mx(.7, .9 * k), PALE, `opacity="${F(.3 - i * .07)}"`); return s; };

  /* ring 1: market stalls with striped awnings, a lantern under each */
  {
   const n = wide ? 10 : 9;
   for (let i = 0; i < n; i += 1) {
    const th = i / n * 6.2832 + .25, a = m(3.2), b = m(4.8), bx = boxAt(Rs.st, th, a, b), Cq = bx.C;
    let body = '', lt = '';
    const wl = [[Cq(-1, -1), Cq(-1, 1), [-bx.ur[0], -bx.ur[1]]], [Cq(1, -1), Cq(1, 1), bx.ur], [Cq(-1, 1), Cq(1, 1), bx.ut], [Cq(-1, -1), Cq(1, -1), [-bx.ut[0], -bx.ut[1]]]];
    const hc = m(4.5);
    wl.forEach(([c1, c2, nv]) => { if (nv[1] > .08) body += poly(quadV([c1, c2], 0, hc), nv[0] * bx.ur[0] + nv[1] * bx.ur[1] < -.3 ? '#2a1c0c' : '#101620'); });
    body += poly([V(Cq(-1, -1), hc), V(Cq(1, -1), hc), V(Cq(1, 1), hc), V(Cq(-1, 1), hc)], '#1c2636');
    /* awning: a sloped sheet from a high back edge to a low front edge facing the tower */
    const hb = m(10), hf = m(6.4), ns = 6;
    for (let j = 0; j < ns; j += 1) {
     const s0 = -1.2 + j * 2.4 / ns, s1 = s0 + 2.4 / ns;
     body += poly([V(Cq(1.1, s0), hb), V(Cq(1.1, s1), hb), V(Cq(-1.7, s1), hf), V(Cq(-1.7, s0), hf)], j % 2 ? '#1a2331' : C.a3, 'opacity=".95"');
    }
    body += pl([V(Cq(-1.7, -1.2), hf), V(Cq(-1.7, 1.2), hf), V(Cq(1.1, 1.2), hb)], .7, .5);
    body += pl([V(Cq(-1.7, -1.1), hf), V(Cq(-1.7, -1.1), 0)], .6, .35) + pl([V(Cq(-1.7, 1.1), hf), V(Cq(-1.7, 1.1), 0)], .6, .35);
    const lp = V(Cq(-1.6, 0), hf - m(1.5)), kk = G(Rs.st * Math.cos(th), Rs.st * Math.sin(th))[2];
    lt += dot(lp[0], lp[1], mx(1.5, m(2.1) * kk), C.a1, true);
    put(1, th, body, lt);
   }
  }
  /* ring 2: small houses, gabled, with lit windows */
  {
   const n = wide ? 18 : 15;
   for (let i = 0; i < n; i += 1) {
    const th = i / n * 6.2832 + .1 + (R() - .5) * .04, a = m(5), b = m(5.6), he = m(6.6), hr = m(11.5) + R() * m(2), bx = boxAt(Rs.ho, th, a, b), Cq = bx.C;
    let body = '', lt = '';
    const wl = [[Cq(-1, -1), Cq(-1, 1), [-bx.ur[0], -bx.ur[1]], 'r'], [Cq(1, -1), Cq(1, 1), bx.ur, 'r'], [Cq(-1, 1), Cq(1, 1), bx.ut, 'g'], [Cq(-1, -1), Cq(1, -1), [-bx.ut[0], -bx.ut[1]], 'g']];
    const vis = wl.filter((e) => e[2][1] > .08);
    vis.forEach(([c1, c2, nv, kind]) => {
     const inward = nv[0] * bx.ur[0] + nv[1] * bx.ur[1] < -.3;
     body += poly(quadV([c1, c2], 0, he), '#111823');
     if (kind === 'g') body += poly([V(c1, he), V(c2, he), V([(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2], hr)], '#111823');
     if (inward) lt += poly(quadV([c1, c2], 0, he), '#3a260e', 'opacity=".9"');
     /* windows */
     const nw = kind === 'r' ? 2 : 1;
     for (let j = 0; j < nw; j += 1) {
      const t0 = nw === 2 ? .16 + j * .5 : .35, t1 = t0 + .22;
      const p0 = [lerp(c1[0], c2[0], t0), lerp(c1[1], c2[1], t0)], p1 = [lerp(c1[0], c2[0], t1), lerp(c1[1], c2[1], t1)];
      body += poly(quadV([p0, p1], he * .38, he * .8), '#06080c');
      if (R() < .9) lt += poly(quadV([p0, p1], he * .38, he * .8), C.a2);
     }
     if (kind === 'r') { const d0 = [lerp(c1[0], c2[0], .44), lerp(c1[1], c2[1], .44)], d1 = [lerp(c1[0], c2[0], .56), lerp(c1[1], c2[1], .56)]; body += poly(quadV([d0, d1], 0, he * .55), '#06080c'); }
    });
    /* roof: two slopes over a ridge that runs along the ring */
    const rin = [V(Cq(-1.1, -1.1), he), V(Cq(-1.1, 1.1), he), V(Cq(0, 1.1), hr), V(Cq(0, -1.1), hr)];
    const rout = [V(Cq(1.1, -1.1), he), V(Cq(1.1, 1.1), he), V(Cq(0, 1.1), hr), V(Cq(0, -1.1), hr)];
    const first = bx.ur[1] > 0 ? rin : rout, second = bx.ur[1] > 0 ? rout : rin;
    body += poly(first, first === rin ? '#101620' : '#0d121a') + poly(second, '#0d121a');
    lt += poly(rin, '#4a3012', 'opacity=".85"');
    body += pl([V(Cq(0, -1.1), hr), V(Cq(0, 1.1), hr)], mx(.7, u * .8), .5) + pl([V(Cq(-1.1, -1.1), he), V(Cq(-1.1, 1.1), he)], .6, .28);
    put(2, th, body, lt);
   }
  }
  /* ring 3: quay lamps, and the crown of each bridge */
  {
   const n = wide ? 30 : 24;
   for (let i = 0; i < n; i += 1) {
    const th = i / n * 6.2832 + .02, g0 = gp(Rs.qo - m(1.2), th), k = g0[2], x = g0[0], y = g0[1] - th_q * k, ph = m(8) * k;
    const body = strokeP(`M${F(x)} ${F(y)}V${F(y - ph)}`, '#0e131b', mx(1.2, m(1) * k)) + strokeP(`M${F(x + .6)} ${F(y)}V${F(y - ph)}`, PALE, .6, 'stroke-opacity=".4"');
    put(3, th, body, `<g opacity=".85">${dot(x, y - ph, mx(1, m(1.05) * k), C.a2, true)}</g>` + refl(x, y + th_q * k * .2 + m(2) * k, k));
   }
   for (let i = 0; i < 6; i += 1) {
    const th = i / 6 * 6.2832 + .5, mid = gp((Rs.is + Rs.qi) / 2, th), x = mid[0], y = mid[1] - (th_q + m(3)) * mid[2] * 1.5 * .5 - m(1.5) * mid[2];
    put(3, th, strokeP(`M${F(x)} ${F(y)}v${F(-m(7) * mid[2])}`, PALE, .6, 'stroke-opacity=".4"'), dot(x, y - m(7) * mid[2], mx(1, m(1.05) * mid[2]), C.a2, true));
   }
  }
  {
   const n = wide ? 24 : 18;
   for (let i = 0; i < n; i += 1) {
    const th = i / n * 6.2832 + .12 + R() * .06, bx = boxAt(Rs.qo - m(5), th, m(2), m(2.6)), Cq = bx.C, hc = m(2.6 + R() * 1.6);
    let b2 = '';
    [[Cq(1, -1), Cq(1, 1), bx.ur], [Cq(-1, -1), Cq(-1, 1), [-bx.ur[0], -bx.ur[1]]], [Cq(-1, 1), Cq(1, 1), bx.ut], [Cq(-1, -1), Cq(1, -1), [-bx.ut[0], -bx.ut[1]]]].forEach(([c1, c2, nv]) => { if (nv[1] > .08) b2 += poly(quadV([c1, c2], th_q, th_q + hc), '#0c1017'); });
    b2 += poly([V(Cq(-1, -1), th_q + hc), V(Cq(1, -1), th_q + hc), V(Cq(1, 1), th_q + hc), V(Cq(-1, 1), th_q + hc)], '#1d2736') + strokeP(pts([V(Cq(-1, -1), th_q + hc), V(Cq(1, -1), th_q + hc), V(Cq(1, 1), th_q + hc), V(Cq(-1, 1), th_q + hc)], true), PALE, .6, 'stroke-opacity=".35"');
    put(3, th, b2, '');
   }
   for (let i = 0; i < (wide ? 9 : 8); i += 1) {
    const th = (i + .5) / (wide ? 9 : 8) * 6.2832 + .2, g0 = gp(m(44), th), k = g0[2], x = g0[0], y = g0[1] - th_is * k, rr = m(3.2) * k;
    put(1, th, `<ellipse cx="${F(x + rr * .5)}" cy="${F(y + rr * .15)}" rx="${F(rr * 1.4)}" ry="${F(rr * .38)}" fill="#05070a" opacity=".5"/>` + strokeP(`M${F(x)} ${F(y)}v${F(-m(3) * k)}`, '#0b0e13', mx(1, m(1.1) * k)) + circ(x, y - m(5.4) * k, rr, '#0e1520') + `<path d="M${F(x - rr)} ${F(y - m(5.4) * k)}A${F(rr)} ${F(rr)} 0 0 1 ${F(x + rr)} ${F(y - m(5.4) * k)}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".7"/>`, '');
   }
  }
  /* ring 4: moored ships, bows in, a lantern on each mast */
  const shipSvg = (r, th, Ln, Wd, lamp, dark) => {
   const c = [r * Math.cos(th), r * Math.sin(th)], ax = [-Math.cos(th), -Math.sin(th)], pp = [-Math.sin(th), Math.cos(th)];
   const at = (t, v) => [c[0] + ax[0] * t + pp[0] * v, c[1] + ax[1] * t + pp[1] * v];
   const hull = [[Ln / 2, 0], [Ln * .2, Wd / 2], [-Ln * .45, Wd * .46], [-Ln / 2, Wd * .32], [-Ln / 2, -Wd * .32], [-Ln * .45, -Wd * .46], [Ln * .2, -Wd / 2]].map(([t, v]) => at(t, v));
   const k = G(c[0], c[1])[2];
   const low = hull.map((p) => { const g = G(p[0], p[1]); return [g[0], g[1]]; }), top = hull.map((p, i) => { const g = G(p[0], p[1]); return [g[0], g[1] - m([4.3, 3.2, 2.7, 3.4, 3.4, 2.7, 3.2][i]) * g[2]]; });
   let s = poly(low, dark ? '#080b10' : '#06080c') + poly(top, dark ? '#0c1117' : '#0e131b');
   s += strokeP(pts(top, true), PALE, dark ? mx(.9, u) : .7, `stroke-opacity="${dark ? .6 : .38}"`);
   s += strokeP(pts([low[1], top[1]]) + pts([low[6], top[6]]) + pts([low[2], top[2]]) + pts([low[5], top[5]]), PALE, .5, 'stroke-opacity=".2"');
   if (!dark) { const q0 = gp(Rs.qo - m(1), th); s += strokeP(`M${F(top[0][0])} ${F(top[0][1])}L${F(q0[0])} ${F(q0[1] - th_q * q0[2])}`, PALE, .6, 'stroke-opacity=".3"'); }
   const mb = V(at(Ln * .08, 0), m(3)), mt = V(at(Ln * .08, 0), m(17));
   s += strokeP(`M${F(mb[0])} ${F(mb[1])}L${F(mt[0])} ${F(mt[1])}`, PALE, mx(.7, .9 * k), `stroke-opacity="${dark ? .75 : .55}"`);
   const b0 = V(at(-Ln * .38, 0), m(8)), b1 = V(at(Ln * .24, 0), m(8)), b2 = V(at(-Ln * .38, 0), m(6.4)), b3 = V(at(Ln * .24, 0), m(6.4));
   s += poly([b0, b1, b3, b2], dark ? '#0c1117' : '#161e2b', `stroke="#fff" stroke-opacity="${dark ? .5 : .24}" stroke-width=".6"`);
   { const hb2 = [at(-Ln * .46, -Wd * .26), at(-Ln * .22, -Wd * .26), at(-Ln * .22, Wd * .26), at(-Ln * .46, Wd * .26)];
    s += poly(hb2.map((p) => V(p, m(3))), dark ? '#0c1117' : '#121926') + poly([V(hb2[0], m(3)), V(hb2[1], m(3)), V(hb2[1], m(6)), V(hb2[0], m(6))], dark ? '#080b10' : '#0b0f15') + strokeP(pts([V(hb2[0], m(6)), V(hb2[1], m(6)), V(hb2[1], m(3))]), PALE, .6, `stroke-opacity="${dark ? .5 : .3}"`); }
   return { s, mt, k, low, st: V(at(-Ln * .44, 0), m(7)) };
  };
  const NS = wide ? 28 : 22;
  const slides = [];
  for (let i = 0; i < NS; i += 1) {
   const th = i / NS * 6.2832 + .1;
   const sp = shipSvg(Rs.sh, th, m(23), m(9), true, false);
   const lamp = dot(sp.mt[0], sp.mt[1] - m(1) * sp.k, mx(.9, m(.95) * sp.k), C.a3, true) + dot(sp.st[0], sp.st[1], mx(.7, m(.65) * sp.k), C.a3, false) + refl(sp.mt[0], sp.low[0][1] - m(1) * sp.k, sp.k);
   if (Math.sin(th) > .55 && slides.length < 2 && i % 2 === 0) { slides.push({ th, sp, lamp }); continue; }
   put(4, th, sp.s, lamp);
  }

  ['b4', 'b3', 'b2', 'b1'].forEach((key) => {
   const arr = items[key].sort((a, b2) => a.d - b2.d);
   L.push({ cls: key, inner: arr.map((o) => o.body).join('') + `<g class="lt${key[1]}">${arr.map((o) => o.lt).join('')}</g>` });
  });

  /* the tower: slim, stepped light climbing from its lamp */
  {
   const bw = m(wide ? 10 : 7), tw = m(wide ? 5.7 : 3.4), Ht = wide ? h * .303 : m(140), top = cy - Ht;
   let g = '';
   g += ell(cx + m(4), cy + m(1), m(16), m(5), '#05070a', 'opacity=".55"');
   g += poly([[cx - bw * 1.45, cy], [cx + bw * 1.45, cy], [cx + bw * 1.2, cy - m(9)], [cx - bw * 1.2, cy - m(9)]], '#10161f') + pl([[cx - bw * 1.2, cy - m(9)], [cx + bw * 1.2, cy - m(9)]], .7, .4);
   g += poly([[cx - bw, cy - m(9)], [cx + bw, cy - m(9)], [cx + tw, top + m(18)], [cx - tw, top + m(18)]], '#141b27');
   g += poly([[cx + bw * .25, cy - m(9)], [cx + bw, cy - m(9)], [cx + tw, top + m(18)], [cx + tw * .25, top + m(18)]], '#0d121a');
   g += strokeP(pts([[cx - bw, cy - m(9)], [cx - tw, top + m(18)]]) + pts([[cx + bw, cy - m(9)], [cx + tw, top + m(18)]]), PALE, mx(.8, u), 'stroke-opacity=".4"');
   let cr = '';
   for (let i = 1; i < 14; i += 1) { const t = i / 14, y = lerp(cy - m(9), top + m(18), t), hw = lerp(bw, tw, t); cr += `M${F(cx - hw)} ${F(y)}H${F(cx + hw)}`; }
   g += strokeP(cr, PALE, .6, 'stroke-opacity=".07"');
   [.25, .5, .72].forEach((t) => { const y = lerp(cy - m(9), top + m(18), t), hw = lerp(bw, tw, t); g += rect(cx - hw * .16, y - m(3), hw * .32, m(6), '#06080c'); });
   /* gallery and lantern room */
   g += rect(cx - tw * 1.9, top + m(15), tw * 3.8, m(3), '#10161f', `stroke="#fff" stroke-opacity=".5" stroke-width=".7"`);
   g += rect(cx - tw * 1.3, top + m(5), tw * 2.6, m(10), '#0b0f15', `stroke="#fff" stroke-opacity=".6" stroke-width=".8"`);
   g += poly([[cx - tw * 1.7, top + m(5)], [cx, top - m(3)], [cx + tw * 1.7, top + m(5)]], '#10161f') + pl([[cx - tw * 1.7, top + m(5)], [cx, top - m(3)], [cx + tw * 1.7, top + m(5)]], .8, .6);
   g += strokeP(`M${F(cx)} ${F(top - m(3))}v${F(-m(5))}`, PALE, .8, 'stroke-opacity=".6"');
   const ly = top + m(10), lr = m(4.5);
   let lt = '';
   lt += poly([[cx - bw * .9, cy - m(9)], [cx + bw * .9, cy - m(9)], [cx + tw, top + m(18)], [cx - tw, top + m(18)]], C.a5, 'opacity=".35"');
   lt += poly([[cx - lerp(bw, tw, .68) * 1, lerp(cy - m(9), top + m(18), .68)], [cx + lerp(bw, tw, .68), lerp(cy - m(9), top + m(18), .68)], [cx + tw, top + m(18)], [cx - tw, top + m(18)]], C.a4, 'opacity=".5"');
   lt += poly([[cx - lerp(bw, tw, .86) * 1, lerp(cy - m(9), top + m(18), .86)], [cx + lerp(bw, tw, .86), lerp(cy - m(9), top + m(18), .86)], [cx + tw, top + m(18)], [cx - tw, top + m(18)]], C.a3, 'opacity=".6"');
   [.25, .5, .72].forEach((t) => { const y = lerp(cy - m(9), top + m(18), t), hw = lerp(bw, tw, t); lt += rect(cx - hw * .16, y - m(3), hw * .32, m(6), C.a2); });
   lt += rect(cx - tw * 1.15, top + m(6), tw * 2.3, m(8), C.a2) + rect(cx - tw * .75, top + m(6.8), tw * 1.5, m(6.4), C.a1);
   lt += circ(cx, ly, lr * (wide ? 1.36 : .96), C.a3) + circ(cx, ly, lr * (wide ? .86 : .62), C.a1);
   g += `<g class="lt0" data-css="transform-origin:${F(cx)}px ${F(ly)}px">${lt}</g>`;
   L.push({ cls: 'tower', inner: g });
  }
  ['f1', 'f2', 'f3', 'f4'].forEach((key) => {
   const arr = items[key].sort((a, b2) => a.d - b2.d);
   L.push({ cls: key, inner: arr.map((o) => o.body).join('') + `<g class="lt${key[1]}">${arr.map((o) => o.lt).join('')}</g>` });
  });

  /* two ships still sliding home, the dark ship outside the last ring */
  {
   let g = '';
   slides.forEach((o) => {
    const g0 = gp(Rs.sh, o.th), g1 = gp(Rs.sh + m(12), o.th);
    g += `<g class="sl" data-dx="${F(g1[0] - g0[0])}" data-dy="${F(g1[1] - g0[1])}">${o.sp.s}<g class="lt4">${o.lamp}</g></g>`;
   });
   L.push({ cls: 'slide', inner: g });
   const dth = wide ? 3.53 : 2.15, dr = Rs.sh * (wide ? 1.47 : 1.3);
   const ds = shipSvg(dr, dth, m(36), m(13), false, true);
   const dg = gp(dr, dth);
   let dk = K.shadow(dg[0], dg[1], m(12), -.6, .5, 2, '#05070a', .0);
   dk += ds.s;
   const gy = dg[1];
   for (let i = 0; i < 4; i += 1) dk += rect(dg[0] - m(18) * dg[2] + i * 5 * sz, gy + (3 + i * 2.4) * sz * dg[2], (14 - i * 2) * sz * dg[2], .9, PALE, `opacity="${F(.18 - i * .03)}"`);
   { const rp = gp(dr, dth); for (let i = 0; i < 3; i += 1) dk += `<ellipse cx="${F(rp[0])}" cy="${F(rp[1] + 3 * sz * rp[2])}" rx="${F(m(26 + i * 9) * rp[2])}" ry="${F(m(8 + i * 3) * rp[2] * q * 1.4)}" fill="none" stroke="#fff" stroke-opacity="${F(.11 - i * .03)}" stroke-width=".7"/>`; }
   L.push({ cls: 'dark', inner: dk });
  }
  return { layers: L, kind: 'harborrings' };
 }

 S.register('harborrings', {
  build: harborrings,
  enter(plate, d, ctx) {
   const lt = (n) => plate.querySelectorAll('.lt' + n);
   const rf = ctx.lay('refl'); if (rf) ctx.anim(rf, [{ opacity: 0 }, { opacity: 1 }], { delay: d + 160, duration: 500 });
   ctx.anim(lt(0)[0], [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.1)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { delay: d, duration: 460 });
   [1, 2, 3, 4].forEach((n) => {
    const t = d + 300 + n * 260;
    lt(n).forEach((g) => ctx.anim(g, [{ opacity: 0 }, { opacity: 1 }], { delay: t, duration: 300, easing: 'ease-out' }));
    const pol = ctx.lay('pool' + n); if (pol) ctx.anim(pol, [{ opacity: 0 }, { opacity: 1 }], { delay: t, duration: 360, easing: 'ease-out' });
   });
   plate.querySelectorAll('.sl').forEach((g, i) => ctx.anim(g, [{ transform: `translate(${g.dataset.dx}px, ${g.dataset.dy}px)` }, { transform: 'none' }], { delay: d + 900 + i * 180, duration: 1000, easing: 'cubic-bezier(.2,.7,.2,1)' }));
   return d + 2100;
  },
 });

 /* ================= PLATE 3: beacons (a hilltop fire, answered by tower after tower down seven ridges) ================= */
 const FLAME = [[-1, 0], [-.95, -.35], [-.6, -.3], [-.55, -.75], [-.25, -.55], [-.12, -1], [.12, -.62], [.3, -.85], [.4, -.45], [.75, -.55], [.8, -.25], [1, 0]];
 const flameAt = (x, yb, wd, hg, cols) => cols.map(([sc, c]) => poly(FLAME.map(([a, b]) => [x + a * wd * sc, yb + b * hg * sc]), c)).join('');

 function beacons(w, h) {
  const wide = w >= 760, u = K.unit(w, h), R = K.rnd(61);
  const hy = Math.round(h * (wide ? .243 : .42));
  const fs = wide ? 2.08 : 1;
  const fx = wide ? w * .743 : w * .4, fy = wide ? h * .655 : h * .78;
  const fire = { x: fx, y: fy - 58 * u * fs, r: 30 * u };
  const PALE = '#fff';
  const L = [];

  /* sky: many stars, a pale haze on the horizon, a low stepped afterglow on the right */
  let sky = K.skyBands(w, hy * 1.02, [1.7, 1.35, 1.1, .95, .85, .8, .75]) + K.stars(R, w, hy, wide ? 260 : 100, null, u);
  const ax = w * (wide ? .86 : .8);
  sky += rect(0, hy - 22 * u, w, 22 * u + 2, '#1b2536', 'opacity=".6"') + rect(0, hy - 12 * u, w, 12 * u + 2, '#222e44', 'opacity=".55"') + rect(0, hy - 5 * u, w, 5 * u + 2, '#2a3850', 'opacity=".55"');
  { // a faint band of stars across the sky
   const bx0 = w * .05, by0 = hy * .95, bx1 = w * .85, by1 = h * .02, bwd = w * (wide ? .2 : .34);
   const bl = (k) => poly([[bx0 - bwd * k * .5, by0], [bx0 + bwd * k * .5, by0], [bx1 + bwd * k * .5, by1], [bx1 - bwd * k * .5, by1]], k > .6 ? '#111924' : '#151e2c', `opacity="${k > .6 ? .55 : .5}"`);
   sky += bl(1) + bl(.5);
   for (let i = 0; i < (wide ? 150 : 60); i += 1) { const t = R(), off = (R() - .5) * bwd * .8 * (R() < .5 ? .6 : 1); sky += circ(lerp(bx0, bx1, t) + off, lerp(by0, by1, t) + (R() - .5) * 20 * u, (.4 + R() * .6) * u, PALE, `opacity="${F(.25 + R() * .4)}"`); }
  }
  [[210, 11, '#17110a'], [150, 17, '#1d1509'], [100, 23, '#241a0e'], [58, 27, '#2e200d']].forEach(([rx, ry, c]) => { sky += ell(ax, hy + 3 * u, rx * u, ry * u, c); });
  sky += K.streaks(R, w, hy, ax, 26 * u, u, 3, w * .45);
  L.push({ cls: 'sky', inner: sky });

  /* seven ridges, far to near; a tower on each, and the chain's last two on the far one */
  if (wide) L.push({ cls: 'distance', inner: K.farBanks(w, h, .178, 98, ['#36475f', '#334156', '#2e3b4e']) });
  const bases = [3, 12, 27, 47, 73, 104, 138].map((v) => hy + v * u * (wide ? 1.59 : 1)), amps = [9, 14, 20, 27, 34, 42, 50].map((v) => v * u);
  const fills = wide ? ['#40516a', '#35445a', '#303d50', '#293547', '#212b3b', '#1b2431', '#151d29'] : ['#222d3f', '#19222f', '#121a26', '#0d131c', '#090d14', '#06080c', '#030406'];
  const xs = wide ? [.675, .896, .645, .854, .711, .902, .804, .934] : [.76, .26, .70, .36, .64, .44, .58, .53];
  const Hs = [30, 24, 19.5, 15.5, 12.5, 10, 7.8, 0].map((v) => v * u * (wide ? 1.52 : 1));
  let rg = '';
  const ridges = [];
  for (let r = 0; r < 7; r += 1) {
   const p = K.ridge(w, bases[r], amps[r], 303 + r * 17, { sharp: .45, rough: .07, step: 4 });
   ridges.push(p);
   if (r > 0) { const by = bases[r - 1] + amps[r - 1] * .5; rg += rect(0, by, w, 16 * u, '#2a374c', 'opacity=".14"') + rect(0, by + 8 * u, w, 8 * u, '#2a374c', 'opacity=".1"'); }
   rg += K.fillRidge(p, h, fills[r]);
   const cut = wide && bases[r] + amps[r] > h * .465 ? p.filter(([x]) => x > w * .565) : p;
   rg += strokeP(pts(cut), PALE, mx(.7, u * .8), `stroke-opacity="${F(.06 + r * .015)}"`);
   rg += K.rims(wide ? p.filter(([x]) => x > w * .565) : p, fire, u, { reach: (r > 1 ? 210 : 0) * u });
   rg += K.strata(cut, [6 + r, 12 + r * 2], u, .035);
   if (r >= 2) {
    const npine = Math.round(w / 26), sc = (3 + r * 1.5) * u;
    for (let i = 0; i < npine; i += 1) {
     const x = R() * w, y = p[Math.max(0, Math.min(p.length - 1, Math.round((x + 4) / 4)))][1] + 1, ph = sc * (.8 + R() * .8), pw = ph * .3;
     if (wide && x < w * .56 && y > h * .46) continue;
     rg += poly([[x, y - ph], [x + pw, y - ph * .55], [x + pw * .4, y - ph * .55], [x + pw * .8, y - ph * .22], [x + pw * .3, y - ph * .22], [x + pw * .5, y], [x - pw * .5, y], [x - pw * .3, y - ph * .22], [x - pw * .8, y - ph * .22], [x - pw * .4, y - ph * .55], [x - pw, y - ph * .55]], fills[r]) + pl([[x, y - ph], [x - pw, y - ph * .55]], .6, .22);
    }
   }
   [0, 1, 2, 3, 4, 5, 6, 7].filter((j) => Math.max(0, 6 - j) === r).forEach((j) => {
    const want = xs[j] * w, win = w * .04;
    let bx = want, by = 1e9;
    for (let x = want - win; x <= want + win; x += 4) { const y = p[Math.max(0, Math.min(p.length - 1, Math.round((x + 4) / 4)))][1]; if (y < by) { by = y; bx = x; } }
    const H = Hs[j], op = 1 - j * .06;
    let body = '', lit = '';
    if (H > 0) {
     const bw = H * .5, tw = H * .38;
     body += poly([[bx - bw / 2, by + 1.5], [bx + bw / 2, by + 1.5], [bx + tw / 2, by - H], [bx - tw / 2, by - H]], '#27344a');
     body += poly([[bx + bw * .05, by + 1.5], [bx + bw / 2, by + 1.5], [bx + tw / 2, by - H], [bx + tw * .05, by - H]], '#151c29');
     body += pl([[bx - bw / 2, by + 1.5], [bx - tw / 2, by - H]], mx(.7, u * .8), .55);
     const mw = tw / 3;
     for (let m2 = 0; m2 < 3; m2 += 2) body += rect(bx - tw / 2 + m2 * mw, by - H - H * .17, mw, H * .18, '#27344a') + strokeP(`M${F(bx - tw / 2 + m2 * mw)} ${F(by - H - H * .17)}v${F(H * .17)}`, PALE, .6, 'stroke-opacity=".45"');
     body += rect(bx - tw / 2 - H * .03, by - H, tw + H * .06, H * .05, '#1a2331') + pl([[bx - tw / 2 - H * .03, by - H], [bx + tw / 2 + H * .03, by - H]], .6, .4);
     if (H > 8) body += rect(bx - H * .05, by - H * .3, H * .1, H * .3 + 1.5, '#030405') + rect(bx - H * .035, by - H * .66, H * .07, H * .17, '#030405');
     const fy0 = by - H - H * .12, wdh = H * .3, hg = H * .78;
     const pool = (rx, ry, c, o) => {
      const a2 = [];
      for (let x = bx - rx; x <= bx + rx + .1; x += rx / 6) { const cr = p[Math.max(0, Math.min(p.length - 1, Math.round((x + 4) / 4)))][1], t = (x - bx) / rx; a2.push([x, Math.max(cr + 1, by + 1.5 + ry * Math.sqrt(Math.max(0, 1 - t * t)))]); }
      const top = [];
      for (let x = bx + rx; x >= bx - rx - .1; x -= rx / 6) top.push([x, p[Math.max(0, Math.min(p.length - 1, Math.round((x + 4) / 4)))][1] + .5]);
      return poly(a2.concat(top), c, `opacity="${F(o * op)}"`);
     };
     const spread = wide ? .65 : 1;
     lit += pool(H * 2.6 * spread, H * .6, C.a5, .9) + pool(H * 1.7 * spread, H * .4, C.a4, .7) + pool(H * .9 * spread, H * .22, C.a3, .65);
     lit += poly([[bx - tw * .5, by - H * .78], [bx + tw * .5, by - H * .78], [bx + tw * .5, by - H], [bx - tw * .5, by - H]], C.a4, `opacity="${F(.55 * op)}"`) + poly([[bx - tw * .5, by - H * .92], [bx + tw * .5, by - H * .92], [bx + tw * .5, by - H], [bx - tw * .5, by - H]], C.a3, `opacity="${F(.7 * op)}"`);
     lit += strokeP(pts(p.filter((q) => Math.abs(q[0] - bx) < H * (wide ? 1.6 : 3))), C.a2, mx(.7, u * .8), `stroke-opacity="${F(.65 * op)}"`);
     lit += flameAt(bx, fy0, wdh, hg, [[1, j < 3 ? C.a3 : C.a4], [.78, j < 3 ? C.a2 : C.a3], [.5, C.a1]]);
     const cy = fy0 - hg * .42;
     lit += `<g class="rg" data-css="transform-origin:${F(bx)}px ${F(cy)}px">` + circ(bx, cy, hg * .95, 'none', `stroke="${C.a2}" stroke-opacity="${F(.8 * op)}" stroke-width="${F(mx(.7, u * .8))}"`) + '</g>';
    } else {
     const cy = by - 3 * u;
     lit += circ(bx, cy, 2.4 * u, C.a3, 'opacity=".5"') + circ(bx, cy, 1.2 * u, C.a1) + `<g class="rg" data-css="transform-origin:${F(bx)}px ${F(cy)}px">` + circ(bx, cy, 5 * u, 'none', `stroke="${C.a2}" stroke-opacity=".65" stroke-width="${F(mx(.7, u * .8))}"`) + '</g>';
    }
    rg += body + `<g class="bt" data-j="${j}">${lit}</g>`;
   });
  }
  L.push({ cls: 'ridges', inner: rg });

  /* the hilltop: a mound under the first beacon, lit in steps */
  const crest = [];
  for (let x = -6; x <= w + 6; x += 5) {
   const dx = (x - fx) / (w * (wide ? .3 : .38));
   crest.push([x, fy + 19 * u * fs * (1 - Math.exp(-dx * dx)) + Math.sin(x * .05) * 1.4 * u + (x > fx ? (x - fx) * .035 : 0)]);
  }
  let hill = K.fillRidge(crest, h, wide ? '#252e3a' : '#080b10') + K.fillRidge(crest.map(([x, y]) => [x, y + 16 * u]), h, wide ? '#151c26' : '#06080b');
  const py = fy + 16 * u * fs;
  [[150, 21, '#1d1509'], [112, 15.5, '#2a1c0c'], [76, 10.5, '#3a260e'], [44, 6, '#4a3012']].forEach(([rx, ry, c]) => { hill += ell(fx, py, rx * u * (wide ? 1.22 : fs), ry * u * fs, c); });
  hill += K.rims(wide ? crest.filter(([x]) => x > w * .565) : crest, fire, u, { reach: 300 * u * fs });
  let gr = '';
  for (let i = 0; i < (wide ? 150 : 70); i += 1) {
   const x = R() * w, k = Math.floor((x + 6) / 5), y0 = crest[Math.max(0, Math.min(crest.length - 1, k))][1] + (4 + R() * (h - fy) * .5) * u;
   const l = (2 + R() * 4) * u, lean = (R() - .5) * 2 * u;
   if (wide && x < w * .56) continue;
   gr += `M${F(x)} ${F(y0)}l${F(lean)} ${F(-l)}`;
  }
  hill += strokeP(gr, PALE, .7, 'stroke-opacity=".12"');
  for (let i = 0; i < (wide ? 12 : 7); i += 1) { const x = R() * w, y = crest[Math.floor((x + 6) / 5)][1] + (8 + R() * 40) * u, rr = (3 + R() * 5) * u; if (!wide || x >= w * .56) hill += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(rr)}" ry="${F(rr * .55)}" fill="#0a0d12" stroke="#fff" stroke-opacity=".14" stroke-width=".7"/>`; }
  L.push({ cls: 'hill', inner: hill });

  /* the cairn, the iron basket, the flame, sparks */
  const cb = fy + 4 * u * fs, uf = u * fs;
  let cairn = '';
  const rows = 5, ch = 11 * uf;
  for (let k = 0; k < rows; k += 1) {
   const wd = (58 - k * 6.5) * uf, y = cb - (k + 1) * ch + ch * .4;
   let x = fx - wd / 2;
   while (x < fx + wd / 2 - 3 * uf) {
    const sw = (7 + R() * 7) * uf, st = Math.min(sw, fx + wd / 2 - x), sh = ch * (.85 + R() * .3), rot = (R() - .5) * 8;
    cairn += `<rect x="${F(x)}" y="${F(y - (sh - ch) / 2)}" width="${F(st - .8)}" height="${F(sh)}" rx="${F(2 * uf)}" fill="${R() < .5 ? '#161e2b' : '#101620'}" stroke="#fff" stroke-opacity=".16" stroke-width=".7" transform="rotate(${F(rot)} ${F(x + st / 2)} ${F(y)})"/>`;
    cairn += strokeP(`M${F(x + 1)} ${F(y - (sh - ch) / 2 + .6)}h${F(st - 2.4)}`, C.a3, mx(.8, uf * .9), `stroke-opacity="${F(.8 - k * .13)}"`);
    x += st;
   }
  }
  const ty = cb - rows * ch + ch * .4;
  cairn += poly([[fx - 24 * uf, ty], [fx + 24 * uf, ty], [fx + 15 * uf, ty + 7 * uf], [fx - 15 * uf, ty + 7 * uf]], '#0b0f15') + strokeP(pts([[fx - 24 * uf, ty], [fx + 24 * uf, ty]]), C.a2, mx(1, uf), 'stroke-opacity=".7"');
  const bt = ty - 3 * uf, bb = ty + 1 * uf, bwTop = 22 * uf, bwBot = 12 * uf;
  cairn += poly([[fx - bwTop, bt - 12 * uf], [fx + bwTop, bt - 12 * uf], [fx + bwBot, bb], [fx - bwBot, bb]], '#07090d');
  let bars = '';
  for (let i = 0; i <= 8; i += 1) { const t = i / 8; bars += `M${F(lerp(fx - bwTop, fx + bwTop, t))} ${F(bt - 12 * uf)}L${F(lerp(fx - bwBot, fx + bwBot, t))} ${F(bb)}`; }
  cairn += strokeP(bars, PALE, .8, 'stroke-opacity=".45"') + strokeP(`M${F(fx - lerp(bwTop, bwBot, .5))} ${F(bt - 3 * uf)}H${F(fx + lerp(bwTop, bwBot, .5))}`, PALE, mx(1, uf), 'stroke-opacity=".6"');
  cairn += strokeP(`M${F(fx - bwTop)} ${F(bt - 12 * uf)}L${F(fx - bwBot)} ${F(bb)}`, C.a2, mx(1, uf), 'stroke-opacity=".85"');
  cairn += `<ellipse cx="${F(fx)}" cy="${F(bt - 12 * uf)}" rx="${F(bwTop)}" ry="${F(3 * uf)}" fill="#3a260e" stroke="${C.a2}" stroke-opacity=".85" stroke-width="${F(mx(.8, u))}"/>`;
  const fb = bt - 12 * uf;
  let fl = flameAt(fx - 1 * uf, fb + 2 * uf, 22 * uf, 66 * uf, [[1, C.a4], [.86, C.a3], [.68, C.a2], [.46, C.a1], [.24, '#ffd878']]);
  fl += flameAt(fx + 14 * uf, fb + 1 * uf, 9 * uf, 30 * uf, [[1, C.a3], [.7, C.a2]]) + flameAt(fx - 15 * uf, fb + 1 * uf, 8 * uf, 24 * uf, [[1, C.a3], [.7, C.a2]]);
  L.push({ cls: 'fire', inner: fl });
  L.push({ cls: 'cairn', inner: cairn });
  let sp = '';
  for (let i = 0; i < 18; i += 1) {
   const sx2 = fx + (R() - .5) * 36 * uf * (1 + i * .05), sy2 = fb - 46 * uf - i * (wide ? 3.1 : 5.5) * uf - R() * 6 * uf, sz2 = (2.8 - i * .1) * uf;
   sp += rect(sx2, sy2, mx(1, sz2), mx(1, sz2), i % 4 === 0 ? '#ffd878' : (i % 3 === 0 ? C.a1 : C.a2), `opacity="${F(.95 - i * .04)}" transform="rotate(${F(R() * 80)} ${F(sx2)} ${F(sy2)})"`);
  }
  L.push({ cls: 'sparks', inner: sp });

  /* four people round the fire; shadows run away from it */
  {
   const fig = (x, y, H, side) => {
    const r = H * .085, st = `stroke="#fff" stroke-opacity=".22" stroke-width="${F(mx(.5, H * .016) * 100) / 100}"`;
    let g = rect(x - H * .125, y - H * .36, H * .1, H * .36, '#0d121a', `rx="${F(H * .04)}" ${st}`) + rect(x + H * .025, y - H * .36, H * .1, H * .36, '#0d121a', `rx="${F(H * .04)}" ${st}`);
    g += rect(x - H * .14, y - H * .8, H * .28, H * .5, '#101722', `rx="${F(H * .14)}" ${st}`) + circ(x, y - H + r, r, '#101722', st);
    const lx = side < 0 ? x - H * .14 : x + H * .14 - H * .085;
    g += rect(lx, y - H * .77, H * .085, H * .44, C.a2, `rx="${F(H * .04)}"`) + rect(lx + (side < 0 ? 0 : H * .01), y - H * .73, H * .045, H * .36, C.a1, `rx="${F(H * .02)}"`);
    g += rect(side < 0 ? x - H * .125 : x + H * .06, y - H * .34, H * .065, H * .3, C.a3, `rx="${F(H * .02)}"`);
    g += `<path d="M${F(x + side * r)} ${F(y - H + r - r * .75)}A${F(r)} ${F(r)} 0 0 ${side < 0 ? 0 : 1} ${F(x + side * r)} ${F(y - H + r + r * .75)}" fill="none" stroke="${C.a1}" stroke-width="${F(mx(.9, H * .022))}"/>`;
    return g;
   };
   const people = [[-50, 17, 50, 1, 'sheet'], [42, 25, 52, -1, ''], [wide ? 65 : 82, 9, 44, -1, 'point'], [wide ? -66 : -90, 4, 40, 1, '']];
   let sh = '', fg = '';
   people.forEach(([dx, dy, H0, side, role]) => {
    const x = fx + dx * uf, y = fy + dy * uf, H = H0 * uf;
    const length = wide && dx < 0 ? Math.max(0, Math.min(3.4, (x - w * .55) / H)) : 3.4;
    sh += K.shadow(x, y, H, x - fx, (y - fy) * .5 + 4 * uf, length, '#030405', .8);
    let a = '';
    if (role === 'sheet') {
     const sh0 = [x + H * .1, y - H * .72], hand = [x + H * .46, y - H * .92], sw = H * .3, sh1 = H * .4;
     a += strokeP(`M${F(sh0[0])} ${F(sh0[1])}L${F(hand[0])} ${F(hand[1])}`, '#101722', mx(1.8, H * .085), 'stroke-linecap="round"');
     a += strokeP(`M${F(sh0[0])} ${F(sh0[1])}L${F(hand[0])} ${F(hand[1])}`, C.a2, .9, 'stroke-opacity=".8" stroke-linecap="round"');
     a += `<g transform="rotate(-6 ${F(hand[0])} ${F(hand[1])})">` + rect(hand[0] - sw * .15, hand[1] - sh1 * .9, sw, sh1, '#f4ecd6', `stroke="${C.a3}" stroke-width=".9"`) + rect(hand[0] - sw * .15 + sw * .55, hand[1] - sh1 * .9, sw * .45, sh1, C.a1, 'opacity=".3"') + '</g>';
    }
    if (role === 'point') {
     const sh0 = [x + H * .12, y - H * .72], hand = [x + H * .72, y - H * 1.08];
     a += strokeP(`M${F(sh0[0])} ${F(sh0[1])}L${F(hand[0])} ${F(hand[1])}`, '#101722', mx(1.8, H * .085), 'stroke-linecap="round"');
     a += strokeP(`M${F(sh0[0])} ${F(sh0[1] - .5)}L${F(hand[0])} ${F(hand[1] - .5)}`, PALE, .7, 'stroke-opacity=".3" stroke-linecap="round"') + circ(hand[0], hand[1], mx(1.4, H * .055), '#101722', 'stroke="#fff" stroke-opacity=".25" stroke-width=".6"');
    }
    fg += fig(x, y, H, side) + a;
   });
   L.push({ cls: 'folk-sh', inner: sh });
   L.push({ cls: 'folk', inner: fg });
  }
  return { layers: L, kind: 'beacons' };
 }

 S.register('beacons', {
  build: beacons,
  enter(plate, d, ctx) {
   const sp = ctx.lay('sparks');
   if (sp) ctx.anim(sp, [{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: d, duration: 1000, easing: 'ease-out' });
   const bts = Array.from(plate.querySelectorAll('.bt')).sort((a, b) => Number(a.dataset.j || 0) - Number(b.dataset.j || 0));
   bts.forEach((g) => {
    const i = Number(g.getAttribute('data-j') || 0), t = d + 150 + i * 120;
    ctx.anim(g, [{ opacity: 0 }, { opacity: 1 }], { delay: t, duration: 260, easing: 'ease-out' });
    const rg = g.querySelector('.rg');
    if (rg) ctx.anim(rg, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .55 }, { transform: 'scale(1)', opacity: 1 }], { delay: t, duration: 520 });
   });
   return d + 1700;
  },
 });
})(window.Scenes);
