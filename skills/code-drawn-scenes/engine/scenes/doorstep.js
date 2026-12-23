/* Three scenes: doorstep, listening, hollow-queue. Painted from numbers, hard edges only. */
(function (S) {
 'use strict';
 const K = S.kit, C = K.C;
 const { F, rect, circ, ell, fillP, strokeP, pts, lerp } = K;
 const hx = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16));
 const mix = (a, b, t) => {
  const A = hx(a), B = hx(b);
  return '#' + A.map((v, i) => ('0' + Math.round(v + (B[i] - v) * t).toString(16)).slice(-2)).join('');
 };
 const poly = (a, fill, ex) => fillP(pts(a, true), fill, ex || '');
 const ln = (a, stroke, sw, op, ex) => strokeP(pts(a), stroke, sw, `stroke-opacity="${op}" ${ex || ''}`);
 const pale = (d, sw, op, ex) => strokeP(d, '#fff', sw, `stroke-opacity="${op}" ${ex || ''}`);
 const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
 /* ========================================================================================
  DOORSTEP: street level down a narrow alley at dusk, the sun at its far end
  ======================================================================================== */
 function doorstep(w, h) {
  const wide = w >= 760;
  const u = K.unit(w, h), R = K.rnd(41);
  const hy = Math.round(h * (wide ? .46 : .5));
  const vx = w * (wide ? .711 : .55);
  const f = wide ? Math.min(w * .48, h * .89) : Math.max(h * .8, w * .5);
  const ch = 1.35, LW = 1.7;
  const P = (X, Y, z) => [vx + X * f / z, hy + (ch - Y) * f / z];
  const NH = 5, D = 2.3, W = 3.0, PITCH = 3.0, OFF = [0, .55, .15, .8, .3, .65, .1, .45, .0, .7];
  const spec = [];
  for (let i = 0; i < NH; i += 1) {
   [-1, 1].forEach((s) => {
    const z0 = (s < 0 ? 3.2 : 4.7) + PITCH * i, off = OFF[i * 2 + (s < 0 ? 0 : 1)];
    const dc = (i + (s < 0 ? 0 : 1)) % 2 ? .7 : 1.6;
    spec.push({ s, i, z0, off, dc, doorZ: z0 + dc });
   });
  }
  const order = spec.slice().sort((a, b) => a.doorZ - b.doorZ);
  order.forEach((o, k) => { o.rank = k; o.lit = k < 5; o.target = k === 5; });
  const tgSide = -1;
  const ga = .18, ka = 3;                       // a shadow drifts .25 sideways for every 3 toward the viewer
  const sr = wide ? w * .066 : w * .088;
  const sx = vx - f * ga / ka, sy = hy - sr * .22;
  const sun = { x: sx, y: sy, r: sr };
  const lw = Math.max(.8, u);
  const L = [];
  const dusk = [[.2, '#1a1611'], [.12, '#241a10'], [.06, '#33220d'], [.025, '#4a3010']].map(([k, c]) => rect(0, hy - hy * k, w, hy * k + 1, c)).join('');
  L.push({
   cls: 'sky',
   inner: K.skyBands(w, hy * 1.02, [.55, .75, .95, 1.15, 1.3, 1.5, 1.7]) + dusk
    + K.stars(R, w, hy, Math.round(38 * Math.min(2, w / 390)), { x: sx, y: sy, r: sr * 2.4 }, u)
    + K.birds([[w * .16, hy * .46, 1], [w * .25, hy * .36, 0], [w * .1, hy * .62, 0], [w * .86, hy * .5, 0], [w * .93, hy * .38, 1]], u),
  });
  L.push({ cls: 'sun', inner: K.glow(sx, sy + sr * .4, sr * 2.3, .7, 3) + K.glow(sx, sy + sr * .1, sr, .8, 3) + K.streaks(R, w, hy, sx, sr, u, 7, w * .8) + K.sunDiscs(sx, sy, sr, u) });
  const far = K.ridge(w, hy - 1 * u, 11 * u * (wide ? 1.7 : 1), 33, { sharp: .3, rough: .05 });
  const far2 = K.ridge(w, hy + 1 * u, 5 * u * (wide ? 1.7 : 1), 12, { rough: .05 });
  let land = K.fillRidge(far, hy + 6, C.n3) + K.rims(far, sun, u, { reach: sr * 6 }) + K.strata(far, [4, 8], u, .06);
  land += K.fillRidge(far2, hy + 6, '#161e2b') + K.rims(far2, sun, u, { reach: sr * 5 });
  land += rect(0, hy + 1, w, h - hy, '#0d1219');
  let fld = '';
  for (let k = 0; k < 9; k += 1) {
   const z = 26 * Math.pow(1.45, k), y = P(0, 0, z)[1];
   fld += `M0 ${F(y)}H${F(w)}`;
  }
  land += pale(fld, .7, .06);
  land += poly([P(-LW - 6, 0, 2), P(-LW, 0, 2), P(-LW, 0, 400), P(-LW - 6, 0, 400)], '#10161f');
  land += poly([P(LW + 6, 0, 2), P(LW, 0, 2), P(LW, 0, 400), P(LW + 6, 0, 400)], '#10161f');
  const zs = [];
  for (let z = 1.9; z < 120; z *= 1.17) zs.push(z);
  zs.push(400);
  let rows = '';
  for (let k = 0; k < zs.length - 1; k += 1) {
   land += poly([P(-LW, 0, zs[k]), P(LW, 0, zs[k]), P(LW, 0, zs[k + 1]), P(-LW, 0, zs[k + 1])], k % 2 ? '#1b2432' : '#161e2b');
   rows += `M${F(P(-LW, 0, zs[k])[0])} ${F(P(-LW, 0, zs[k])[1])}L${F(P(LW, 0, zs[k])[0])} ${F(P(LW, 0, zs[k])[1])}`;
  }
  let stripes = '';
  [-1.1, -.55, 0, .55, 1.1].forEach((X) => { stripes += `M${F(P(X, 0, 1.9)[0])} ${F(P(X, 0, 1.9)[1])}L${F(P(X, 0, 400)[0])} ${F(P(X, 0, 400)[1])}`; });
  land += pale(rows, .7, .07) + pale(stripes, .7, .045);
  [[1.5, 1.9, C.a5, 1], [1.12, 5.5, '#3f2a10', 1], [.7, 10, C.a4, 1], [.34, 16, C.a3, .95]].forEach(([bw, z0, col, op]) => {
   land += poly([P(-bw, 0, z0), P(bw, 0, z0), P(bw * .55, 0, 400), P(-bw * .55, 0, 400)], col, `opacity="${op}"`);
  });
  let hair = '';
  for (let k = 0; k < zs.length - 1; k += 1) {
   if (zs[k] < 5) continue;
   const wk = zs[k] < 10 ? 1.12 : (zs[k] < 16 ? .7 : .34);
   hair += `M${F(P(-wk, 0, zs[k])[0])} ${F(P(-wk, 0, zs[k])[1])}L${F(P(wk, 0, zs[k])[0])} ${F(P(wk, 0, zs[k])[1])}`;
  }
  land += strokeP(hair, C.a2, .7, 'stroke-opacity=".25"');
  land += ln([P(-LW, 0, 1.9), P(-LW, 0, 400)], '#fff', lw, .3) + ln([P(LW, 0, 1.9), P(LW, 0, 400)], '#fff', lw, .3);
  const shadowQ = (X, za, zb, Hs) => {
   const zmin = 1.7;
   const tip = (z) => { const t = z - ka * Hs < zmin ? (z - zmin) / (ka * Hs) : 1; return P(X + ga * Hs * t, 0, z - ka * Hs * t); };
   return poly([P(X, 0, za), P(X, 0, zb), tip(zb), tip(za)], '#06080b', 'opacity=".72"');
  };
  const items = [];
  const tree = (x, y, H) => {
   const wd = H * .34;
   return fillP(`M${F(x)} ${F(y - H)}L${F(x + wd)} ${F(y - H * .62)}L${F(x + wd * .5)} ${F(y - H * .62)}L${F(x + wd * .9)} ${F(y - H * .3)}L${F(x + wd * .5)} ${F(y - H * .3)}L${F(x + wd * 1.15)} ${F(y)}L${F(x - wd * 1.15)} ${F(y)}L${F(x - wd * .5)} ${F(y - H * .3)}L${F(x - wd * .9)} ${F(y - H * .3)}L${F(x - wd * .5)} ${F(y - H * .62)}L${F(x - wd)} ${F(y - H * .62)}Z`, '#0a0d12')
    + strokeP(`M${F(x)} ${F(y - H)}L${F(x - wd)} ${F(y - H * .62)}L${F(x - wd * .5)} ${F(y - H * .62)}`, '#fff', .7, 'stroke-opacity=".22"');
  };
  const litGroups = [], smokes = [];
  let targetInfo = null;
  function house(o) {
   const { s, i, z0 } = o;
   const z1 = z0 + D, zm = (z0 + z1) / 2;
   const off = o.off;
   const p = (a, Y, z) => P(s * (LW + off + a), Y, z);
   const H1 = [2.55, 2.75, 2.45, 2.8, 2.6][i % 5];
   const typeB = (i + (s > 0 ? 1 : 0)) % 2 === 1;
   const Hr = H1 + (typeB ? [1.3, 1.8, 1.5][i % 3] : [1.5, 2.0, 1.2, 1.8, 1.6][i % 5]);
   const fog = clamp((z0 - 3) / 22, 0, 1);
   const wallC = mix(s < 0 ? '#161e2b' : '#1a2332', '#3b2d1d', fog * .5);
   const nearC = mix('#0f141c', '#161a22', fog * .6);
   const roofC = mix('#0b0f15', '#12161d', fog * .5), roofB = mix(roofC, '#1c2430', .5);
   const sunny = z0 > 9;
   const rimC = sunny ? C.a2 : '#fff', rimO = sunny ? .6 : .22;
   let g = '';
   let chim = '';
   {
    const cz = z0 + D * (typeB ? .68 : .66), ca = typeB ? W * .42 : W * .6, cw = .5, cdz = .5;
    const top = Hr + (typeB ? .55 : .7), bot = (typeB ? Hr : Hr) - .5;
    chim += poly([p(ca, bot, cz - cdz / 2), p(ca + cw, bot, cz - cdz / 2), p(ca + cw, top, cz - cdz / 2), p(ca, top, cz - cdz / 2)], mix(nearC, '#1b2230', .2));
    chim += poly([p(ca, bot, cz - cdz / 2), p(ca, bot, cz + cdz / 2), p(ca, top, cz + cdz / 2), p(ca, top, cz - cdz / 2)], mix(wallC, '#2e3340', .35));
    chim += strokeP(pts([p(ca, bot, cz + cdz / 2), p(ca, top, cz + cdz / 2)]) + pts([p(ca, top, cz - cdz / 2), p(ca, top, cz + cdz / 2)]), rimC, lw, `stroke-opacity="${rimO}"`);
    chim += pale(pts([p(ca - .04, top - .08, cz - cdz / 2 - .04), p(ca - .04, top - .08, cz + cdz / 2 + .04)]) , lw, .3);
    if (o.lit) {
     const q = p(ca + cw / 2, top, cz), amp = .26 * f / zm + 1.5, hgt = 1.2 * f / zm + 6;
     smokes.push(pale(`M${F(q[0])} ${F(q[1])}c${F(amp)} ${F(-hgt * .3)} ${F(-amp)} ${F(-hgt * .5)} ${F(amp * .6)} ${F(-hgt * .75)}s${F(amp * .5)} ${F(-hgt * .2)} ${F(-amp * .2)} ${F(-hgt * .5)}`, Math.max(.8, u), .3, 'stroke-linecap="round"'));
    }
   }
   g += poly([p(0, 0, z0), p(W, 0, z0), p(W, H1, z0), p(0, H1, z0)], nearC);
   {
    if (z0 < 6) {
     [[.16, .4], [.58, .82]].forEach(([a0, a1]) => {
      const q = [p(W * a0, .9, z0), p(W * a1, .9, z0), p(W * a1, 1.95, z0), p(W * a0, 1.95, z0)], am = W * (a0 + a1) / 2;
      g += poly(q, mix(nearC, '#34435a', .3)) + pale(pts(q, true) + pts([p(am, .9, z0), p(am, 1.95, z0)]) + pts([p(W * a0, 1.42, z0), p(W * a1, 1.42, z0)]), lw, .22) + pale(pts([p(W * a0 - .12, .86, z0), p(W * a1 + .12, .86, z0)]), lw * 1.6, .3) + pale(pts([p(W * a0 - .1, 2.02, z0), p(W * a1 + .1, 2.02, z0)]), lw, .2);
     });
    }
   }
   if (!typeB) {
    g += poly([p(0, H1, z0), p(W, H1, z0), p(W / 2, Hr, z0)], nearC);
    g += chim;
    g += poly([p(0, 0, z0), p(0, 0, z1), p(0, H1, z1), p(0, H1, z0)], wallC);
    g += poly([p(-.3, H1 - .1, z0 - .2), p(-.3, H1 - .1, z1 + .2), p(W / 2, Hr, z1 + .2), p(W / 2, Hr, z0 - .2)], roofC);
    g += poly([p(W / 4, (H1 + Hr) / 2, z0 - .2), p(W / 4, (H1 + Hr) / 2, z1 + .2), p(W / 2, Hr, z1 + .2), p(W / 2, Hr, z0 - .2)], roofB);
    g += pale(pts([p(-.3, H1 - .1, z0 - .2), p(W / 2, Hr, z0 - .2)]) + pts([p(-.3, H1 - .1, z0 - .2), p(-.3, H1 - .1, z1 + .2)]), lw, .34);
    g += strokeP(pts([p(W / 2, Hr, z0 - .2), p(W / 2, Hr, z1 + .2)]), rimC, lw * 1.3, `stroke-opacity="${rimO + .1}"`);
    g += strokeP(pts([p(-.3, H1 - .1, z1 + .2), p(W / 2, Hr, z1 + .2)]), rimC, lw * 1.1, `stroke-opacity="${rimO * .8}"`);
   } else {
    g += poly([p(0, 0, z0), p(0, 0, z1), p(0, H1, z1), p(0, H1, z0)], wallC);
    g += poly([p(0, H1, z0), p(0, H1, z1), p(0, Hr, zm)], mix(wallC, '#2a2418', .2));
    g += chim;
    g += poly([p(-.25, H1 - .1, z0 - .25), p(W + .2, H1 - .1, z0 - .25), p(W + .2, Hr, zm), p(-.25, Hr, zm)], roofC);
    g += poly([p(-.25, (H1 + Hr) / 2, lerp(z0 - .25, zm, .5)), p(W + .2, (H1 + Hr) / 2, lerp(z0 - .25, zm, .5)), p(W + .2, Hr, zm), p(-.25, Hr, zm)], roofB);
    g += pale(pts([p(-.25, H1 - .1, z0 - .25), p(W + .2, H1 - .1, z0 - .25)]) + pts([p(-.25, H1 - .1, z0 - .25), p(-.25, Hr, zm)]), lw, .34);
    g += strokeP(pts([p(-.25, Hr, zm), p(W + .2, Hr, zm)]), rimC, lw * 1.2, `stroke-opacity="${rimO + .1}"`);
    g += strokeP(pts([p(0, H1, z1), p(0, Hr, zm)]), rimC, lw * 1.1, `stroke-opacity="${rimO}"`);
   }
   if (!typeB) { /* nothing extra */ }
   g += poly([p(0, 0, z1 - .7), p(0, 0, z1), p(0, H1, z1), p(0, H1, z1 - .7)], mix(wallC, '#5c3a12', .22), 'opacity=".9"');
   g += poly([p(0, 0, z1 - .3), p(0, 0, z1), p(0, H1, z1), p(0, H1, z1 - .3)], mix(wallC, '#a8650f', .3), 'opacity=".9"');
   g += pale(pts([p(0, H1, z0), p(0, H1, z1)]), lw, .3);
   g += strokeP(pts([p(0, 0, z1), p(0, H1, z1)]), rimC, lw * 1.2, `stroke-opacity="${rimO}"`);
   g += pale(pts([p(0, 0, z0), p(0, H1, z0)]), lw, .2);
   const dz = z0 + o.dc, wzc = z0 + (o.dc > 1.2 ? .7 : 1.6);
   const dza = dz - .4, dzb = dz + .4;
   const wza = wzc - .4, wzb = wzc + .4, wy0 = .95, wy1 = 1.95;
   const wq = (za, zb, y0, y1, a) => [p(a || 0, y0, za), p(a || 0, y0, zb), p(a || 0, y1, zb), p(a || 0, y1, za)];
   const dzS = f / dz;
   if (i % 3 !== 1) {
    let sl = '';
    [[wza - .3, wza - .05], [wzb + .05, wzb + .3]].forEach(([a, b]) => {
     g += poly(wq(a, b, wy0 - .08, wy1 + .08, -.03), nearC) + pale(pts(wq(a, b, wy0 - .08, wy1 + .08, -.03), true), .7, .22);
     for (let k = 1; k < 7; k += 1) { const y = lerp(wy0, wy1, k / 7); sl += pts([p(-.03, y, a), p(-.03, y, b)]); }
    });
    g += pale(sl, .6, .16);
   }
   g += poly(wq(wza, wzb, wy0, wy1), mix(wallC, '#34435a', .8));
   {
    const zm2 = (wza + wzb) / 2, ym = (wy0 + wy1) / 2;
    g += pale(pts([p(0, wy0, zm2), p(0, wy1, zm2)]) + pts([p(0, ym, wza), p(0, ym, wzb)]), Math.max(.8, dzS * .05), .26);
    g += pale(pts(wq(wza, wzb, wy0, wy1), true), lw * 1.1, .42);
    g += pale(pts([p(-.1, wy0, wza - .1), p(-.1, wy0, wzb + .1)]), lw * 1.5, .34);
   }
   g += poly(wq(dza, dzb, 0, 2.1), '#080b10');
   g += pale(pts([p(0, 0, dza), p(0, 2.1, dza), p(0, 2.1, dzb), p(0, 0, dzb)]), lw * 1.1, .5);
   g += pale(pts(wq(dza + .1, dzb - .1, .22, .95), true) + pts(wq(dza + .1, dzb - .1, 1.1, 1.9), true), .7, .2);
   g += circ(p(0, 1.0, dzb - .1)[0], p(0, 1.0, dzb - .1)[1], Math.max(.7, dzS * .035), '#fff', 'opacity=".5"');
   if (i % 2 === 0) {
    g += poly([p(-.5, 2.3, dza - .15), p(-.5, 2.3, dzb + .15), p(0, 2.5, dzb + .15), p(0, 2.5, dza - .15)], roofC)
     + pale(pts([p(-.5, 2.3, dza - .15), p(-.5, 2.3, dzb + .15), p(0, 2.5, dzb + .15)]), lw, .34);
   }
   const sla = dza - .12, slb = dzb + .12;
   g += poly([p(0, .14, sla), p(0, .14, slb), p(-.55, .14, slb), p(-.55, .14, sla)], mix(wallC, '#39404c', .55));
   g += poly([p(-.55, 0, sla), p(-.55, 0, slb), p(-.55, .14, slb), p(-.55, .14, sla)], '#0b0f15');
   g += pale(pts([p(-.55, .14, sla), p(-.55, .14, slb), p(0, .14, slb)]), lw, .4);
   if (o.lit) {
    let lg = '';
    const ex = (m) => wq(wza - m, wzb + m, wy0 - m, wy1 + m, -.01);
    const zm2 = (wza + wzb) / 2, ym = (wy0 + wy1) / 2;
    lg += poly(wq(wza, wzb, wy0, wy1, -.02), C.a2);
    lg += poly(wq(wza, wzb, ym - .08, wy1, -.02), C.a1);
    lg += poly(wq(wza, wzb, wy0, wy0 + .2, -.02), C.a3);
    const mw = Math.max(1.1, f / wzc * .06);
    lg += strokeP(pts([p(-.02, wy0, zm2), p(-.02, wy1, zm2)]) + pts([p(-.02, ym, wza), p(-.02, ym, wzb)]), '#1b1208', mw);
    lg += pale(pts(wq(wza, wzb, wy0, wy1, -.02), true), lw, .55);
    lg += strokeP(pts([p(-.1, wy0, wza - .1), p(-.1, wy0, wzb + .1)]), C.a3, lw * 1.6);
    const pc = P(s * (LW + off - .5), 0, dz);
    [[.52, C.a5], [.36, '#4a3010'], [.22, C.a4], [.1, C.a3]].forEach(([r, col]) => {
     const rx = r * f / dz, ry = r * 1.1 * ch * f / (dz * dz);
     lg += ell(pc[0], pc[1], rx, Math.max(.9, ry), col);
    });
        litGroups.push({ z: z0, o, dz, s, svg: lg });
   }
   if (o.target) targetInfo = { s, z0, dz, dza, dzb, p, wq, off };
   return g;
  }
  spec.forEach((o) => items.push({ z: o.z0 + D, svg: house(o) }));
  for (let k = 0; k < 7; k += 1) {
   const s = k % 2 ? 1 : -1, z = 5 + k * 2.3;
   const X = s * (LW + 5.2 + (k % 3) * .8), pp = P(X, 0, z);
   items.push({ z: z + 2.2, svg: tree(pp[0], pp[1], (4.4 + (k % 4) * .5) * f / z) });
  }
  [-1, 1].forEach((s) => {
   const hs = spec.filter((o) => o.s === s).sort((a, b) => a.z0 - b.z0);
   for (let k = 0; k < hs.length; k += 1) {
    const a = hs[k], zA = a.z0 + D, zB = k + 1 < hs.length ? hs[k + 1].z0 : zA + 1.2;
    const off = Math.min(a.off, k + 1 < hs.length ? hs[k + 1].off : a.off) - .1;
    const q = (Y, z) => P(s * (LW + off), Y, z);
    let g = poly([q(0, zA), q(0, zB), q(.75, zB), q(.75, zA)], '#0f1520');
    g += pale(pts([q(.75, zA), q(.75, zB)]), lw, .3) + pale(pts([q(0, zB), q(.75, zB)]), lw, .18);
    let bs = '';
    for (let b = 0; b < 3; b += 1) {
     const zb = lerp(zA, zB, (b + .5) / 3), c = P(s * (LW + off + .3 + (b % 2) * .15), .85 + (b % 2) * .1, zb), r = (.34 + (b % 2) * .08) * f / zb;
     bs += ell(c[0], c[1], r, r * .85, '#0a0e13') + pale(`M${F(c[0] - r * .8)} ${F(c[1] - r * .4)}A${F(r)} ${F(r * .85)} 0 0 1 ${F(c[0] + r * .2)} ${F(c[1] - r * .85)}`, lw, .2);
    }
    items.push({ z: zA + .1, svg: g + bs });
   }
  });
  const lamp = (z, s) => {
   const b = P(s * (LW - .15), 0, z), t = P(s * (LW - .15), 3.0, z), a = P(s * (LW - .75), 3.1, z);
   const sw = Math.max(.8, f / z * .035);
   let q = strokeP(pts([b, t]), '#fff', sw, 'stroke-opacity=".55" stroke-linecap="round"') + strokeP(pts([t, a]), '#fff', sw, 'stroke-opacity=".55" stroke-linecap="round"');
   q += circ(a[0], a[1], Math.max(1.3, f / z * .12), '#cdd3dc', 'opacity=".65"');
   return q;
  };
  items.push({ z: 8.6, svg: lamp(8.6, 1) }, { z: 13.8, svg: lamp(13.8, -1) });
  const wires = [[5.6, 3.9], [10.2, 3.7]].map(([z, Y]) => {
   const a = P(-LW - .5, Y, z), b = P(LW + .5, Y, z), sag = .5 * f / z;
   const pa = P(-LW - .5, Y - 1.1, z), pb = P(LW + .5, Y - 1.1, z);
   return pale(`M${F(a[0])} ${F(a[1])}Q${F(vx)} ${F((a[1] + b[1]) / 2 + sag * 1.6)} ${F(b[0])} ${F(b[1])}`, .8, .3) + pale(`M${F(a[0])} ${F(a[1])}Q${F(vx)} ${F((a[1] + b[1]) / 2 + sag * 2.4)} ${F(b[0])} ${F(b[1])}`, .7, .2);
  });
  items.push({ z: 5.6, svg: wires[0] }, { z: 10.2, svg: wires[1] });
  items.sort((a, b) => b.z - a.z);
  spec.filter((o) => o.s === tgSide).forEach((o) => { land += shadowQ(tgSide * (LW + o.off), o.z0, o.z0 + D, 3.1); });
  [[8.6, 1], [13.8, -1]].forEach(([z, s]) => {
   const X = s * (LW - .15);
   land += poly([P(X - .05, 0, z), P(X + .05, 0, z), P(X + .05 + ga * 3.1, 0, Math.max(1.7, z - ka * 3.1)), P(X - .05 + ga * 3.1, 0, Math.max(1.7, z - ka * 3.1))], '#06080b', 'opacity=".55"');
  });
  L.push({ cls: 'land', inner: land });
  L.push({ cls: 'houses', inner: items.map((it) => it.svg).join('') + smokes.join('') });
  const tg = targetInfo;
  const figX = tg.s * (LW + tg.off - .8), figZ = tg.dz;
  const wps = [[-.45, 3.0]];
  order.slice(0, 5).forEach((o) => wps.push([o.s * (LW + o.off - .75), o.doorZ]));
  wps.push([figX - tg.s * .35, figZ - 1.1]);
  const cr = (p0, p1, p2, p3, t) => {
   const t2 = t * t, t3 = t2 * t;
   return [0, 1].map((k) => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
  };
  const dense = [], wpAt = [];
  for (let k = 0; k < wps.length - 1; k += 1) {
   const p0 = wps[Math.max(0, k - 1)], p1 = wps[k], p2 = wps[k + 1], p3 = wps[Math.min(wps.length - 1, k + 2)];
   wpAt.push(dense.length);
   for (let t = 0; t < 1; t += .05) dense.push(cr(p0, p1, p2, p3, t));
  }
  wpAt.push(dense.length); dense.push(wps[wps.length - 1]);
  const arc = [0];
  for (let k = 1; k < dense.length; k += 1) arc.push(arc[k - 1] + Math.hypot(dense[k][0] - dense[k - 1][0], dense[k][1] - dense[k - 1][1]));
  const gap = .4, dots = [], wpDot = [];
  let nextWp = 1;
  for (let d = 0, kk = 0; d <= arc[arc.length - 1]; d += gap, kk += 1) {
   let j = 1; while (j < arc.length - 1 && arc[j] < d) j += 1;
   const t = (d - arc[j - 1]) / Math.max(1e-6, arc[j] - arc[j - 1]);
   const q = [lerp(dense[j - 1][0], dense[j][0], t), lerp(dense[j - 1][1], dense[j][1], t)];
   const dx = dense[j][0] - dense[j - 1][0], dz2 = dense[j][1] - dense[j - 1][1], dl = Math.hypot(dx, dz2) || 1;
   const side = kk % 2 ? 1 : -1;
   const X = q[0] + (-dz2 / dl) * .11 * side, Z = q[1] + (dx / dl) * .11 * side;
   dots.push([X, Z]);
   while (nextWp < wpAt.length && wpAt[nextWp] <= j) { wpDot[nextWp] = kk; nextWp += 1; }
  }
  let tr = '';
  const dy = dots.map(([X, Z]) => P(X, 0, Z)[1]), yB = Math.max(...dy) + 14, yT = Math.min(...dy) - 8;
  dots.forEach(([X, Z], k) => {
   const q = P(X, 0, Z), r = (.085 + .0 * Z) * f / Z;
   const rx = Math.max(1.4, r), ry = Math.max(.9, r * 1.2 * ch / Z);
   tr += `<g class="dt">${ell(q[0], q[1] + ry * .5, rx * 1.15, ry * 1.1, '#05070a', 'opacity=".4"')}${ell(q[0], q[1], rx, ry, k < dots.length * .4 ? C.a2 : C.a1)}</g>`;
  });
  L.push({ cls: 'trail', inner: `<g class="dts" data-a="${F(yT)}" data-b="${F(yB)}">${tr}</g>` });
  let lit = '';
  order.slice(0, 5).forEach((o, k) => {
   const grp = litGroups.find((g) => g.o === o);
   lit += `<g class="lw" data-k="${F(((yB - dy[wpDot[k + 1] != null ? wpDot[k + 1] : k * 6]) / (yB - yT)) * 100) / 100}">${grp.svg}</g>`;
  });
  L.splice(L.length - 1, 0, { cls: 'lit', inner: lit });
  const fp = P(figX, 0, figZ);
  const Hf = 1.75 * f / figZ * 1.4, dir = tg.s;
  let fg = '';
  const sTip = (() => { const t = Math.min(1, (figZ - 1.9) / (ka * 1.75)); return P(figX + ga * 1.75 * t, 0, figZ - ka * 1.75 * t); })();
  const sw0 = Hf * .13;
  const lampPos = [fp[0] - dir * Hf * .17, fp[1] - Hf * .36];
  [[1.15, C.a5], [.8, '#4a3010'], [.5, C.a4], [.25, C.a3]].forEach(([r, col]) => { fg += ell(fp[0] - dir * Hf * .12, fp[1] + 1, r * Hf * .55, r * Hf * .13, col); });
  fg += poly([[fp[0] - sw0, fp[1]], [fp[0] + sw0, fp[1]], [sTip[0] + sw0 * .4, sTip[1]], [sTip[0] - sw0 * .4, sTip[1]]], '#05070a', 'opacity=".8"');
  const bx = fp[0], by = fp[1], r = Hf * .085;
  fg += rect(bx - Hf * .125, by - Hf * .36, Hf * .1, Hf * .36, C.a3, `rx="${F(Hf * .04)}"`) + rect(bx + Hf * .025, by - Hf * .36, Hf * .1, Hf * .36, C.a3, `rx="${F(Hf * .04)}"`);
  fg += rect(bx - Hf * .14, by - Hf * .8, Hf * .28, Hf * .46, C.a3, `rx="${F(Hf * .14)}"`);
  fg += rect(dir > 0 ? bx + Hf * .02 : bx - Hf * .14 - .0, by - Hf * .8, Hf * .12, Hf * .46, C.a1, `rx="${F(Hf * .06)}"`);
  fg += circ(bx, by - Hf + r, r, C.a1);
  const sh1 = [bx + dir * Hf * .08, by - Hf * .72];
  const hand = [bx + dir * Hf * .33, by - Hf * .93];
  fg += strokeP(pts([sh1, [bx + dir * Hf * .3, by - Hf * .84], hand]), C.a2, Hf * .075, 'stroke-linecap="round" stroke-linejoin="round"');
  fg += circ(hand[0], hand[1], Hf * .05, C.a1);
  fg += strokeP(pts([[bx + dir * Hf * .06, by - Hf * .7], [lampPos[0] + dir * Hf * .02, lampPos[1] - Hf * .08]]), C.a3, Hf * .06, 'stroke-linecap="round"');
  fg += strokeP(pts([lampPos, [lampPos[0], lampPos[1] - Hf * .1]]), '#fff', .7, 'stroke-opacity=".6"');
  const lr = Math.max(2, Hf * .055);
  fg += `<g class="ring" data-css="transform-origin:${F(lampPos[0])}px ${F(lampPos[1])}px">${circ(lampPos[0], lampPos[1], lr * 2.6, 'none', `stroke="${C.a2}" stroke-width="${F(Math.max(.9, u))}" stroke-opacity=".9"`)}</g>`;
  fg += circ(lampPos[0], lampPos[1], lr * 1.5, C.a4) + circ(lampPos[0], lampPos[1], lr, C.a1);
  L.push({ cls: 'fig', inner: fg });
  return { layers: L, kind: 'doorstep' };
 }
 S.register('doorstep', {
  build: doorstep,
  enter(plate, d, ctx) {
   const at = plate.__at || ((p) => p), g = plate.querySelector('.dts'), a = at([0, +g.dataset.a])[1], b = at([0, +g.dataset.b])[1], T = 1400;
   ctx.anim(ctx.lay('trail'), [{ clipPath: `inset(${b}px 0 0 0)` }, { clipPath: `inset(${a}px 0 0 0)` }], { delay: d, duration: T, easing: 'linear' });
   plate.querySelectorAll('.lw').forEach((el) => {
    ctx.anim(el, [{ opacity: 0 }, { opacity: 1 }], { delay: d + (+el.dataset.k) * T, duration: 240, easing: 'steps(3)' });
   });
   const end = d + T + 120;
   const ring = plate.querySelector('.ring');
   ctx.anim(ring, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(2)', opacity: 1, offset: .5 }, { transform: 'scale(1)', opacity: 1 }], { delay: end, duration: 640 });
   return end + 700;
  },
 });
 /* ========================================================================================
  LISTENING: a wall of gauges, a lit window with two people talking, one person turning toward it
  ======================================================================================== */
 function gauge(cx, cy, r, ang, lwv, acc) {
  const pt = (a, rr) => [cx + Math.sin(a * Math.PI / 180) * rr, cy - Math.cos(a * Math.PI / 180) * rr];
  let s = circ(cx, cy, r, '#090c11') + `<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${F(lwv * 1.2)}"/>`;
  s += circ(cx, cy, r * .86, '#111822') + `<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * .86)}" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".7"/>`;
  let tk = '', tm = '';
  for (let k = 0; k <= 24; k += 1) {
   const a = -135 + 270 * k / 24, major = k % 3 === 0;
   const p0 = pt(a, r * (major ? .6 : .69)), p1 = pt(a, r * .78);
   if (major) tk += `M${F(p0[0])} ${F(p0[1])}L${F(p1[0])} ${F(p1[1])}`; else tm += `M${F(p0[0])} ${F(p0[1])}L${F(p1[0])} ${F(p1[1])}`;
  }
  s += pale(tk, Math.max(.8, r * .028), .7) + pale(tm, .6, .38);
  const za = pt(70, r * .5), zb = pt(135, r * .5);
  s += pale(`M${F(za[0])} ${F(za[1])}A${F(r * .5)} ${F(r * .5)} 0 0 1 ${F(zb[0])} ${F(zb[1])}`, Math.max(1, r * .06), .2, 'stroke-linecap="butt"');
  const ga = pt(-128, r * .8), gb = pt(-40, r * .8);
  s += pale(`M${F(ga[0])} ${F(ga[1])}A${F(r * .8)} ${F(r * .8)} 0 0 1 ${F(gb[0])} ${F(gb[1])}`, Math.max(.8, r * .04), .12);
  const tip = pt(ang, r * .74), tail = pt(ang + 180, r * .18), l1 = pt(ang + 90, r * .045), l2 = pt(ang - 90, r * .045);
  acc.s += `<g class="nd" data-css="transform-origin:${F(cx)}px ${F(cy)}px">${fillP(`M${F(tip[0])} ${F(tip[1])}L${F(l1[0])} ${F(l1[1])}L${F(tail[0])} ${F(tail[1])}L${F(l2[0])} ${F(l2[1])}Z`, '#e8ecf2', 'opacity=".9"')}</g>`;
  acc.s += circ(cx, cy, r * .095, '#c7cdd6') + circ(cx, cy, r * .04, '#0a0d12');
  return s;
 }
 function barChart(x, y, w, h, lwv, acc) {
  let s = rect(x, y, w, h, '#0a0e14') + pale(pts([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true), lwv, .38);
  let gr = '';
  [.25, .5, .75].forEach((k) => { gr += `M${F(x + 3)} ${F(y + h * k)}H${F(x + w - 3)}`; });
  s += pale(gr, .6, .09, 'stroke-dasharray="2 3"');
  const pad = w * .07, n = 9, bw = (w - pad * 2) / n;
  const hs = [.34, .5, .42, .68, .58, .84, .55, .9, .72];
  const base = y + h - h * .1;
  for (let i = 0; i < n; i += 1) {
   const bh = (h * .78) * hs[i], bx = x + pad + i * bw + bw * .18, bwd = bw * .64;
   acc.s += `<g class="bar" data-css="transform-origin:${F(bx + bwd / 2)}px ${F(base)}px">${rect(bx, base - bh, bwd, bh, '#18212e')}${pale(`M${F(bx)} ${F(base - bh)}H${F(bx + bwd)}`, lwv * 1.1, .7)}${pale(`M${F(bx)} ${F(base - bh)}V${F(base)}`, .6, .3)}</g>`;
  }
  s += pale(`M${F(x + pad * .6)} ${F(base)}H${F(x + w - pad * .6)}M${F(x + pad * .6)} ${F(y + h * .08)}V${F(base)}`, .8, .5);
  return s;
 }
 function lineChart(x, y, w, h, lwv) {
  let s = rect(x, y, w, h, '#0a0e14') + pale(pts([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true), lwv, .38);
  let gr = '';
  [.25, .5, .75].forEach((k) => { gr += `M${F(x + 3)} ${F(y + h * k)}H${F(x + w - 3)}`; });
  for (let k = 1; k < 8; k += 1) gr += `M${F(x + w * k / 8)} ${F(y + 3)}V${F(y + h - 3)}`;
  s += pale(gr, .6, .08, 'stroke-dasharray="2 3"');
  const v = [.62, .45, .7, .3, .55, .2, .5, .38, .76, .28, .6, .18, .46];
  const P_ = v.map((t, i) => [x + w * .06 + (w * .88) * i / (v.length - 1), y + h * (.12 + .76 * t)]);
  s += poly(P_.concat([[P_[P_.length - 1][0], y + h * .92], [P_[0][0], y + h * .92]]), '#fff', 'opacity=".04"');
  s += ln(P_, '#fff', lwv * 1.1, .78, 'stroke-linejoin="round"');
  P_.forEach((q) => { s += circ(q[0], q[1], Math.max(1, lwv * 1.1), '#0a0e14', `stroke="#fff" stroke-opacity=".7" stroke-width=".7"`); });
  s += pale(`M${F(x + w * .04)} ${F(y + h * .92)}H${F(x + w * .96)}M${F(x + w * .04)} ${F(y + h * .08)}V${F(y + h * .92)}`, .8, .5);
  return s;
 }
 function listening(w, h) {
  const wide = w >= 760;
  const u = K.unit(w, h), R = K.rnd(77), lw = Math.max(.8, u);
  const yg = h * (wide ? .655 : .74), yh = h * (wide ? .605 : .655);
  const G = wide ? { x0: w * .138, x1: w * .413, y0: h * .098 } : { x0: w * .035, x1: w * .455, y0: h * .135 };
  const Hs = wide ? { x0: w * .568, x1: w * .92, top: h * .25, roof: h * .147 } : { x0: w * .615, x1: w + 10, top: h * .385, roof: h * .305 };
  const Wn = wide ? { x0: w * .634, x1: w * .849, y0: h * .286, y1: h * .554 } : { x0: w * .665, x1: w * .945, y0: h * .45, y1: h * .675 };
  const fig = wide ? { x: w * .559, H: h * .22 } : { x: w * .55, H: h * .205 };
  const L = [];
  const fake = { x: w * .45, y: yh + 10, r: h * .06 };
  let sky = K.skyBands(w, yh * 1.01, [1.5, 1.25, 1.05, .92, .85, .8, .8]) + K.stars(R, w, yh, Math.round(44 * Math.min(2, w / 390)), null, u);
  sky += K.streaks(R, w, yh, fake.x, h * .085, u, 10, w * 1.1);
  const horizonStart = wide ? w * .55 : 0;
  sky += rect(horizonStart, yh - 70 * u, w, 70 * u + 1, '#171310') + rect(horizonStart, yh - 46 * u, w, 46 * u + 1, '#241a10') + rect(horizonStart, yh - 30 * u, w, 30 * u + 1, C.a5) + rect(horizonStart, yh - 14 * u, w, 14 * u + 1, '#4a3010') + rect(horizonStart, yh - 5 * u, w, 5 * u + 1, C.a3) + rect(horizonStart, yh - 1.6 * u, w, 1.8 * u, C.a2, 'opacity=".9"');
  L.push({ cls: 'sky', inner: sky });
  const far = K.ridge(w, yh - 1, 15 * u * (wide ? 1.8 : 1), 19, { sharp: .35, rough: .06 });
  const far2 = K.ridge(w, yh + 3 * u, 6 * u * (wide ? 1.8 : 1), 61, { rough: .05 });
  const ridgeLight = (p, reach) => K.rims(wide ? p.filter(([x]) => x > horizonStart) : p, fake, u, { reach: w * reach });
  let land = K.fillRidge(far, yh + 8, '#131a26') + ridgeLight(far, .5) + K.fillRidge(far2, yh + 8, '#0e131b') + ridgeLight(far2, .4);
  [[.93, 30], [.975, 20]].forEach(([fx, hh]) => {
   const idx = Math.round(fx * (far.length - 1));
   land += K.pylon(fx * w, far[idx][1] + 2 * u, hh * 1.5 * u * (wide ? 1.6 : 1), '#fff', .45);
  });
  land += rect(0, yh + 4 * u, w, h - yh, '#0c1017') + rect(horizonStart, yh + 4 * u, w, 11 * u, '#4a3010') + rect(horizonStart, yh + 15 * u, w, 14 * u, '#2a1c0c') + rect(horizonStart, yh + 29 * u, w, yg - yh - 20 * u, '#21170c') + rect(horizonStart, yg + 9 * u, w, 24 * u, '#17110a');
  let gl = '';
  for (let k = 1; k <= 10; k += 1) { const y = yh + 6 * u + (h - yh) * Math.pow(k / 10, 1.6); gl += `M${F(horizonStart)} ${F(y)}H${F(w)}`; }
  land += pale(gl, .7, .05);
  L.push({ cls: 'land', inner: land });
  const Wg = G.x1 - G.x0, Hg = yg - G.y0;
  const gx = (t) => G.x0 + Wg * t, gy = (t) => G.y0 + Hg * t;
  let gw = '';
  gw += rect(G.x0 + Wg * .06, yg - 4 * u, Wg * .88, 8 * u, '#0a0d12') + pale(`M${F(G.x0 + Wg * .06)} ${F(yg - 4 * u)}H${F(G.x0 + Wg * .94)}`, lw, .35);
  gw += rect(G.x0, G.y0, Wg, Hg, '#0e131b') + poly([[G.x1, G.y0 + 4 * u], [G.x1 + 7 * u, G.y0 + 8 * u], [G.x1 + 7 * u, yg - 2], [G.x1, yg]], '#080b10');
  gw += rect(G.x0, G.y0, Wg, 9 * u, '#0a0d12');
  gw += pale(pts([[G.x0, yg], [G.x0, G.y0], [G.x1, G.y0], [G.x1, yg]]), lw * 1.2, .42) + pale(pts([[G.x1 + 7 * u, G.y0 + 8 * u], [G.x1 + 7 * u, yg - 2]]), lw, .28) + pale(pts([[G.x1, G.y0], [G.x1 + 7 * u, G.y0 + 8 * u]]), lw, .3);
  let seam = '';
  [.075, .385, .565, .735, .915].forEach((t) => { seam += `M${F(G.x0)} ${F(gy(t))}H${F(G.x1)}`; });
  gw += pale(seam, .7, .14);
  [.07, .385, .565, .735, .915].forEach((t) => { [.025, .975].forEach((a) => { gw += circ(gx(a), gy(t) + 4 * u, Math.max(.8, u * .9), '#fff', 'opacity=".25"'); }); });
  const nI = 9;
  for (let i = 0; i < nI; i += 1) {
   const cx = gx(.12 + .76 * i / (nI - 1)), cy = gy(.04), r = Math.max(1.8, Wg * .012);
   if (i === 6) gw += circ(cx, cy, r * .95, C.a1);
   else if (i % 3 === 0) gw += circ(cx, cy, r, '#fff', 'opacity=".55"');
   else gw += circ(cx, cy, r, 'none', `stroke="#fff" stroke-opacity=".4" stroke-width=".8"`);
  }
  const rb = wide ? Math.min(Wg * .2, Hg * .13) : Math.min(Wg * .2, Hg * .12);
  const mv = { s: '' };
  gw += gauge(gx(.31), gy(.075 + .155), rb, 58, lw, mv) + gauge(gx(.76), gy(.075 + .085), rb * .6, -35, lw, mv) + gauge(gx(.76), gy(.075 + .215), rb * .6, 92, lw, mv);
  gw += barChart(gx(.07), gy(.405), Wg * .86, Hg * .14, lw, mv);
  gw += lineChart(gx(.07), gy(.585), Wg * .86, Hg * .13, lw);
  const rs = Math.min(Wg * .13, Hg * .075);
  gw += gauge(gx(.2), gy(.835), rs, -62, lw, mv) + gauge(gx(.5), gy(.835), rs, 14, lw, mv) + gauge(gx(.8), gy(.835), rs, 110, lw, mv);
  let cab = '';
  [[.78, 38, 22], [.9, 26, 34]].forEach(([t, dx, dy]) => { cab += `M${F(gx(t))} ${F(yg)}q${F(dx * u)} ${F(dy * u)} ${F(dx * 2.2 * u)} ${F(dy * .5 * u)}`; });
  gw += pale(cab, .9, .3);
  L.push({ cls: 'gauges', inner: gw });
  L.push({ cls: 'moving', inner: mv.s });
  let hs = '';
  const hw = Hs.x1 - Hs.x0, hh = yg - Hs.top;
  hs += poly([[Hs.x0 - 12 * u, Hs.top], [Hs.x1 + 12 * u, Hs.top], [Hs.x1 - 6 * u, Hs.roof], [Hs.x0 + 12 * u, Hs.roof]], '#0a0d12');
  let tl = '';
  for (let k = 1; k < 5; k += 1) { const t = k / 5; tl += `M${F(lerp(Hs.x0 - 12 * u, Hs.x0 + 12 * u, t))} ${F(lerp(Hs.top, Hs.roof, t))}H${F(lerp(Hs.x1 + 12 * u, Hs.x1 - 6 * u, t))}`; }
  hs += pale(tl, .7, .1);
  hs += pale(`M${F(Hs.x0 + 12 * u)} ${F(Hs.roof)}H${F(Hs.x1 - 6 * u)}`, lw * 1.2, .38) + pale(pts([[Hs.x0 - 12 * u, Hs.top], [Hs.x0 + 12 * u, Hs.roof]]), lw, .38);
  const chx = Hs.x0 + hw * (wide ? .2 : .28), chw = Math.max(14, hw * .1);
  hs += rect(chx, Hs.roof - 26 * u * (wide ? 1.8 : 1), chw, 30 * u * (wide ? 1.8 : 1), '#0c1016') + pale(pts([[chx, Hs.roof + 2], [chx, Hs.roof - 26 * u * (wide ? 1.8 : 1)], [chx + chw, Hs.roof - 26 * u * (wide ? 1.8 : 1)]]), lw, .32);
  const smoke = wide ? u * .38 : u;
  hs += pale(`M${F(chx + chw / 2)} ${F(Hs.roof - 28 * u * (wide ? 1.8 : 1))}c${F(10 * u)} ${F(-10 * smoke)} ${F(-10 * u)} ${F(-20 * smoke)} ${F(4 * u)} ${F(-34 * smoke)}s${F(6 * u)} ${F(-14 * smoke)} ${F(-2 * u)} ${F(-26 * smoke)}`, lw, .22, 'stroke-linecap="round"');
  hs += rect(Hs.x0, Hs.top, hw, hh, '#141b27');
  hs += rect(Hs.x0, Hs.top, hw, 12 * u, '#0b0f15');
  hs += rect(Hs.x0, Hs.top + 12 * u, hw, 7 * u, '#101620');
  hs += rect(Hs.x0, yg - 12 * u, hw, 12 * u, '#0d1219') + pale(`M${F(Hs.x0)} ${F(yg - 12 * u)}H${F(Hs.x1)}`, .8, .22);
  hs += pale(pts([[Hs.x0, yg], [Hs.x0, Hs.top]]), lw * 1.4, .5);
  hs += rect(Hs.x0 + hw * .035, Hs.top + 4 * u, 5 * u, hh - 4 * u, '#0d1219') + pale(`M${F(Hs.x0 + hw * .035 + 5 * u)} ${F(Hs.top + 4 * u)}V${F(yg)}`, .8, .3);
  const wx0 = Wn.x0, wx1 = Wn.x1, wy0 = Wn.y0, wy1 = Wn.y1, ww = wx1 - wx0, wh = wy1 - wy0, fr = 5 * u;
  hs += rect(wx0 - fr, wy0 - fr, ww + fr * 2, wh + fr * 2, '#0b0f15') + pale(pts([[wx0 - fr, wy0 - fr], [wx1 + fr, wy0 - fr], [wx1 + fr, wy1 + fr], [wx0 - fr, wy1 + fr]], true), lw, .45);
  hs += rect(wx0, wy0, ww, wh, '#151d2a');
  hs += rect(wx0 - fr * 1.6, wy1 + fr, ww + fr * 3.2, 5 * u, '#101620') + pale(`M${F(wx0 - fr * 1.6)} ${F(wy1 + fr)}H${F(wx1 + fr * 1.6)}`, lw, .45);
  if (wide) {
   const dx0 = Hs.x1 - hw * .15, dx1 = Hs.x1 - hw * .045, dy0 = yg - 205;
   hs += rect(dx0 - 7, dy0 - 7, dx1 - dx0 + 14, yg - dy0 + 7, '#0b0f15') + rect(dx0, dy0, dx1 - dx0, yg - dy0, '#0d1219');
   hs += pale(pts([[dx0, yg], [dx0, dy0], [dx1, dy0], [dx1, yg]]), lw, .4) + pale(pts([[dx0 + 10, dy0 + 16], [dx1 - 10, dy0 + 16], [dx1 - 10, dy0 + 84], [dx0 + 10, dy0 + 84]], true) + pts([[dx0 + 10, dy0 + 104], [dx1 - 10, dy0 + 104], [dx1 - 10, yg - 22], [dx0 + 10, yg - 22]], true), .8, .2);
   hs += circ(dx1 - 12, dy0 + 100, 3, '#fff', 'opacity=".45"') + rect(dx0 - 14, yg - 7, dx1 - dx0 + 28, 7, '#10161f') + pale(`M${F(dx0 - 14)} ${F(yg - 7)}H${F(dx1 + 14)}`, lw, .3);
  }
  {
   let fp = '', fr = '';
   const fy0 = yg + 6 * u, fh = (wide ? 30 : 17) * u, step = (wide ? 22 : 13) * u;
   const fxA = Hs.x0 - 6 * u, fxB = Math.min(w, Hs.x1 + 10);
   for (let x = fxA; x <= fxB; x += step) { hs += poly([[x, fy0], [x + 3 * u, fy0 - fh], [x + 6 * u, fy0 - fh * .9 - 2], [x + 6 * u, fy0]], '#070a0e'); fp += `M${F(x + 3 * u)} ${F(fy0 - fh)}L${F(x)} ${F(fy0)}`; }
   hs += rect(fxA, fy0 - fh * .7, fxB - fxA, 2.4 * u, '#070a0e') + rect(fxA, fy0 - fh * .3, fxB - fxA, 2.4 * u, '#070a0e');
   hs += pale(fp, .7, .2) + pale(`M${F(fxA)} ${F(fy0 - fh * .7)}H${F(fxB)}`, .7, .22);
  }
  {
   let gr = '';
   for (let k = 0; k < (wide ? 40 : 22); k += 1) {
    const left = wide ? w * .542 : G.x1 + 8 * u;
    const x = left + R() * (Hs.x0 - left - 8 * u), y = yg + (4 + R() * 24) * u, hh2 = (4 + R() * 8) * u * (wide ? 1.6 : 1);
    gr += `M${F(x)} ${F(y)}l${F(-2 * u)} ${F(-hh2)}M${F(x)} ${F(y)}l${F(1 * u)} ${F(-hh2 * 1.1)}M${F(x)} ${F(y)}l${F(3.5 * u)} ${F(-hh2 * .8)}`;
   }
   hs += pale(gr, .8, .2);
  }
  L.push({ cls: 'house', inner: hs });
  let lw_ = '';
  lw_ += rect(wx0 - 14 * u, wy0 - 14 * u, ww + 28 * u, wh + 28 * u, C.a5, 'opacity=".8"') + rect(wx0 - 7 * u, wy0 - 7 * u, ww + 14 * u, wh + 14 * u, '#3a260e');
  lw_ += rect(wx0, wy0, ww, wh, C.a2);
  lw_ += rect(wx0, wy0, ww, wh * .62, C.a1, 'opacity=".95"') + rect(wx0, wy0 + wh * .62, ww, wh * .38, C.a2);
  lw_ += rect(wx0, wy0 + wh * .86, ww, wh * .14, C.a3);
  const lampX = wx0 + ww * .5, lampY = wy0 + wh * .27;
  lw_ += poly([[lampX - ww * .05, lampY], [lampX + ww * .05, lampY], [lampX + ww * .34, wy0 + wh * .86], [lampX - ww * .34, wy0 + wh * .86]], '#ffc247', 'opacity=".55"');
  lw_ += poly([[lampX - ww * .03, lampY], [lampX + ww * .03, lampY], [lampX + ww * .17, wy0 + wh * .86], [lampX - ww * .17, wy0 + wh * .86]], '#ffd27a', 'opacity=".5"');
  const dk = '#24160a', dk2 = '#170e06';
  lw_ += strokeP(pts([[lampX, wy0], [lampX, lampY - ww * .03]]), dk, Math.max(1, u));
  lw_ += poly([[lampX - ww * .075, lampY + ww * .03], [lampX - ww * .03, lampY - ww * .035], [lampX + ww * .03, lampY - ww * .035], [lampX + ww * .075, lampY + ww * .03]], dk) + ell(lampX, lampY + ww * .042, ww * .045, ww * .016, '#fff0c8');
  const tY = wy0 + wh * .66, tw = ww * .3;
  lw_ += rect(lampX - tw / 2, tY, tw, wh * .035, dk) + rect(lampX - tw * .06, tY + wh * .035, tw * .12, wh * .2, dk) + rect(lampX - tw * .26, wy1 - wh * .028, tw * .52, wh * .028, dk);
  lw_ += rect(lampX - tw * .12, tY - wh * .045, tw * .09, wh * .045, dk2, 'rx="1"') + rect(lampX + tw * .1, tY - wh * .035, tw * .1, wh * .035, dk2, 'rx="1"');
  const fh = wh * .5;
  const sit = (cx, dir, lean, hand) => {
   const bw = fh * .22, by = tY - fh * .1, r = fh * .075;
   let s = '';
   s += rect(cx - bw * .8, wy1 - fh * .27, bw * 1.6, fh * .27, dk, `rx="${F(fh * .05)}"`);
   s += `<g transform="rotate(${lean * dir} ${F(cx)} ${F(tY + fh * .05)})">` + rect(cx - bw / 2, tY - fh * .5, bw, fh * .6, dk, `rx="${F(bw / 2)}"`) + circ(cx + dir * fh * .03, tY - fh * .5 - r * 1.1, r, dk) + '</g>';
   if (hand) s += strokeP(pts([[cx + dir * bw * .3, tY - fh * .36], [cx + dir * fh * .27, tY - fh * .42], [cx + dir * fh * .31, tY - fh * .6]]), dk, fh * .06, 'stroke-linecap="round" stroke-linejoin="round"');
   else s += strokeP(pts([[cx + dir * bw * .2, tY - fh * .34], [cx + dir * fh * .3, tY - fh * .14]]), dk, fh * .06, 'stroke-linecap="round"');
   return s;
  };
  lw_ += sit(lampX - ww * .27, 1, 12, false) + sit(lampX + ww * .27, -1, 0, true);
  lw_ += rect(wx0, wy0 + wh * .16, ww, 3 * u, dk2, 'opacity=".9"');
  lw_ += fillP(`M${F(wx0)} ${F(wy0)}H${F(wx0 + ww * .13)}Q${F(wx0 + ww * .06)} ${F(wy0 + wh * .45)} ${F(wx0 + ww * .1)} ${F(wy1)}H${F(wx0)}Z`, '#2d1c0a') + fillP(`M${F(wx1)} ${F(wy0)}H${F(wx1 - ww * .13)}Q${F(wx1 - ww * .06)} ${F(wy0 + wh * .45)} ${F(wx1 - ww * .1)} ${F(wy1)}H${F(wx1)}Z`, '#2d1c0a');
  lw_ += strokeP(pts([[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]], true), '#fff', lw * 1.1, 'stroke-opacity=".5"');
  lw_ += rect(wx0 - fr * 1.6, wy1 + fr, ww + fr * 3.2, 5 * u, '#6a4415') + pale(`M${F(wx0 - fr * 1.6)} ${F(wy1 + fr)}H${F(wx1 + fr * 1.6)}`, lw, .45);
  L.push({ cls: 'win', inner: lw_ });
  const pa = wx0 - fr, pb = wx1 + fr, py1 = yg + 2 * u, pd = (wide ? 110 : 62) * 1, sh = (wide ? 170 : 78);
  let pool = poly([[pa - 14 * u, py1], [pb + 14 * u, py1], [pb - sh * .45 - 12 * u, py1 + pd * 1.18], [pa - sh - 26 * u, py1 + pd * 1.18]], '#3a260e');
  pool += poly([[pa, py1], [pb, py1], [pb - sh * .42, py1 + pd * .72], [pa - sh * .9, py1 + pd * .72]], C.a4, 'opacity=".95"');
  pool += poly([[pa + ww * .1, py1], [pb - ww * .1, py1], [pb - ww * .1 - sh * .3, py1 + pd * .38], [pa + ww * .1 - sh * .62, py1 + pd * .38]], C.a3, 'opacity=".9"');
  pool += poly([[lerp(pa, pb, .5) - 2 * u, py1], [lerp(pa, pb, .5) + 2 * u, py1], [lerp(pa, pb, .5) + 2 * u - sh * .2, py1 + pd * .38], [lerp(pa, pb, .5) - 2 * u - sh * .3, py1 + pd * .38]], C.a4);
  L.push({ cls: 'pool', inner: pool });
  const fx = fig.x, fy = yg + 8 * u, H = fig.H;
  let fs = '';
  const tipx = fx - H * (wide ? .47 : 2.4), tipy = fy + H * .17;
  fs += poly([[fx + H * .06, fy - H * .05], [fx + H * .1, fy + H * .06], [tipx, tipy + H * .07], [tipx - H * .03, tipy - H * .01]], '#030405', 'opacity=".85"');
  if (!wide) fs += pale(`M${F(fx - H * 1.6)} ${F(fy + H * .09)}H${F(fx - H * .5)}M${F(fx - H * 1.1)} ${F(fy + H * .17)}H${F(fx - H * .2)}`, .7, .08, 'stroke-dasharray="6 9"');
  L.push({ cls: 'shadow', inner: fs });
  const bodyC = '#1d2638', trouC = '#161e2c';
  const hipX = fx - H * .01, hipY = fy - H * .42;
  const leg = (hx_, fxx, col, wT, wB) => {
   const dx = fxx - hx_, dy = fy - hipY, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
   return fillP(pts([[hx_ + nx * wT / 2, hipY + ny * wT / 2], [fxx + nx * wB / 2, fy + ny * wB / 2], [fxx - nx * wB / 2, fy - ny * wB / 2], [hx_ - nx * wT / 2, hipY - ny * wT / 2]], true), col, `stroke="${col}" stroke-width="${F(H * .02)}" stroke-linejoin="round"`)
    + ell(fxx + (dx > 0 ? H * .035 : H * .02), fy - H * .012, H * .07, H * .03, col);
  };
  const legs = (col, dx, k) => leg(hipX - H * .02 + dx, fx - H * .15 + dx, col, H * .13 * k, H * .09 * k) + leg(hipX + H * .03 + dx, fx + H * .15 + dx, col, H * .13 * k, H * .09 * k);
  const torso = (col, dx, k) => `<g transform="rotate(6 ${F(hipX)} ${F(hipY)})">${rect(fx - H * .145 + dx, fy - H * .85, H * .29 * k, H * .5, col, `rx="${F(H * .145)}"`)}</g>`;
  const head = (col, dx, k) => circ(fx + H * .04 + dx, fy - H * .945, H * .09 * k, col);
  let rim = legs(C.a3, H * .02, 1.04) + torso(C.a3, H * .02, 1.0) + head(C.a3, H * .02, 1.08);
  rim += legs(C.a1, H * .036, 1.0) + torso(C.a1, H * .04, .98) + head(C.a1, H * .034, 1.03);
  L.push({ cls: 'rimfig', inner: rim });
  let body = legs(trouC, 0, 1) + torso(bodyC, 0, 1.0) + head(bodyC, 0, 1.0);
  body += `<g transform="rotate(-7 ${F(fx - H * .03)} ${F(fy - H * .55)})">${rect(fx - H * .12, fy - H * .66, H * .22, H * .3, '#070a0e', `rx="${F(H * .012)}"`)}${pale(pts([[fx - H * .12, fy - H * .66], [fx + H * .1, fy - H * .66], [fx + H * .1, fy - H * .36], [fx - H * .12, fy - H * .36]], true), Math.max(.7, H * .009), .6)}${rect(fx - H * .045, fy - H * .685, H * .09, H * .035, '#c7cdd6', 'opacity=".75"')}${pale(`M${F(fx - H * .08)} ${F(fy - H * .58)}H${F(fx + H * .06)}M${F(fx - H * .08)} ${F(fy - H * .52)}H${F(fx + H * .06)}M${F(fx - H * .08)} ${F(fy - H * .46)}H${F(fx + H * .02)}`, .6, .22)}</g>`;
  body += strokeP(pts([[fx + H * .07, fy - H * .76], [fx + H * .0, fy - H * .52], [fx - H * .04, fy - H * .45]]), bodyC, H * .07, 'stroke-linecap="round" stroke-linejoin="round"');
  body += pale(`M${F(fx - H * .13)} ${F(fy - H * .8)}Q${F(fx - H * .16)} ${F(fy - H * .6)} ${F(fx - H * .125)} ${F(fy - H * .46)}`, Math.max(.7, H * .008), .26);
  L.push({ cls: 'fig', inner: body });
  if (wide) {
   // Set the instruments back above the reading column and bring the listener toward the window.
   for (const layer of L) {
    if (['gauges', 'moving'].includes(layer.cls)) layer.inner = `<g transform="translate(${F(w*.075)} ${F(h*.048)}) scale(.84 .43)">${layer.inner}</g>`;
    if (['rimfig', 'fig', 'shadow'].includes(layer.cls)) layer.inner = `<g transform="translate(${F(w*.046)} 0)">${layer.inner}</g>`;
    if (layer.cls === 'pool') layer.inner = `<g transform="translate(${F(w*.225)} 0) scale(.83 1)">${layer.inner}</g>`;
   }
   L.splice(2, 0, { cls: 'bank', inner: K.quietBank(w, h, .343, .62, '#222d3b') });
  }
  return { layers: L, kind: 'listening' };
 }
 S.register('listening', {
  build: listening,
  enter(plate, d, ctx) {
   plate.querySelectorAll('.nd').forEach((el, i) => {
    const dir = i % 2 ? 1 : -1;
    ctx.anim(el, [{ transform: `rotate(${dir * -70}deg)` }, { transform: `rotate(${dir * 14}deg)`, offset: .62 }, { transform: `rotate(${dir * -5}deg)`, offset: .82 }, { transform: 'rotate(0deg)' }], { delay: d + i * 36, duration: 560 });
   });
   plate.querySelectorAll('.bar').forEach((el, i) => {
    ctx.anim(el, [{ transform: 'scaleY(.06)' }, { transform: 'scaleY(1)' }], { delay: d + 420 + i * 40, duration: 420, easing: 'steps(4)' });
   });
   ctx.anim(ctx.lay('win'), [{ opacity: 0 }, { opacity: 1 }], { delay: d + 980, duration: 300, easing: 'steps(3)' });
   ctx.anim(ctx.lay('pool'), [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: d + 1150, duration: 620, easing: 'cubic-bezier(.45,0,.2,1)' });
   ctx.anim(ctx.lay('rimfig'), [{ opacity: 0 }, { opacity: 1 }], { delay: d + 1750, duration: 420 });
   return d + 2250;
  },
 });
 /* ========================================================================================
  HOLLOW-QUEUE: high angle over a market square, a long line of outlines, two of them solid
  ======================================================================================== */
 const cube = (x, y, a, b, hgt, top, front, side, rim, lwv) => {
  const bx = -b * .55, by = -b * .75;
  let s = poly([[x, y - hgt], [x + bx, y - hgt + by], [x + bx, y + by], [x, y]], side);
  s += poly([[x, y - hgt], [x + a, y - hgt], [x + a, y], [x, y]], front);
  s += poly([[x, y - hgt], [x + a, y - hgt], [x + a + bx, y - hgt + by], [x + bx, y - hgt + by]], top);
  s += strokeP(pts([[x + bx, y - hgt + by], [x, y - hgt], [x, y]]) + pts([[x, y - hgt], [x + a, y - hgt]]), '#fff', lwv, `stroke-opacity="${rim}"`);
  return s;
 };
 function hollowQueue(w, h) {
  const wide = w >= 760, R = K.rnd(93), u = Math.min(w / (wide ? 1440 : 390), h / (wide ? 900 : 490));
  const cx = w * (wide ? .82 : .735), cy = h * (wide ? .286 : .267), k = u * (wide ? 2.07 : 1);
  const at = (x, y) => [cx + x * k, cy + y * k];
  const mark = (x, y, a, b, fill) => rect(...at(x, y), a * k, b * k, fill);
  const hy = h * .09;
  const sky = K.skyBands(w, hy + 4, [1.4, 1.2, 1, .9, .8, .75, .7]);
  const roofline = K.ridge(w, hy, 15 * u, 24, { step: 5, rough: .09 });
  let court = K.fillRidge(roofline, h, '#2c333c');
  // The lit paving stretches away from the striped stall; the left is open square.
  const paving = (y) => [[0, y * h], [.38 * w, (y + .026) * h], [w, (y + .12) * h]];
  [[.83, '#323940'], [.67, '#3b3e43'], [.48, '#443f3d'], [.29, '#51463b'], [.12, '#5d4d3c']].forEach(([y, col]) => {
   court += poly([[0, hy], [w, hy], ...paving(y).reverse()], col);
  });
  for (let i = 0; i < 23; i += 1) {
   const y = .102 + .91 * (i / 23) ** 1.5, a = paving(y);
   court += ln(a, '#c5b59c', .73 * u, .24);
   const t = Math.max(.008, y - .09), row = Math.floor(14 / (1 + t));
   for (let j = 0; j < row; j += 1) {
    const x = (j + (i % 2 ? .55 : .09)) / row, py = (y + (x < .38 ? x * .068 : .026 + (x - .38) * .152)) * h;
    court += ln([[x * w, py], [x * w + t * w * (x - .68) * .075, py + (3 + t * 20) * u]], '#111820', u, .42);
   }
  }
  const arcade = K.ridge(w, hy - 6 * u, 11 * u, 12, { step: 10 });
  let far = K.fillRidge(arcade, hy + 3 * u, '#171d26');
  for (let i = 0; i < 18; i += 1) {
   const x = w * (.015 + .052 * i), top = hy - (4 + R() * 11) * u;
   far += rect(x, top, (8 + R() * 11) * u, 14 * u, '#252830') + rect(x + 3 * u, top + 4 * u, 2 * u, 4 * u, '#7e633e', 'opacity=".45"');
  }
  let stall = poly([at(-58, -13), at(40, -14), at(74, 19), at(3, 34)], '#12151c', 'opacity=".82"');
  stall += mark(-51, -47, 69, 48, '#20232a') + mark(17, -45, 25, 44, '#141c25');
  stall += K.figDark(...at(-18, -4), 39 * k);
  stall += mark(-60, -20, 103, 16, '#342b26') + mark(-60, -22, 103, 4, '#aa8050');
  stall += ln([at(-57, -45), at(-57, 4)], '#c5b59c', 2 * k, .8) + ln([at(43, -42), at(43, 3)], '#c5b59c', 2 * k, .65);
  stall += poly([at(-59, -48), at(-35, -77), at(46, -74), at(52, -42)], '#3a302c');
  for (let i = 0; i < 9; i += 1) {
   const a = i / 9, b = (i + 1) / 9;
   stall += poly([at(lerp(-35, 46, a), lerp(-77, -74, a)), at(lerp(-35, 46, b), lerp(-77, -74, b)),
    at(lerp(-67, 52, b), lerp(-47, -41, b)), at(lerp(-67, 52, a), lerp(-47, -41, a))], i % 2 ? '#303744' : '#b2956f');
  }
  stall += ln([at(-68, -47), at(52, -41)], '#d4bd97', 1.2 * k, .88);
  for (const [x, y] of [[-70, 3], [-62, 8], [46, 4]]) stall += cube(...at(x, y), 13 * k, 9 * k, 11 * k, '#77644f', '#38312d', '#24232a', .42, .7 * k);
  const P = (x, y) => [w * x, h * y];
  const route = wide ? [[.807, .306], [.71, .345], [.565, .378], [.466, .412], [.495, .465], [.685, .482], [.849, .516], [.908, .57], [.837, .65], [.693, .7], [.58, .721]]
   : [[.705, .288], [.54, .309], [.326, .347], [.15, .39], [.181, .45], [.38, .486], [.67, .524], [.844, .567], [.734, .644], [.476, .7], [.27, .744]];
  const q = route.map(([x, y]) => P(x, y));
  const sample = [];
  for (let i = 0; i < q.length - 1; i += 1) {
   const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)];
   for (let j = 0; j < 10; j += 1) {
    const t = j / 10;
    sample.push(b.map((x, l) => .5 * (2 * x + (c[l] - a[l]) * t + (2 * a[l] - 5 * x + 4 * c[l] - d[l]) * t ** 2 + (3 * x - a[l] - 3 * c[l] + d[l]) * t ** 3)));
   }
  }
  sample.push(q[q.length - 1]);
  const dist = [0];
  for (let i = 1; i < sample.length; i += 1) dist.push(dist[i - 1] + Math.hypot(sample[i][0] - sample[i - 1][0], sample[i][1] - sample[i - 1][1]));
  const ribbon = ln(sample, '#a59a85', 7 * k, .17) + ln(sample, '#d9c7a6', .72 * k, .34, 'stroke-dasharray="3 6"');
  let outlines = '', shadows = '', solid = '';
  for (let i = 0, j = 1; i < 30; i += 1) {
   const t = i / 29, target = dist[dist.length - 1] * (.018 + .965 * (.5 * t + .5 * t ** 1.65));
   while (dist[j] < target) j += 1;
   const [x, y] = sample[j - 1].map((v, l) => lerp(v, sample[j][l], (target - dist[j - 1]) / (dist[j] - dist[j - 1])));
   const H = k * lerp(14, 40, t), r = H * .097, a = H * .18;
   if (i === 10 || i === 25) {
    const coinX = x + H * .44, coinY = y - H * .79;
    shadows += K.shadow(x, y, H, .7, .65, 2.3, '#090a0f', .82);
    solid += solidFig(x, y, H) + ln([[x, y - H * .59], [coinX, coinY]], C.a2, H * .09, 1, 'stroke-linecap="round"');
    solid += `<g class="coin" data-css="transform-origin:${F(coinX)}px ${F(coinY)}px">${circ(coinX, coinY, r * 1.6, '#362619')}${circ(coinX, coinY, r * 1.24, C.a1, 'stroke="#ffe1a0" stroke-width=".9"')}</g>`;
   } else {
    const stroke = `stroke="#e0d6c3" stroke-opacity=".86" stroke-width="${F(Math.max(.95, H * .041))}"`;
    outlines += `<g class="hf">${circ(x, y - H + r, r, 'none', stroke)}${rect(x - a, y - H * .76, 2 * a, H * .48, 'none', `${stroke} rx="${F(a)}"`)}${ln([[x - a * .5, y - H * .28], [x - a * .5, y]], '#e0d6c3', H * .041, .83)}${ln([[x + a * .5, y - H * .28], [x + a * .5, y]], '#e0d6c3', H * .041, .83)}</g>`;
   }
  }
  return { layers: [{cls:'sky', inner:sky}, {cls:'court', inner:court + far}, {cls:'rope', inner:ribbon},
   {cls:'sh', inner:shadows}, {cls:'stall', inner:stall}, {cls:'queue', inner:outlines}, {cls:'solid', inner:solid}], kind:'queue' };
 }
 function solidFig(x, y, H) {
  const r = H * .085, lit = H * .15;
  return circ(x, y - H + r, r, C.a1) + rect(x - H * .14, y - H * .8, H * .28, H * .46, C.a2, `rx="${F(H * .14)}"`) + rect(x - H * .14, y - H * .8, lit, H * .46, C.a1, `rx="${F(H * .07)}"`)
   + rect(x - H * .125, y - H * .36, H * .1, H * .36, C.a2, `rx="${F(H * .04)}"`) + rect(x + H * .025, y - H * .36, H * .1, H * .36, C.a2, `rx="${F(H * .04)}"`) + rect(x - H * .125, y - H * .36, H * .04, H * .36, C.a1);
 }
 S.register('hollow-queue', {
  build: hollowQueue,
  enter(plate, d, ctx) {
   const hf = plate.querySelectorAll('.hf');
   hf.forEach((el, i) => ctx.anim(el, [{ opacity: 0 }, { opacity: 1 }], { delay: d + i * 25, duration: 200 }));
   const t0 = d + hf.length * 25 + 60;
   ctx.anim(ctx.lay('solid'), [{ opacity: 0 }, { opacity: 1 }], { delay: t0, duration: 320 });
   ctx.anim(ctx.lay('sh'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: t0 + 160, duration: 620, easing: 'cubic-bezier(.45,0,.2,1)' });
   plate.querySelectorAll('.coin').forEach((el, i) => {
    ctx.anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.7)', offset: .45 }, { transform: 'scale(1)' }], { delay: t0 + 620 + i * 120, duration: 520 });
   });
   return t0 + 1300;
  },
 });
})(window.Scenes);
