/* Three scenes: strike (many pits, one gusher, a seam of rigs), rollcall (a stand of benches, each place lit or empty),
   twofields (one spring, two channels, two trades). Hard edges, stepped light, amber only for the one thing the picture is about. */
(function (S) {
  'use strict';
  const K = S.kit, C = K.C;
  const F = K.F, rect = K.rect, circ = K.circ, ell = K.ell, fillP = K.fillP, strokeP = K.strokeP, pts = K.pts, lerp = K.lerp;
  const DK = '#0b0e13', DK2 = '#05070a', TINT = '#ffe2a8';
  const clamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
  const hair = (d, op, sw) => strokeP(d, '#fff', sw || .8, `stroke-opacity="${op}"`);
  const ease = (t) => t * t * (3 - 2 * t);
  const OUT = (sw) => `stroke="${DK}" stroke-width="${F(sw)}" stroke-linejoin="round"`;

  /* a pale line on an ellipse's sun-facing arc (angles in radians, y down) */
  function arcP(cx, cy, rx, ry, a0, a1) {
    const p = (a) => `${F(cx + rx * Math.cos(a))} ${F(cy + ry * Math.sin(a))}`;
    return `M${p(a0)}A${F(rx)} ${F(ry)} 0 ${Math.abs(a1 - a0) > 3.1416 ? 1 : 0} 1 ${p(a1)}`;
  }
  const crossAt = (arr, x, w) => arr[clamp(Math.round((x / w) * (arr.length - 1)), 0, arr.length - 1)][1];
  const frame = (w, h) => { const wide = w >= 760; return { wide, v: wide ? h / 390 : K.unit(w, h) }; };

  /* ================================================================ STRIKE ================================================================ */
  function derrick(x, yb, H, rim) {
    const bw = H * .23, tw = H * .045, half = (l) => lerp(bw, tw, l), lv = [0, .18, .36, .54, .72, .9];
    let s = fillP(pts([[x - bw, yb], [x - tw, yb - H], [x + tw, yb - H], [x + bw, yb]], true), DK);
    let d = '';
    lv.forEach((l, i) => {
      d += `M${F(x - half(l))} ${F(yb - H * l)}H${F(x + half(l))}`;
      if (i < lv.length - 1) {
        const n = lv[i + 1];
        d += `M${F(x - half(l))} ${F(yb - H * l)}L${F(x + half(n))} ${F(yb - H * n)}M${F(x + half(l))} ${F(yb - H * l)}L${F(x - half(n))} ${F(yb - H * n)}`;
      }
    });
    s += hair(d, .5, Math.max(.5, H * .011));
    s += strokeP(`M${F(x + bw)} ${F(yb)}L${F(x + tw)} ${F(yb - H)}`, C.a2, Math.max(.7, H * .02), 'stroke-opacity=".9"');
    s += strokeP(`M${F(x - bw)} ${F(yb)}L${F(x - tw)} ${F(yb - H)}`, '#fff', Math.max(.6, H * .012), 'stroke-opacity=".3"');
    s += rect(x - tw * 2.2, yb - H - H * .05, tw * 4.4, H * .07, DK2) + hair(`M${F(x - tw * 2.2)} ${F(yb - H - H * .05)}H${F(x + tw * 2.2)}`, .5);
    s += rect(x - bw * 1.35, yb - H * .035, bw * 2.7, H * .05, DK2) + rect(x + bw * .5, yb - H * .2, bw * .8, H * .2, DK2);
    return s;
  }
  function amberCap(x, y, s) { /* a small stepped lamp on a rig's top */
    return rect(x - 3.4 * s, y - 2.4 * s, 6.8 * s, 2.4 * s, C.a3, OUT(.7)) + rect(x - 2.4 * s, y - 5.2 * s, 4.8 * s, 2.9 * s, C.a2, OUT(.7))
      + rect(x - 1.4 * s, y - 8.4 * s, 2.8 * s, 3.4 * s, C.a1, OUT(.7)) + rect(x - .5 * s, y - 9.6 * s, 1 * s, 1.4 * s, TINT)
      + rect(x - 4.5 * s, y - 7.2 * s, 1.2 * s, 1.2 * s, C.a1) + rect(x + 3.3 * s, y - 6.4 * s, 1.2 * s, 1.2 * s, C.a2);
  }
  function column(gx, y0, y1, v) {
    const n = 7, seg = (y0 - y1) / n;
    const GR = [1, .86, .8, .84, .98, 1.18, 1.42], grow = (i) => GR[Math.min(GR.length - 1, Math.round(i))];
    const W = [14, 8.6, 3.8], tone = [C.a3, C.a1, TINT];
    let s = '';
    for (let i = 0; i < n; i += 1) { const wd = W[0] * grow(i) * v + 2.6; s += rect(gx - wd / 2, y0 - seg * (i + 1) - .5, wd, seg + 1, DK); }
    W.forEach((w0, ti) => { for (let i = 0; i < n; i += 1) { const wd = w0 * grow(i * (ti === 2 ? .6 : 1)) * v; s += rect(gx - wd / 2, y0 - seg * (i + 1) - .5, wd, seg + 1, tone[ti]); } });
    let sl = '';
    for (let i = 0; i < n; i += 1) {
      const wd = W[0] * grow(i) * v;
      sl += `M${F(gx - wd / 2)} ${F(y0 - seg * i)}h${F(wd)}`;
      sl += `M${F(gx - wd * .3)} ${F(y0 - seg * (i + .7))}v${F(seg * .5)}M${F(gx + wd * .28)} ${F(y0 - seg * (i + .3))}v${F(seg * .45)}`;
    }
    return s + hair(sl, .16, .6);
  }
  function fan(cx, cy, r, lean, half, fill) {
    const a0 = -Math.PI / 2 + lean - half, a1 = -Math.PI / 2 + lean + half;
    const p = (a) => `${F(cx + r * Math.cos(a))} ${F(cy + r * Math.sin(a))}`;
    return fillP(`M${F(cx)} ${F(cy)}L${p(a0)}A${F(r)} ${F(r)} 0 0 1 ${p(a1)}Z`, fill, OUT(1.5));
  }
  function crewFig(x, y, H, point, sunSide) {
    let s = K.figLit(x, y, H, sunSide);
    const sx = x + H * .1, sy = y - H * .7, wd = Math.max(1, H * .1);
    if (point) {
      s += strokeP(`M${F(sx)} ${F(sy)}L${F(sx + H * .62)} ${F(sy - H * .2)}`, C.a1, wd * .7, 'stroke-linecap="round"') + circ(sx + H * .68, sy - H * .22, wd * .6, C.a1);
    } else {
      s += strokeP(`M${F(x - H * .12)} ${F(sy)}L${F(x - H * .2)} ${F(y - H * .42)}`, C.a3, wd, 'stroke-linecap="round"');
    }
    return s;
  }
  function pit(R, x, y, rx, v, withHeap) {
    const ry = rx * .34;
    let s = '';
    if (withHeap) {
      const side = R() < .5 ? -1 : 1, hw = rx * .9, hh = rx * (.42 + R() * .22), hx = x + side * (rx + hw * .5), hb = y + ry * .35;
      s += ell(hx - hw * .8 - hh * .8, hb + ry * .2, hh * 2.1 + hw * .4, ry * .5, DK2, 'opacity=".6"');
      s += fillP(`M${F(hx - hw)} ${F(hb)}Q${F(hx - hw * .4)} ${F(hb - hh * 1.15)} ${F(hx + hw * .02)} ${F(hb - hh)}Q${F(hx + hw * .5)} ${F(hb - hh * .8)} ${F(hx + hw)} ${F(hb)}Z`, '#161e2b');
      s += fillP(`M${F(hx + hw * .05)} ${F(hb - hh)}Q${F(hx + hw * .5)} ${F(hb - hh * .8)} ${F(hx + hw)} ${F(hb)}L${F(hx + hw * .1)} ${F(hb)}Z`, '#232e3f');
      s += strokeP(`M${F(hx + hw * .03)} ${F(hb - hh)}Q${F(hx + hw * .5)} ${F(hb - hh * .8)} ${F(hx + hw)} ${F(hb)}`, '#fff', Math.max(.7, v * .8), 'stroke-opacity=".5"');
      s += hair(`M${F(hx - hw * .6)} ${F(hb - hh * .2)}h${F(hw * .5)}M${F(hx - hw * .3)} ${F(hb - hh * .55)}h${F(hw * .4)}`, .12, .6);
    }
    s += ell(x, y, rx * 1.14, ry * 1.14, '#1a2331', 'opacity=".9"');
    s += ell(x, y, rx, ry, '#252f40');
    s += ell(x - rx * .06, y + ry * .3, rx * .88, ry * .7, '#06080c');
    s += strokeP(arcP(x, y, rx * 1.14, ry * 1.14, -1.45, .95), '#fff', Math.max(.8, v * .9), 'stroke-opacity=".6"');
    s += strokeP(arcP(x, y, rx, ry, 2.2, 3.9), '#fff', Math.max(.6, v * .7), 'stroke-opacity=".25"');
    s += hair(`M${F(x - rx * .5)} ${F(y + ry * .55)}h${F(rx * .7)}`, .1, .6);
    return s;
  }
  function shovel(x, y, v) {
    const L = 31 * v, tx = x + L * .4, ty = y - L * .92, ux = .4, uy = -.92, nx = .92, ny = .4;
    let s = strokeP(`M${F(x)} ${F(y)}L${F(tx)} ${F(ty)}`, '#fff', Math.max(1, 1.3 * v), 'stroke-opacity=".8" stroke-linecap="round"');
    const bl = 9 * v, bw = 3 * v;
    s += fillP(pts([[x - nx * bw, y - ny * bw], [x + nx * bw, y + ny * bw], [x + ux * bl + nx * bw * .5, y + uy * bl + ny * bw * .5], [x + ux * bl - nx * bw * .5, y + uy * bl - ny * bw * .5]], true), '#2a3648', `stroke="#fff" stroke-opacity=".6" stroke-width="${F(Math.max(.6, v * .7))}"`);
    s += circ(tx, ty, 2.2 * v, 'none', `stroke="#fff" stroke-opacity=".8" stroke-width="${F(Math.max(.8, v))}"`);
    return s;
  }
  function stake(x, y, Hs, v) {
    const a = 1.15 * v;
    return fillP(pts([[x - a, y], [x - a, y - Hs], [x - a * .2, y - Hs - 1.5 * v], [x + a * .1, y - Hs + .9 * v], [x + a, y - Hs - .7 * v], [x + a, y]], true), '#232e3f', `stroke="#fff" stroke-opacity=".45" stroke-width="${F(Math.max(.5, v * .6))}"`)
      + rect(x - a * 1.9, y - Hs * .35, a * 3.8, v * .9, '#fff', 'opacity=".25"');
  }

  function strikeBuild(w, h) {
    const { wide, v } = frame(w, h);
    const short = !wide && h < 400;
    const R = K.rnd(41), u = K.unit(w, h);
    const hy = h * (wide ? .58 : short ? .52 : .56);
    const front = wide ? h * .9 : Math.min(h * .8, hy + 130 * v);
    const sr = wide ? Math.min(w * .17, h * .27) : Math.min(w * .2, h * .25);
    const sx = w * (wide ? .714 : .6), sy = hy - sr * .22;
    const sun = { x: sx, y: sy, r: sr };
    const gx = sx, gy = hy + (front - hy) * (wide ? .3 : .3), gx0 = gx, gy0 = gy;
    const HD = 64 * v, HC = (wide ? 112 : 96) * v;
    const vpx = w * (wide ? 1.0 : .98);
    const apexY = gy - HD - HC;
    const L = [];
    const nStars = Math.round(30 * Math.min(2.2, w / 390));
    L.push({ cls: 'sky', inner: K.skyBands(w, hy * 1.02, [1.7, 1.35, 1.1, .95, .85, .8, .75]) + K.stars(R, w, hy, nStars, { x: sx, y: sy, r: sr * 1.9 }, u)
      + K.birds([[w * .12, hy * .5, 1], [w * .19, hy * .42, 0], [w * .26, hy * .55, 0], [w * .3, hy * .3, 0]], v * .8) });
    let cold = '';
    for (let i = 0; i < 6; i += 1) { const yy = hy * (.3 + R() * .62), ln = (50 + R() * 110) * v, xx = R() * w * .5; cold += rect(xx, yy, ln, Math.max(1.2, (1.5 + R() * 1.5) * v), '#fff', 'opacity=".06"'); }
    L[0].inner += cold;
    L.push({ cls: 'sun', inner: K.glow(sx, sy + sr * .1, sr, .82, 3) + K.streaks(R, w, hy, sx, sr, u, wide ? 8 : 6, w * .8) + K.sunDiscs(sx, sy, sr, u) });
    if (wide) L.splice(1, 0, { cls: 'distant', inner: K.farBanks(w, h, .19, 211, ['#374356', '#424e5d', '#354154']) });

    /* land: far ridge, the plain, the warm path under the sun, receding rows */
    const far = K.ridge(w, hy - 2 * v, 7 * v, 33, { sharp: .25, rough: .05, slope: -.15 });
    const gnd = K.ridge(w, hy + 6 * v, 2 * v, 17, { rough: .05 });
    let land = K.fillRidge(far, h, wide ? '#384355' : C.n3) + K.rims(far, sun, v, { reach: sr * 3.4 }) + K.strata(far, [5, 10], v, .06);
    land += K.fillRidge(gnd, h, wide ? '#252e3a' : C.n1) + K.rims(gnd, sun, v, { reach: sr * 3 });
    const y0 = hy + 8 * v;
    [[2.15, .85, '#1d1509'], [1.65, .66, '#2a1c0c'], [1.2, .48, '#3a260e'], [.8, .28, C.a4]].forEach(([k, b, c]) => {
      const rx = sr * k, ry = (front - hy) * b * 1.05;
      land += fillP(`M${F(gx - rx)} ${F(y0)}A${F(rx)} ${F(ry)} 0 0 0 ${F(gx + rx)} ${F(y0)}Z`, c, k < 1 ? 'opacity=".85"' : '');
    });
    let rows = '';
    for (let k = 1; k <= 12; k += 1) {
      const s = Math.pow(k / 12, 1.7), y = hy + 10 * v + (h - hy - 10 * v) * s, ph = R() * 6;
      let d = `M0 ${F(y)}`;
      for (let x = 0; x <= w; x += w / 14) d += `L${F(x)} ${F(y + Math.sin(x / w * 6.283 * 1.5 + ph) * (1 + s * 3) * v)}`;
      rows += d;
    }
    land += hair(rows, wide ? .115 : .06, .7);

    /* the cold side: pits with their spoil heaps, a leaning shovel, two broken stakes, stones */
    const pits = [], xa = w * (wide ? .275 : .035), xb = w * (wide ? .547 : .5);
    for (let n = 0; n < 10; n += 1) {
      const s0 = .05 + .95 * Math.pow((n + .5) / 10, 1.12), y = hy + 12 * v + (front - hy - 12 * v) * s0, s = (y - hy) / (front - hy);
      const rx = v * (4 + (wide ? 26 : 34) * s * s);
      let best = null, bd = -1;
      for (let t = 0; t < 40; t += 1) {
        const x = xa + rx + (xb - xa - rx) * R();
        const dmin = pits.reduce((m, p) => Math.min(m, Math.hypot((p.x - x) / 2.2, (p.y - y) * 2.6) - (p.rx + rx)), 1e9);
        if (dmin > bd) { bd = dmin; best = x; }
      }
      pits.push({ x: best, y, rx, s });
    }
    pits.sort((a, b) => a.y - b.y);
    let pg = '';
    pits.forEach((p, i) => { pg += pit(R, p.x, p.y, p.rx, v, true); });
    const mid = pits[Math.floor(pits.length * .55)];
    pg += shovel(mid.x + mid.rx * .1, mid.y + mid.rx * .1, v * (.55 + mid.s * .9));
    [pits[3], pits[Math.floor(pits.length * .8)]].forEach((p) => { pg += stake(p.x - p.rx * 1.8, p.y + p.rx * .5, 9 * v * (.5 + p.s), v * (.6 + p.s * .6)); });
    let cr = '', st = '';
    for (let i = 0; i < 30; i += 1) {
      const y = hy + 12 * v + (front - hy) * Math.pow(R(), 1.1), x = xa + (w * .6 - xa) * R();
      if (R() < .55) st += ell(x, y, (1 + R() * 2.2) * v, (.6 + R() * .8) * v, '#232e3f');
      else { const l = (4 + R() * 9) * v; cr += `M${F(x)} ${F(y)}l${F(l * .6)} ${F(R() * 1.6 - .3)}l${F(l * .4)} ${F(-1 + R() * 2)}`; }
    }
    let tiny = '';
    for (let i = 0; i < 34; i += 1) {
      const y = hy + 3.5 * v + R() * 16 * v, x = xa + (xb * 1.05 - xa) * R(), q = (y - hy) / (16 * v), rx = (1.4 + q * 3.2) * v;
      tiny += ell(x, y, rx, rx * .32, '#06080c') + strokeP(arcP(x, y, rx, rx * .32, -1.3, .9), '#fff', .6, 'stroke-opacity=".35"')
        + fillP(pts([[x - rx * 2.3, y + rx * .1], [x - rx * 1.5, y - rx * .8], [x - rx * .8, y + rx * .1]], true), '#232e3f');
    }
    land += tiny;
    land += st + hair(cr, .12, .6) + (wide ? `<g opacity=".7">${pg}</g>` : pg);
    land += ell(gx, gy + 5 * v, 40 * v, 7 * v, C.a4) + ell(gx, gy + 5 * v, 28 * v, 4.8 * v, C.a3) + ell(gx + 2 * v, gy + 5 * v, 15 * v, 2.6 * v, C.a2)
      + hair(`M${F(gx - 36 * v)} ${F(gy + 9 * v)}h${F(20 * v)}M${F(gx + 14 * v)} ${F(gy + 10 * v)}h${F(24 * v)}`, .25, .7);
    L.push({ cls: 'land', inner: land });

    /* the seam: a dashed hairline from the gusher to the horizon, and four rigs along it */
    const KS = [.66, .46, .32, .2], seamPts = KS.map((k) => ({ k, x: lerp(vpx, gx, k), y: lerp(hy + 2 * v, gy, k) }));
    let stk = '';
    [.84, .56, .39, .26].forEach((k) => {
      const x = lerp(vpx, gx, k), y = lerp(hy + 2 * v, gy, k), H3 = 15 * v * (.4 + k);
      stk += hair(`M${F(x)} ${F(y)}V${F(y - H3)}`, .8, Math.max(.6, v * .9)) + rect(x, y - H3, 4.5 * v * (.4 + k), 3 * v * (.4 + k), C.a1) + ell(x - 2 * v * k, y + .6, 3 * v * (.4 + k), .9 * v, DK2, 'opacity=".5"');
    });
    L.push({ cls: 'seam', inner: stk + strokeP(`M${F(gx)} ${F(gy)}L${F(vpx)} ${F(hy + 2 * v)}`, '#fff', Math.max(.8, v * .9), `stroke-opacity=".5" stroke-dasharray="${F(5 * v)} ${F(4 * v)}"`) });
    let rigs = '';
    seamPts.forEach((p, i) => {
      const Hh = HD * p.k;
      rigs += `<g class="rig" data-css="transform-origin:${F(p.x)}px ${F(p.y)}px">${derrick(p.x, p.y, Hh, true)}<g class="rtop">${amberCap(p.x, p.y - Hh - Hh * .06, Math.max(.7, v * (.4 + p.k * 1.1)))}</g></g>`;
    });
    L.push({ cls: 'rigs', inner: rigs });

    /* the strike: a stepped column across the sun's discs, fans, drops, then the derrick in front of its foot */
    L.push({ cls: 'gush', inner: column(gx, gy - HD, apexY, v) });
    const fy = apexY + 3 * v, FR = (wide ? 1.05 : 1) * v;
    let fans = '';
    const jets = [[-1.25, 46, 7], [1.25, 46, 7], [-.85, 60, 9], [.85, 60, 9], [-.42, 70, 10], [.42, 70, 10], [0, 58, 11]];
    const jetD = (a, r) => `M${F(gx)} ${F(fy)}Q${F(gx + Math.sin(a) * r * .55)} ${F(fy - Math.cos(a) * r * 1.05)} ${F(gx + Math.sin(a) * r * 1.1)} ${F(fy - Math.cos(a) * r * .5 + Math.abs(Math.sin(a)) * r * .55)}`;
    jets.forEach(([a, r, wd]) => { fans += strokeP(jetD(a, r * FR), DK, wd * FR + 2.8, 'stroke-linejoin="round"'); });
    jets.forEach(([a, r, wd]) => { fans += strokeP(jetD(a, r * FR), C.a3, wd * FR); });
    jets.forEach(([a, r, wd]) => { fans += strokeP(jetD(a, r * FR), C.a1, wd * FR * .6); });
    jets.forEach(([a, r, wd]) => { fans += strokeP(jetD(a, r * FR), TINT, wd * FR * .22); });
    fans += rect(gx - 16 * FR, fy - 1 * v, 32 * FR, 7 * v, C.a3, OUT(1.2)) + rect(gx - 10 * FR, fy - 1 * v, 20 * FR, 7 * v, C.a1) + rect(gx - 3.4 * FR, fy - 1 * v, 6.8 * FR, 7 * v, TINT);
    L.push({ cls: 'fans', inner: fans });
    let drops = '';
    for (let i = 0; i < 56; i += 1) {
      const th = (R() * 2 - 1) * 1.45, rho = (66 + R() * 62) * v * (wide ? 1.05 : 1), dpt = Math.abs(Math.sin(th));
      const dx = gx + rho * Math.sin(th) * 1.05, dy = fy - rho * Math.cos(th) * .55 + dpt * rho * .6 + R() * 6 * v, sz = (1.5 + R() * 2.6) * v;
      drops += rect(dx - sz / 2, dy - sz / 2, sz, sz, R() < .18 ? TINT : R() < .5 ? C.a1 : C.a2);
    }
    L.push({ cls: 'drops', inner: drops });
    L.push({ cls: 'tower', inner: derrick(gx, gy, HD, true) });

    /* a crew of three at the nearest rig, one pointing along the seam */
    const ck = .8, cy = lerp(hy + 2 * v, gy, ck), cx = lerp(vpx, gx, ck) + 4 * v, cH = 26 * v;
    let sh = '', cr3 = '';
    [-14, 0, 14].forEach((o, i) => {
      const fx = cx + o * v, fy = cy + (i === 1 ? 3 : 0) * v;
      sh += K.shadow(fx, fy, cH, -.95, .35, 2.7, DK2, .6);
      cr3 += crewFig(fx, fy, cH * (i === 1 ? .94 : 1), i === 2, 1);
    });
    L.push({ cls: 'crewsh', inner: sh });
    L.push({ cls: 'crew', inner: cr3 });
    return { layers: L, gx, gy, apexY, hy };
  }
  function strikeEnter(plate, d, ctx) {
    const sc = plate.__scene, A = ctx.anim, h = ctx.h, gy = sc.gy;
    const top = (plate.__at || ((p) => p))([0, gy])[1], low = (plate.clientHeight || h) - top;
    A(ctx.lay('gush'), [{ clipPath: `inset(${top}px 0 ${low}px 0)` }, { clipPath: `inset(0 0 ${low}px 0)` }], { delay: d + 100, duration: 800, easing: 'cubic-bezier(.3,.7,.3,1)' });
    const [fx, fy] = (plate.__at || ((p) => p))([sc.gx, sc.apexY]), apex = `${fx}px ${fy}px`;
    A(ctx.lay('fans'), [{ opacity: 0, transform: 'scale(.15)', transformOrigin: apex }, { opacity: 1, transform: 'none', transformOrigin: apex }], { delay: d + 800, duration: 420 });
    A(ctx.lay('drops'), [{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'none' }], { delay: d + 1000, duration: 420 });
    plate.querySelectorAll('.rig').forEach((r, i) => {
      A(r, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { delay: d + 1000 + i * 140, duration: 380, easing: 'cubic-bezier(.3,.8,.3,1)' });
      const t = r.querySelector('.rtop');
      if (t) A(t, [{ opacity: 0 }, { opacity: 1 }], { delay: d + 1250 + i * 140, duration: 260 });
    });
    A(ctx.lay('crewsh'), [{ opacity: 0 }, { opacity: 1 }], { delay: d + 1500, duration: 400 });
    A(ctx.lay('crew'), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { delay: d + 1500, duration: 400 });
    return d + 1900;
  }
  S.register('strike', { build: strikeBuild, enter: strikeEnter });

  /* ================================================================ ROLLCALL ================================================================ */
  function sitFig(x, yb, bw, torsoH, r, sunSide, legH) {
    const lit = bw * .6, tx = x - bw / 2, litX = sunSide < 0 ? tx : tx + bw - lit, st = `stroke="${DK}" stroke-width=".7"`;
    return rect(x - bw * .34, yb, bw * .28, legH, C.a4) + rect(x + bw * .06, yb, bw * .28, legH, C.a4)
      + rect(tx, yb - torsoH, bw, torsoH, C.a3, `rx="${F(bw * .42)}" ${st}`)
      + rect(litX, yb - torsoH + 1, lit, torsoH - 2, C.a1, `rx="${F(bw * .3)}"`)
      + circ(x, yb - torsoH - r * 1.05, r, C.a1, st);
  }
  function sitGhost(x, yb, bw, torsoH, r, op, fo) {
    const d = `M${F(x - bw / 2 + bw * .42)} ${F(yb - torsoH)}H${F(x + bw / 2 - bw * .42)}Q${F(x + bw / 2)} ${F(yb - torsoH)} ${F(x + bw / 2)} ${F(yb - torsoH + bw * .42)}V${F(yb)}H${F(x - bw / 2)}V${F(yb - torsoH + bw * .42)}Q${F(x - bw / 2)} ${F(yb - torsoH)} ${F(x - bw / 2 + bw * .42)} ${F(yb - torsoH)}Z`;
    return `<path d="${d}" fill="${DK}" fill-opacity="${fo}" stroke="#fff" stroke-opacity="${op}" stroke-width=".9" stroke-dasharray="2.6 2.4"/>`
      + `<circle cx="${F(x)}" cy="${F(yb - torsoH - r * 1.05)}" r="${F(r)}" fill="${DK}" fill-opacity="${fo}" stroke="#fff" stroke-opacity="${op}" stroke-width=".9" stroke-dasharray="2.2 2.2"/>`;
  }
  function board(cx, cy, bw, bh, ang, v) {
    let s = `<g transform="rotate(${ang} ${F(cx)} ${F(cy)})">` + rect(cx - bw / 2 - 1.4 * v, cy - bh / 2 - 1.4 * v, bw + 2.8 * v, bh + 2.8 * v, '#2a3648', `rx="${F(v)}"`)
      + rect(cx - bw / 2, cy - bh / 2, bw, bh, DK, `stroke="#fff" stroke-opacity=".7" stroke-width="${F(Math.max(.7, v * .8))}"`);
    for (let i = 0; i < 6; i += 1) {
      const y = cy - bh / 2 + bh * (.14 + i * .15), yes = [1, 0, 1, 1, 0, 1][i];
      s += rect(cx - bw * .4, y - bw * .045, bw * .09, bw * .09, yes ? C.a1 : 'none', yes ? '' : `stroke="#fff" stroke-opacity=".6" stroke-width=".7"`);
      s += hair(`M${F(cx - bw * .25)} ${F(y)}h${F(bw * (.4 + (i % 3) * .08))}`, .5, Math.max(.6, v * .7));
    }
    return s + '</g>';
  }

  function mast(x, yb, H) {
    let s = hair(`M${F(x)} ${F(yb)}V${F(yb - H)}M${F(x - H * .13)} ${F(yb - H * .92)}H${F(x + H * .13)}M${F(x - H * .07)} ${F(yb)}L${F(x)} ${F(yb - H * .5)}L${F(x + H * .07)} ${F(yb)}`, .45, Math.max(.7, H * .012));
    const sq = Math.max(1.6, H * .035);
    for (let r = 0; r < 2; r += 1) for (let c = 0; c < 4; c += 1) s += rect(x - H * .12 + c * H * .075, yb - H * (1.0 + r * .06), sq, sq, '#dfe5ee', 'opacity=".75"');
    return s;
  }
  function rollBuild(w, h) {
    const { wide, v } = frame(w, h);
    const R = K.rnd(57), u = K.unit(w, h);
    const topSafe = wide ? h * .05 : Math.max(52, h * .115), floorY = h * (wide ? .7 : .7);
    const RR = floorY - topSafe;
    const topBench = topSafe + RR * (wide ? .27 : .31), rowH = RR * (wide ? .092 : .082);
    const standW = wide ? w * .404 : w * .92, cx = wide ? w * .764 : w * .5;
    const N = [8, 8, 10, 10, 12, 12], rowsN = 6;
    const yb = (k) => topBench + k * rowH;
    const rowW = (k) => standW * (.62 + .38 * k / (rowsN - 1));
    const slot = (k) => { const m = 8, pitch = (rowW(k) - 2 * m * u) / (N[k] + 1); return { pitch, x0: cx - rowW(k) / 2 + m * u }; };
    const sunR = Math.min(standW * .53, topBench - 14);
    const sunY = topBench - rowH * .55;
    const sun = { x: cx, y: sunY, r: sunR };
    const L = [];
    const farY = topBench + rowH * .35;
    L.push({ cls: 'sky', inner: K.skyBands(w, farY * 1.02, [1.6, 1.3, 1.05, .9, .8, .75, .7]) + K.stars(R, w, farY, Math.round(26 * Math.min(2.2, w / 390)), { x: cx, y: sunY, r: sunR * 1.5 }, u)
      + K.birds([[w * (wide ? .3 : .13), farY * .4, 1], [w * (wide ? .34 : .2), farY * .3, 0], [w * (wide ? .27 : .1), farY * .55, 0]], v * .8) });
    L.push({ cls: 'sun', inner: K.glow(cx, sunY, sunR, .92, 1) + K.streaks(R, w, farY, cx, sunR * .8, u, 6, standW * 1.1) + K.sunDiscs(cx, sunY, sunR, u) });
    /* far ground behind the stand and the floor in front */
    const ridge = K.ridge(w, farY, 5 * v, 77, { rough: .05, sharp: .2 });
    const hills = K.ridge(w, farY - 16 * v, 22 * v, 91, { rough: .06, sharp: .35, dip: { x: cx, w: sunR * .9, d: 26 * v } });
    let land = K.fillRidge(hills, h, '#1a2331') + K.rims(hills, sun, v, { reach: sunR * 2.8 }) + K.strata(hills, [6, 12], v, .06);
    land += K.fillRidge(ridge, h, C.n3) + K.rims(ridge, sun, v, { reach: sunR * 2.6 });
    const frontBottom = yb(rowsN - 1) + rowH * .62;
    land += rect(0, farY + 4 * v, w, h, C.n2);
    [[0, '#10161f'], [.2, '#0e131b'], [.5, '#0c1017'], [.8, C.ground]].forEach(([a, c]) => { const y = frontBottom + (h - frontBottom) * a; land += rect(0, y, w, h - y, c); });
    let fl = '';
    for (let i = 0; i < 7; i += 1) { const y = frontBottom + (floorY - frontBottom + 30 * v) * Math.pow(i / 7, 1.3) + 2 * v; fl += `M0 ${F(y)}H${F(w)}`; }
    land += (wide ? '' : hair(fl, .07, .7));
    [[wide ? .3 : .05, 70], [wide ? .94 : .955, 60]].forEach(([fx, hh]) => { land += mast(fx * w, crossAt(ridge, fx * w, w) + 3 * v, hh * v); });
    const fbY = frontBottom;
    [-1, 1].forEach((sd) => {
      if (wide && sd < 0) return;
      const ex = cx + sd * rowW(rowsN - 1) / 2;
      [[.5, '#1d1509'], [.3, '#2a1c0c']].forEach(([k, c]) => {
        land += fillP(pts([[ex, fbY], [ex + sd * rowH * 1.3, fbY], [ex + sd * (rowH * 1.3 + (h - fbY) * (1.4 + k)), floorY + (h - floorY) * .5], [ex + sd * (h - fbY) * (.5 + k * 1.2), floorY + (h - floorY) * .5]], true), c, `opacity="${k + .3}"`);
      });
    });
    L.push({ cls: 'land', inner: land });

    /* the stand: risers, planks, steps up the middle, rails at each end */
    let stand = '', rails = '';
    const posts = [];
    for (let k = 0; k < rowsN; k += 1) {
      const y0 = yb(k), sl = slot(k), W = rowW(k), xL = cx - W / 2, ph = rowH * .12;
      stand += rect(xL, y0, W, rowH * (k === rowsN - 1 ? .62 : 1.02), k % 2 ? '#10161f' : '#131a25');
      let sv = '';
      for (let j = 0; j <= N[k]; j += 3) { const px = sl.x0 + j * sl.pitch; sv += `M${F(px)} ${F(y0 + ph)}V${F(y0 + rowH * (k === rowsN - 1 ? .62 : 1))}`; }
      stand += hair(sv, .1, .7);
      const m = N[k] / 2, ax = sl.x0 + m * sl.pitch;
      stand += rect(ax, y0 - rowH * .02, sl.pitch, rowH * (k === rowsN - 1 ? .64 : 1.04), DK);
      stand += hair(`M${F(ax)} ${F(y0)}V${F(y0 + rowH)}M${F(ax + sl.pitch)} ${F(y0)}V${F(y0 + rowH)}M${F(ax)} ${F(y0 + rowH * .5)}H${F(ax + sl.pitch)}`, .25, .7);
      stand += rect(xL, y0 + ph, W, rowH * .2, DK, 'opacity=".38"');
      if (k < 3) stand += rect(xL, y0 + ph, W, rowH * 1.02 - ph, '#3a260e', `opacity="${[.42, .26, .13][k]}"`);
      stand += rect(xL, y0, W, ph, '#232e3f') + (k === 0 ? strokeP(`M${F(xL)} ${F(y0)}H${F(xL + W)}`, C.a2, Math.max(1, v * 1.1), 'stroke-opacity=".85"') : hair(`M${F(xL)} ${F(y0)}H${F(xL + W)}`, .5, .9)) + hair(`M${F(xL)} ${F(y0 + ph)}H${F(xL + W)}`, .12, .6);
      posts.push([xL - 4 * u, y0 - rowH * .75, y0 + rowH * .9], [xL + W + 4 * u, y0 - rowH * .75, y0 + rowH * .9]);
    }
    let rl = '';
    [0, 1].forEach((side) => {
      const pp = posts.filter((_, i) => i % 2 === side);
      rl += pts(pp.map((p) => [p[0], p[1]]));
      pp.forEach((p) => { rl += `M${F(p[0])} ${F(p[1])}V${F(p[2])}`; });
    });
    stand += hair(rl, .5, Math.max(.8, v * .9));
    {
      const W0 = rowW(0), xL0 = cx - W0 / 2, ry0 = yb(0) - rowH * 1.05;
      let br = `M${F(xL0)} ${F(ry0)}H${F(xL0 + W0)}`;
      for (let j = 0; j <= 8; j += 1) br += `M${F(xL0 + W0 * j / 8)} ${F(ry0)}V${F(yb(0))}`;
      stand += hair(br, .22, .7);
      const sl5 = slot(rowsN - 1), ax5 = sl5.x0 + N[rowsN - 1] / 2 * sl5.pitch;
      [0, 1].forEach((i) => { const yy = yb(rowsN - 1) + rowH * (.62 + i * .16); stand += rect(ax5 - i * sl5.pitch * .2, yy, sl5.pitch * (1 + i * .4), rowH * .17, i ? '#1a2331' : '#232e3f') + hair(`M${F(ax5 - i * sl5.pitch * .2)} ${F(yy)}h${F(sl5.pitch * (1 + i * .4))}`, .4, .8); });
    }
    L.push({ cls: 'stand', inner: stand });

    /* places: 60% lit, empties clustered toward the top rows; one empty is the one being checked */
    const pE = [.52, .5, .42, .36, .3, .3];
    const places = [];
    let target = null;
    const chk = { x: wide ? w * .653 : w * .3 };
    const chkH = RR * .21;
    for (let k = 0; k < rowsN; k += 1) {
      const sl = slot(k), bw = Math.min(sl.pitch * .64, rowH * (wide ? .6 : .52)), torsoH = rowH * .62, r = rowH * .125;
      for (let j = 0; j <= N[k]; j += 1) {
        if (j === N[k] / 2) continue;
        const x = sl.x0 + (j + .5) * sl.pitch;
        places.push({ k, j, x, y: yb(k), bw, torsoH, r, empty: R() < pE[k], sl });
      }
    }
    const row3 = places.filter((p) => p.k === 2);
    const aim = chk.x + (wide ? w * .12 : w * .17);
    target = row3.reduce((a, b) => (Math.abs(b.x - aim) < Math.abs(a.x - aim) ? b : a));
    target.empty = true;
    let order = 0;
    const byRowBottomUp = places.slice().sort((a, b) => (b.k - a.k) || (a.j - b.j));
    byRowBottomUp.forEach((p) => { p.o = order; order += 1; });
    let pl = '';
    places.forEach((p) => {
      const side = p.x < cx ? 1 : -1;
      pl += p.empty ? `<g class="pe" data-o="${p.o}">${sitGhost(p.x, p.y, p.bw, p.torsoH, p.r, p.k === 0 ? 1 : .8, p.k === 0 ? .7 : .6)}</g>` : `<g class="pf" data-o="${p.o}">${sitFig(p.x, p.y, p.bw, p.torsoH, p.r, side, rowH * .34)}</g>`;
    });
    L.push({ cls: 'places', inner: pl });

    /* the checker, from behind: board in the left hand, right arm raised at a place, a hairline from the hand to it */
    const fx = chk.x, fy = floorY, H = chkH, tw = H * .3;
    const shY = fy - H * .8, hipY = fy - H * .44;
    const tgt = [target.x, target.y - target.torsoH * .55];
    const shR = [fx + tw * .5, shY + H * .045];
    const ang = Math.atan2(tgt[1] - shR[1], tgt[0] - shR[0]);
    const aL = H * .46, hand = [shR[0] + Math.cos(ang) * aL, shR[1] + Math.sin(ang) * aL];
    const tip = [hand[0] + Math.cos(ang) * H * .08, hand[1] + Math.sin(ang) * H * .08];
    const body = '#1f2938', ol = `stroke="#fff" stroke-opacity=".55" stroke-width="${F(Math.max(.7, v * .8))}"`;
    const aw = Math.max(2.2, H * .06);
    let ck = K.shadow(fx, fy, H, -.22, 1, 1.15, DK2, .75);
    ck += rect(fx - tw * .46, hipY, tw * .4, fy - hipY, body, `rx="${F(tw * .1)}" ${ol}`) + rect(fx + tw * .06, hipY, tw * .4, fy - hipY, body, `rx="${F(tw * .1)}" ${ol}`);
    ck += fillP(`M${F(fx - tw * .5)} ${F(shY + H * .05)}Q${F(fx - tw * .52)} ${F(shY)} ${F(fx - tw * .3)} ${F(shY - H * .005)}H${F(fx + tw * .3)}Q${F(fx + tw * .52)} ${F(shY)} ${F(fx + tw * .5)} ${F(shY + H * .05)}L${F(fx + tw * .4)} ${F(hipY + H * .03)}H${F(fx - tw * .4)}Z`, body, ol);
    ck += strokeP(`M${F(fx + tw * .5)} ${F(shY + H * .05)}L${F(fx + tw * .4)} ${F(hipY + H * .03)}`, C.a2, Math.max(1, v * 1.1), 'stroke-opacity=".85"');
    ck += rect(fx - tw * .12, shY - H * .05, tw * .24, H * .06, body, ol);
    /* left arm bent out to the board */
    const eL = [fx - tw * .78, shY + H * .17], hL = [fx - tw * .92, shY + H * .3];
    const armD = (a, b, c) => `M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}` + (c ? `L${F(c[0])} ${F(c[1])}` : '');
    ck += strokeP(armD([fx - tw * .46, shY + H * .06], eL, hL), '#fff', aw + 1.4, 'stroke-opacity=".55" stroke-linecap="round" stroke-linejoin="round"');
    ck += strokeP(armD([fx - tw * .46, shY + H * .06], eL, hL), body, aw, 'stroke-linecap="round" stroke-linejoin="round"');
    ck += board(fx - tw * 1.35 - H * .1, shY + H * .27, H * .42, H * .54, -8, v);
    ck += circ(hL[0], hL[1], aw * .62, body, ol);
    /* right arm raised, one finger out */
    ck += strokeP(armD(shR, hand), '#fff', aw + 1.4, 'stroke-opacity=".55" stroke-linecap="round"');
    ck += strokeP(armD(shR, hand), body, aw, 'stroke-linecap="round"');
    ck += strokeP(armD(hand, tip), '#dfe5ee', Math.max(1, aw * .4), 'stroke-linecap="round"');
    ck += circ(fx, shY - H * .12, H * .085, body, ol) + strokeP(arcP(fx, shY - H * .12, H * .085, H * .085, -1.9, .1), C.a2, Math.max(1, v * 1.1), 'stroke-opacity=".9"');
    L.push({ cls: 'checker', inner: ck });
    L.push({ cls: 'point', inner: `<path class="pline" pathLength="1" d="M${F(tip[0])} ${F(tip[1])}L${F(tgt[0])} ${F(tgt[1] + target.torsoH * .1)}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="${F(Math.max(.8, v * .9))}"/>`
      + circ(tgt[0], tgt[1] + target.torsoH * .1, Math.max(2, v * 2), 'none', `stroke="#fff" stroke-opacity=".8" stroke-width=".8"`) });
    return { layers: L, n: places.length };
  }
  function rollEnter(plate, d, ctx) {
    const A = ctx.anim, els = Array.from(plate.querySelectorAll('.pf,.pe')).sort((a, b) => a.dataset.o - b.dataset.o);
    A(ctx.lay('checker'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { delay: d, duration: 420 });
    els.forEach((e, i) => {
      if (e.classList.contains('pf')) A(e, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { delay: d + 150 + i * 18, duration: 260 });
      else A(e, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], { delay: d + 150 + i * 18, duration: 280 });
    });
    const t = d + 150 + els.length * 18 + 80;
    A(plate.querySelector('.pline'), [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { delay: t, duration: 520, easing: 'cubic-bezier(.4,0,.2,1)' });
    A(ctx.lay('point'), [{ opacity: 0.999 }, { opacity: 1 }], { delay: t, duration: 520 });
    return t + 560;
  }
  S.register('rollcall', { build: rollBuild, enter: rollEnter });

  /* ================================================================ TWOFIELDS ================================================================ */
  function twoBuild(w, h) {
    const wide = w >= 760, v = wide ? h / 390 : K.unit(w, h), u = K.unit(w, h), R = K.rnd(63);
    const hy = Math.round(h * .1), Kh = h - hy, s0 = 1 / 2.6;
    const vx = w * (wide ? .757 : .5), xs = w * (wide ? .115 : .5);
    const Y = (Z) => hy + Kh * ((1 / Z) - s0) / (1 - s0);
    const PX = (X, Z) => vx + X * xs / Z;
    const pt = (X, Z, up) => [PX(X, Z), Y(Z) - (up || 0) * xs / Z];
    const XC0 = .4, ZS = 2.34;
    const Xc = (Z) => { if (Z >= 2.3) return 0; const t = clamp((2.3 - Z) / .5, 0, 1); return XC0 * ease(t) + .075 * Math.sin(Math.PI * t) + (Z < 1.8 ? .02 * Math.sin((1.8 - Z) * 6) : 0) * t; };
    const Zn = .96, Zf = 2.22;
    const sw = (a) => Math.max(.5, a * Math.max(.8, v * .9));
    const sun = { x: w * (wide ? .925 : .8), y: hy * .5, r: hy * (wide ? .3 : .36) };
    const L = [];
    L.push({ cls: 'sky', inner: K.skyBands(w, hy * 1.04, [1.2, 1.1, 1, .95, .9, .85, .8]) + K.stars(R, w, hy * .9, Math.round(14 * Math.min(2, w / 390)), { x: sun.x, y: sun.y, r: sun.r * 3 }, u * .8) + K.birds([[w * .2, hy * .55, 0], [w * .27, hy * .4, 0]], v * .6) });
    if (!wide) L.push({ cls: 'sun', inner: K.glow(sun.x, sun.y, sun.r, .8, 3) + K.sunDiscs(sun.x, sun.y, sun.r, u, false) });

    /* ----- the ground: far haze, hills, the field plane ----- */
    let land = rect(0, hy - 2, w, h - hy + 4, C.n1);
    const hills = K.ridge(w, hy + 3 * v, 5 * v, 71, { rough: .06, sharp: .2 });
    land += K.fillRidge(hills, hy + 14 * v, C.n3) + K.rims(hills, sun, v, { reach: w * .5 });
    let trees = '';
    for (let i = 0; i < 46; i += 1) { const x = R() * w, y = crossAt(hills, x, w) + 1.5 * v, t = (1.6 + R() * 1.6) * v; trees += fillP(pts([[x - t * .5, y + t * .6], [x, y - t * .6], [x + t * .5, y + t * .6]], true), DK); }
    land += trees;
    land += rect(0, hy + 4 * v, w, 10 * v, '#161e2b', 'opacity=".5"');

    /* furrow geometry: strips follow the channel near it and straighten away from it */
    const NZ = 12, XS = .042, NSTRIP = wide ? 33 : Math.ceil((2.7 - .05) / XS);
    const E = (i, Z) => { const f = Math.max(0, 1 - i / 14); return XC0 + (Xc(Z) - XC0) * f + .05 + XS * i; };
    const stripPts = (sd, i0, i1) => {
      const a = [], b = [];
      for (let k = 0; k <= NZ; k += 1) { const Z = lerp(Zn, Zf, k / NZ); a.push([PX(sd * E(i0, Z), Z), Y(Z)]); b.push([PX(sd * E(i1, Z), Z), Y(Z)]); }
      return pts(a.concat(b.reverse()), true);
    };
    const edgeLine = (sd, i) => { const a = []; for (let k = 0; k <= NZ; k += 1) { const Z = lerp(Zn, Zf, k / NZ); a.push([PX(sd * E(i, Z), Z), Y(Z)]); } return pts(a); };
    [-1, 1].forEach((sd) => {
      land += fillP(stripPts(sd, 0, NSTRIP), C.n2);
      let crest = '';
      for (let i = 9; i < NSTRIP; i += 2) { land += fillP(stripPts(sd, i, i + 1), '#1a2331'); crest += edgeLine(sd, i); }
      land += hair(crest, .15, .6);
    });
    /* the dry ground between the channels: stones, cracks, a dead tree's shadow */
    let dry = '';
    {
      const a = [], b = [];
      for (let k = 0; k <= NZ; k += 1) { const Z = lerp(Zn, 2.2, k / NZ); a.push([PX(-(Xc(Z) - .05), Z), Y(Z)]); b.push([PX(Xc(Z) - .05, Z), Y(Z)]); }
      dry += fillP(pts(a.concat(b.reverse()), true), '#0f141c');
      let cr = '';
      for (let i = 0; i < 14; i += 1) { const Z = lerp(1.15, 2.1, R()), X = (R() * 2 - 1) * .17; const [x, y] = pt(X, Z), l = (.05 + R() * .08) * xs / Z; cr += `M${F(x)} ${F(y)}l${F(l)} ${F(l * .08)}l${F(l * .6)} ${F(-l * .06)}`; }
      dry += hair(cr, .12, .6);
      let net = '';
      for (let i = 0; i < 9; i += 1) {
        let Z = lerp(1.1, 2.1, R()), X = (R() * 2 - 1) * .2, d3 = `M${F(pt(X, Z)[0])} ${F(pt(X, Z)[1])}`;
        for (let j = 0; j < 4; j += 1) { X += (R() - .5) * .12; Z += (R() - .5) * .16; const q = pt(clamp(X, -.24, .24), clamp(Z, 1.05, 2.15)); d3 += `L${F(q[0])} ${F(q[1])}`; }
        net += d3;
      }
      dry += hair(net, .14, .6);
      let tuft = '';
      for (let i = 0; i < 16; i += 1) { const Z = lerp(1.15, 2.1, R()), X = (R() * 2 - 1) * .2, [x, y] = pt(X, Z), t = (.03 + R() * .03) * xs / Z; tuft += `M${F(x)} ${F(y)}l${F(-t * .5)} ${F(-t)}M${F(x)} ${F(y)}l${F(t * .1)} ${F(-t * 1.1)}M${F(x)} ${F(y)}l${F(t * .6)} ${F(-t * .8)}`; }
      dry += hair(tuft, .3, .7);
      for (let i = 0; i < 12; i += 1) {
        const Z = lerp(1.2, 2.1, R()), X = (R() * 2 - 1) * .16, [x, y] = pt(X, Z), r = (.018 + R() * .022) * xs / Z;
        dry += ell(x - r * .5, y + r * .2, r * 1.5, r * .4, DK2, 'opacity=".5"') + ell(x, y, r, r * .62, '#232e3f') + strokeP(arcP(x, y, r, r * .62, -2.6, -.4), '#fff', .6, 'stroke-opacity=".45"');
      }
    }
    land += dry;

    /* the rise: three stepped tiers with a pale rim toward the sun */
    const tiers = [[.78, 0, '#10161f', '#1d2634'], [.54, .075, '#18202c', '#2a3649'], [.34, .15, '#202a3a', '#344258']];
    let mound = '';
    tiers.forEach(([Rr, ht, side, top], i) => {
      const [cx, cy] = pt(0, ZS, ht), rx = Rr * xs / ZS, ry = rx * .36, sd = (ht ? .075 : .11) * xs / ZS + 2;
      mound += ell(cx, cy + sd, rx, ry, side) + rect(cx - rx, cy, rx * 2, sd, side) + ell(cx, cy, rx, ry, top);
      mound += strokeP(arcP(cx, cy, rx, ry, -1.9, .6), '#fff', sw(1), 'stroke-opacity=".38"');
      mound += strokeP(arcP(cx, cy + sd, rx, ry, .3, 2.4), '#fff', .6, 'stroke-opacity=".12"');
    });
    /* hedges along the far boundary, stone-ring and fences are in the things layer */
    let hedge = '';
    [-1, 1].forEach((sd) => {
      for (let X = .5; X < 2.9; X += .1) {
        const Z = 2.2 + .02 * Math.sin(X * 9), [x, y] = pt(sd * X, Z), r = (.065 + R() * .02) * xs / Z;
        hedge += ell(x + r * .3, y + r * .55, r * 1.2, r * .5, DK2, 'opacity=".55"') + circ(x, y - r * .5, r, '#10161f') + strokeP(arcP(x, y - r * .5, r, r, -1.9, -.2), '#fff', .6, 'stroke-opacity=".3"');
      }
    });
    L.push({ cls: 'land', inner: land });

    /* ----- amber furrows, band by band away from the water ----- */
    const bandTone = [[C.a4, C.a2], ['#3a260e', C.a3], [C.a5, C.a4], ['#1d1509', '#3a260e']];
    let amber = '';
    const oX = [];
    [-1, 1].forEach((sd) => {
      for (let b = 0; b < 4; b += 1) {
        const [tr, rg] = bandTone[b];
        const ox = PX(sd * XC0, 1.6), oy = Y(1.6);
        let g = fillP(stripPts(sd, b * 2, b * 2 + 2), tr) + fillP(stripPts(sd, b * 2 + 1, b * 2 + 2), rg);
        if (b < 2) g += hair(edgeLine(sd, b * 2 + 1), .12, .6);
        amber += `<g class="band" data-b="${b}" data-css="transform-origin:${F(ox)}px ${F(oy)}px">${g}</g>`;
      }
    });
    L.push({ cls: 'amber', inner: amber });
    let trs = '';
    [[-1.7, 2.17], [-1.25, 2.19], [-.95, 2.2], [.98, 2.2], [1.5, 2.18], [1.95, 2.16], [-2.2, 2.15]].forEach(([X, Z]) => {
      const [x, y] = pt(X, Z), H2 = (.3 + R() * .08) * xs / Z, ww = H2 * .3;
      trs += ell(x - H2 * .3, y + ww * .1, H2 * .55, ww * .26, DK2, 'opacity=".5"') + fillP(pts([[x, y - H2], [x + ww, y - H2 * .4], [x + ww * .5, y - H2 * .4], [x + ww * .9, y], [x - ww * .9, y], [x - ww * .5, y - H2 * .4], [x - ww, y - H2 * .4]], true), '#1f2938') + fillP(pts([[x, y - H2], [x + ww, y - H2 * .4], [x + ww * .5, y - H2 * .4], [x + ww * .9, y], [x, y]], true), '#2f3c52');
    });
    L.push({ cls: 'rise', inner: hedge + trs + mound });

    /* ----- things: tree, plots, fences, plants, buildings, sacks, figures ----- */
    let th = '';
    const shadowP = (x, y, len, wd, op) => fillP(pts([[x - wd, y], [x + wd, y], [x - len + wd, y + len * .3], [x - len - wd, y + len * .3]], true), DK2, `opacity="${op || .5}"`);
    /* the dead tree */
    {
      const [x, y] = pt(-.02, 1.6), k = xs / 1.6, H = .4 * k;
      th += shadowP(x, y, H * 1.1, .05 * k, .5);
      th += fillP(pts([[x - .03 * k, y], [x - .012 * k, y - H], [x + .012 * k, y - H], [x + .035 * k, y]], true), '#1a2331', `stroke="#fff" stroke-opacity=".4" stroke-width=".6"`);
      let br = '';
      [[0, .5, -.22, .72, -.3, .9], [0, .62, .22, .8, .32, 1.0], [0, .78, -.12, .94, -.2, 1.07], [0, .86, .14, 1.0, .2, 1.14], [-.22, .72, -.34, .74, 0, 0], [.22, .8, .34, .86, 0, 0]].forEach(([x0, y0, x1, y1, x2, y2]) => {
        br += `M${F(x + x0 * k)} ${F(y - y0 * H)}L${F(x + x1 * k)} ${F(y - y1 * H)}` + (y2 ? `L${F(x + x2 * k)} ${F(y - y2 * H)}` : '');
      });
      th += strokeP(br, '#232e3f', Math.max(1.2, .02 * k), 'stroke-linecap="round"') + hair(br, .45, .7);
    }
    /* fence helper along a world line */
    const fence = (X0, Z0, X1, Z1, nP, hP) => {
      let s2 = '', rl2 = '';
      const a = pt(X0, Z0, hP * .85), b = pt(X1, Z1, hP * .85), a2 = pt(X0, Z0, hP * .5), b2 = pt(X1, Z1, hP * .5);
      rl2 += `M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}M${F(a2[0])} ${F(a2[1])}L${F(b2[0])} ${F(b2[1])}`;
      for (let i = 0; i <= nP; i += 1) { const X = lerp(X0, X1, i / nP), Z = lerp(Z0, Z1, i / nP), g = pt(X, Z), t = pt(X, Z, hP); rl2 += `M${F(g[0])} ${F(g[1])}L${F(t[0])} ${F(t[1])}`; }
      return strokeP(rl2, '#fff', Math.max(.6, sw(.8)), 'stroke-opacity=".5"');
    };
    /* building: front wall, lit right wall, gable roof */
    const bldg = (X, Z, W, Hh, rise, depth, o) => {
      const k = xs / Z, [x, y] = pt(X, Z), ww = W * k, hh = Hh * k, rr = rise * k, d = depth * k;
      let s2 = shadowP(x + ww * .3, y, hh * 1.3, ww * .4, .55);
      s2 += fillP(pts([[x + ww / 2, y], [x + ww / 2 + d, y - d * .5], [x + ww / 2 + d, y - hh - d * .5], [x + ww / 2, y - hh]], true), '#2f3c52');
      s2 += rect(x - ww / 2, y - hh, ww, hh, '#1f2938');
      s2 += fillP(pts([[x - ww / 2 - .03 * k, y - hh], [x + ww / 2 + .03 * k, y - hh], [x + ww / 2 + .03 * k + d, y - hh - d * .5], [x + ww / 2 + d * .55, y - hh - rr - d * .25], [x - ww / 2 + d * .1, y - hh - rr]], true), '#2a3648');
      s2 += fillP(pts([[x + ww / 2 + .03 * k, y - hh], [x + ww / 2 + .03 * k + d, y - hh - d * .5], [x + ww / 2 + d * .55, y - hh - rr - d * .25]], true), '#3a475c');
      s2 += strokeP(pts([[x - ww / 2 - .03 * k, y - hh], [x - ww / 2 + d * .1, y - hh - rr], [x + ww / 2 + d * .55, y - hh - rr - d * .25], [x + ww / 2 + .03 * k + d, y - hh - d * .5]]), '#fff', sw(.9), 'stroke-opacity=".6"');
      s2 += hair(`M${F(x - ww / 2)} ${F(y - hh)}V${F(y)}M${F(x + ww / 2)} ${F(y - hh)}V${F(y)}H${F(x - ww / 2)}`, .4, sw(.8));
      /* planks */
      let pl2 = '';
      for (let i = 1; i < 6; i += 1) pl2 += `M${F(x - ww / 2)} ${F(y - hh * i / 6)}H${F(x + ww / 2)}`;
      s2 += hair(pl2, .07, .6);
      return { svg: s2, x, y, k, ww, hh, rr, d };
    };
    /* ---- left: the house and its garden ---- */
    const gz = wide ? [1.56, 1.9] : [1.4, 1.74];
    const XI = .8, XO = wide ? 1.8 : 1.5, fr = (f) => XI + (XO - XI) * f;
    {
      const pzL = gz[0] - .06, pzF = wide ? 2.12 : 2.1;
      /* plot ground */
      const a = pt(-XO, pzL), b = pt(-XI, pzL), c = pt(-XI, pzF), d2 = pt(-XO, pzF);
      th += fillP(pts([a, b, c, d2], true), '#0d1218') + hair(pts([a, b, c, d2], true), .22, sw(.8));
      /* path from the door to the front */
      const Hz = wide ? 2.0 : 1.94, doorX = -fr(.4);
      const p0 = pt(doorX - .05, Hz), p1 = pt(doorX + .05, Hz), p2 = pt(doorX + .1, pzL), p3 = pt(doorX - .1, pzL);
      th += fillP(pts([p0, p1, p2, p3], true), '#2a3648') + hair(pts([p0, p3]) + pts([p1, p2]), .25, .7);
      /* beds with round plants */
      for (let b2 = 0; b2 < 3; b2 += 1) {
        const Zb = lerp(gz[0], gz[1] - .06, b2 / 2.6), zb2 = Zb + .1;
        const A = pt(-(XO - .08), Zb), B = pt(-(XI + .1), Zb), Cc = pt(-(XI + .1), zb2), Dd = pt(-(XO - .08), zb2);
        th += fillP(pts([A, B, Cc, Dd], true), '#2a1c0c') + hair(pts([A, B, Cc, Dd], true), .22, .7) + fillP(pts([Dd, Cc, [Cc[0], Cc[1] + 1.4 * v], [Dd[0], Dd[1] + 1.4 * v]], true), DK2, 'opacity=".5"');
        for (let X = -(XO - .12); X < -(XI + .1); X += .082) {
          if (Math.abs(X - doorX) < .1) continue;
          const [px, py] = pt(X, Zb + .05, 0), r = .03 * xs / Zb;
          th += ell(px + r * .5, py + r * .5, r * 1.1, r * .45, DK2, 'opacity=".55"') + circ(px, py - r * .2, r, '#232e3f', `stroke="#fff" stroke-opacity=".5" stroke-width=".6"`) + circ(px + r * .3, py - r * .45, r * .55, C.a3, 'opacity=".85"');
        }
      }
      th += fence(-XO, pzL, -XI, pzL, 14, .08);
      th += fence(-XO, pzL, -XO, pzF, 6, .08) + fence(-XI, pzL, -XI, pzF, 6, .08);
      const hs = bldg(-fr(.5), Hz + .02, .5, .3, .2, .14);
      th += hs.svg;
      /* door, a lit window, chimney */
      th += rect(hs.x - hs.ww * .08 + (doorX + fr(.5)) * hs.k, hs.y - hs.hh * .62, hs.ww * .16, hs.hh * .62, DK, `stroke="#fff" stroke-opacity=".5" stroke-width=".6"`);
      th += rect(hs.x - hs.ww * .36, hs.y - hs.hh * .7, hs.ww * .2, hs.hh * .34, C.a1, OUT(.7)) + hair(`M${F(hs.x - hs.ww * .26)} ${F(hs.y - hs.hh * .7)}v${F(hs.hh * .34)}M${F(hs.x - hs.ww * .36)} ${F(hs.y - hs.hh * .53)}h${F(hs.ww * .2)}`, .6, .6);
      th += rect(hs.x + hs.ww * .12, hs.y - hs.hh - hs.rr * 1.02, hs.ww * .1, hs.rr * .75, '#1f2938') + hair(`M${F(hs.x + hs.ww * .12)} ${F(hs.y - hs.hh - hs.rr * 1.02)}h${F(hs.ww * .1)}`, .6, .7);
      /* the figure with a watering can */
      const fz = gz[1] + .02 - (wide ? .02 : 0), [fx, fy] = pt(-1.0, fz - .02), fH = .26 * xs / fz;
      th += K.shadow(fx, fy, fH, -.9, .45, 1.9, DK2, .6) + K.figLit(fx, fy, fH, 1);
      const cx0 = fx + fH * .32, cy0 = fy - fH * .5;
      th += strokeP(`M${F(fx + fH * .1)} ${F(fy - fH * .62)}L${F(cx0 - fH * .02)} ${F(cy0)}`, C.a3, Math.max(1, fH * .06), 'stroke-linecap="round"');
      th += rect(cx0 - fH * .02, cy0 - fH * .06, fH * .22, fH * .16, '#3a4658', `stroke="#fff" stroke-opacity=".55" stroke-width=".6"`) + strokeP(`M${F(cx0 + fH * .2)} ${F(cy0)}L${F(cx0 + fH * .38)} ${F(cy0 - fH * .12)}`, '#dfe5ee', Math.max(.8, fH * .03));
      for (let i = 0; i < 6; i += 1) th += rect(cx0 + fH * (.4 + i * .05), cy0 - fH * .1 + i * i * fH * .01, Math.max(1, fH * .03), Math.max(1, fH * .03), C.a1);
    }
    /* ---- right: the mill and its yard ---- */
    {
      const pzL = gz[0] - .06, pzF = wide ? 2.12 : 2.1;
      const a = pt(XI, pzL), b = pt(XO, pzL), c = pt(XO, pzF), d2 = pt(XI, pzF);
      th += fillP(pts([a, b, c, d2], true), '#0d1218') + hair(pts([a, b, c, d2], true), .22, sw(.8));
      /* the yard's packed earth and a track to the mill door */
      const yz0 = gz[0] + .02, yz1 = gz[1] - .02;
      const y0p = pt(XI + .08, yz0), y1p = pt(XO - .08, yz0), y2p = pt(XO - .08, yz1), y3p = pt(XI + .08, yz1);
      th += fillP(pts([y0p, y1p, y2p, y3p], true), '#161e2b') + hair(pts([y0p, y1p, y2p, y3p], true), .25, .7);
      th += fillP(pts([pt(fr(.5) - .06, 1.98), pt(fr(.5) + .06, 1.98), pt(fr(.5) + .1, yz1), pt(fr(.5) - .12, yz1)], true), '#2a3648');
      const mz = wide ? 2.03 : 2.0;
      const ms = bldg(fr(.5), mz, .5, .4, .21, .15);
      th += ms.svg;
      /* wheel at the front corner, fed by the rill */
      {
        const wx = ms.x - ms.ww * .5 - .02 * ms.k, wy = ms.y - ms.hh * .3, wr = .17 * ms.k;
        th += circ(wx, wy, wr * 1.08, DK, `stroke="#fff" stroke-opacity=".6" stroke-width="${F(sw(1))}"`) + circ(wx, wy, wr * .78, 'none', `stroke="#fff" stroke-opacity=".35" stroke-width=".7"`);
        let sp2 = '';
        for (let i = 0; i < 8; i += 1) { const a2 = i / 8 * 6.283; sp2 += `M${F(wx)} ${F(wy)}L${F(wx + Math.cos(a2) * wr)} ${F(wy + Math.sin(a2) * wr)}`; th += rect(wx + Math.cos(a2) * wr - wr * .09, wy + Math.sin(a2) * wr - wr * .09, wr * .18, wr * .18, i % 3 ? '#2a3648' : C.a2); }
        th += hair(sp2, .55, Math.max(.6, sw(.8))) + circ(wx, wy, wr * .14, '#dfe5ee', 'opacity=".8"');
      }
      {
        const wr2 = .17 * ms.k, wx2 = ms.x - ms.ww * .5 - .02 * ms.k, wy2 = ms.y - ms.hh * .3;
        th += strokeP(`M${F(wx2 - wr2 * 1.7)} ${F(wy2 - wr2 * 1.12)}H${F(wx2 - wr2 * .25)}`, C.a1, sw(1.8)) + rect(wx2 - wr2 * .3, wy2 - wr2 * 1.08, 1.8 * v, 1.8 * v, C.a1) + rect(wx2 - wr2 * .05, wy2 - wr2 * .9, 1.6 * v, 1.6 * v, C.a2) + rect(wx2 - wr2 * .4, wy2 - wr2 * .8, 1.4 * v, 1.4 * v, TINT);
      }
      th += rect(ms.x + ms.ww * .1, ms.y - ms.hh * .56, ms.ww * .2, ms.hh * .56, DK, `stroke="#fff" stroke-opacity=".5" stroke-width=".6"`);
      th += rect(ms.x - ms.ww * .12, ms.y - ms.hh * .82, ms.ww * .14, ms.hh * .22, C.a1, OUT(.7));
      th += rect(ms.x + ms.ww * .08, ms.y - ms.hh - ms.rr * .75, ms.ww * .14, ms.rr * .5, DK, `stroke="#fff" stroke-opacity=".5" stroke-width=".6"`);
      th += strokeP(`M${F(ms.x + ms.ww * .15)} ${F(ms.y - ms.hh - ms.rr * .2)}v${F(-ms.rr * .75)}h${F(ms.ww * .3)}v${F(ms.rr * .2)}`, '#fff', sw(.8), 'stroke-opacity=".6"');
      /* the yard: sacks in stacks, a fence */
      const sack = (X, Z, S) => {
        const [x, y] = pt(X, Z), k = xs / Z, sw2 = .07 * k * S, sh = .085 * k * S;
        return ell(x + sw2 * .5, y + sh * .02, sw2 * .9, sh * .16, DK2, 'opacity=".5"') + rect(x - sw2 / 2, y - sh, sw2, sh, C.a3, `rx="${F(sw2 * .3)}" stroke="${DK}" stroke-width=".6"`)
          + rect(x + sw2 * .08, y - sh + 1, sw2 * .38, sh - 2, C.a2, `rx="${F(sw2 * .2)}"`) + rect(x - sw2 * .3, y - sh * 1.08, sw2 * .6, sh * .16, C.a4);
      };
      const stacks = [[fr(.28), 1.5, 3], [fr(.55), 1.5, 2], [fr(.8), 1.52, 3], [fr(.32), 1.66, 2], [fr(.7), 1.7, 1]];
      stacks.forEach(([X, Z, n]) => {
        for (let r = 0; r < n; r += 1) for (let c = 0; c < n - r; c += 1) {
          const X2 = X + (c - (n - r - 1) / 2) * .075, [gx2, gy2] = pt(X2, Z), k = xs / Z;
          const [x, y] = pt(X2, Z, r * .07);
          const sw2 = .07 * k, sh = .085 * k;
          th += rect(x - sw2 / 2, y - sh, sw2, sh, C.a3, `rx="${F(sw2 * .3)}" stroke="${DK}" stroke-width=".6"`) + rect(x + sw2 * .08, y - sh + 1, sw2 * .38, sh - 2, C.a2, `rx="${F(sw2 * .2)}"`) + rect(x - sw2 * .3, y - sh * 1.08, sw2 * .6, sh * .16, C.a4);
        }
      });
      th += fence(XI, pzL, XO, pzL, 14, .08) + fence(XI, pzL, XI, pzF, 6, .08) + fence(XO, pzL, XO, pzF, 6, .08);
      /* the figure carrying a sack */
      const [fx, fy] = pt(fr(.42), 1.78), fH = .26 * xs / 1.78;
      th += K.shadow(fx, fy, fH, -.9, .45, 1.9, DK2, .6) + K.figLit(fx, fy, fH, 1);
      th += rect(fx - fH * .2, fy - fH * .98, fH * .34, fH * .2, C.a3, `rx="${F(fH * .06)}" stroke="${DK}" stroke-width=".6"`) + rect(fx - fH * .02, fy - fH * .96, fH * .12, fH * .16, C.a2);
    }
    L.push({ cls: 'things', inner: th });
    /* ----- water: channels, banks, weirs, rills, the spring ----- */
    const chanPath = (sd) => { const a = []; for (let k = 0; k <= 40; k += 1) { const Z = lerp(2.27, Zn, k / 40); a.push([PX(sd * Xc(Z), Z), Y(Z) - (Z > 2.0 ? ((Z - 2.0) / .3) * .06 * xs / Z : 0)]); } return a; };
    let banks = '', wl = '';
    [-1, 1].forEach((sd) => {
      const c = chanPath(sd);
      const bL = [], bR = [];
      for (let k = 0; k <= 40; k += 1) { const Z = lerp(2.27, Zn, k / 40), y = c[k][1]; bL.push([PX(sd * (Xc(Z) - .045), Z), y]); bR.push([PX(sd * (Xc(Z) + .045), Z), y]); }
      banks += fillP(pts(bL.concat(bR.reverse()), true), '#0b0e13') + hair(pts(bL), .42, sw(.9)) + hair(pts(bR), .3, sw(.8));
      wl += `<path class="wl" pathLength="1" d="${pts(c)}" fill="none" stroke="${C.a3}" stroke-width="${F(sw(4.6))}" stroke-linejoin="round"/>`;
      wl += `<path class="wl" pathLength="1" d="${pts(c)}" fill="none" stroke="${C.a1}" stroke-width="${F(sw(2.2))}" stroke-linejoin="round"/>`;
      wl += `<path class="wl" pathLength="1" d="${pts(c)}" fill="none" stroke="${TINT}" stroke-width="${F(sw(.7))}" stroke-opacity=".8" stroke-linejoin="round"/>`;
    });
    let weirs = '';
    [-1, 1].forEach((sd) => {
      [1.82, 1.46].forEach((Z) => {
        const a = pt(sd * (Xc(Z) - .06), Z), b2 = pt(sd * (Xc(Z) + .06), Z), k = xs / Z;
        weirs += strokeP(`M${F(a[0])} ${F(a[1])}L${F(b2[0])} ${F(b2[1])}`, '#dfe5ee', sw(2.4), 'stroke-opacity=".85" stroke-linecap="round"');
        weirs += strokeP(`M${F(a[0])} ${F(a[1] + 2 * v)}L${F(b2[0])} ${F(b2[1] + 2 * v)}`, DK, sw(1.4), 'stroke-opacity=".7"');
        weirs += rect(pt(sd * Xc(Z), Z)[0] - .02 * k, a[1] + 3 * v, .04 * k, 2 * v, C.a2, 'opacity=".9"');
      });
    });
    /* a rill from each channel into its own field: left to the garden beds, right to the mill wheel */
    const wheelAt = (() => { const k = xs / 2.0, ms = pt(fr(.5), wide ? 2.03 : 2.0), kk = xs / (wide ? 2.03 : 2.0); return [ms[0] - .25 * kk - .02 * kk, ms[1] - .4 * .3 * kk]; })();
    const rl0 = pt(-Xc(1.62) - .01, 1.62), rl1 = pt(-.9, 1.62);
    const rr0 = pt(Xc(1.9) + .01, 1.9);
    const rillPaths = [pts([rl0, rl1]), pts([rr0, [wheelAt[0] - .29 * xs / 2.0, rr0[1]], [wheelAt[0] - .29 * xs / 2.0, wheelAt[1] - .19 * xs / 2.0]])];
    const rillBanks = rillPaths.map((d2) => `<path d="${d2}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="${F(sw(4.4))}" stroke-linejoin="round"/><path d="${d2}" fill="none" stroke="${DK}" stroke-width="${F(sw(3))}" stroke-linejoin="round"/>`).join('');
    rillPaths.forEach((d2) => { wl += `<path class="wl rill" pathLength="1" d="${d2}" fill="none" stroke="${C.a1}" stroke-width="${F(sw(1.8))}" stroke-linejoin="round"/>`; });
    L.push({ cls: 'banks', inner: banks + rillBanks });
    L.push({ cls: 'weirs', inner: weirs });
    L.push({ cls: 'water', inner: wl });

    /* the spring: a stone ring and a bright pool on the rise */
    {
      const [px, py] = pt(0, ZS, .15), rx = .2 * xs / ZS, ry = rx * .4;
      let sp = ell(px, py + 2 * v, rx * 1.28, ry * 1.3, '#0b0e13', 'opacity=".7"');
      for (let i = 0; i < 12; i += 1) {
        const a = i / 12 * 6.283, sx2 = px + Math.cos(a) * rx * 1.15, sy2 = py + Math.sin(a) * ry * 1.15, r = rx * .2;
        sp += ell(sx2, sy2 + r * .3, r * 1.1, r * .62, '#1a2331') + ell(sx2, sy2, r, r * .6, '#3a4658') + strokeP(arcP(sx2, sy2, r, r * .6, -2.6, -.3), '#fff', .6, 'stroke-opacity=".6"');
      }
      sp += ell(px, py, rx, ry, C.a3) + ell(px, py, rx * .78, ry * .78, C.a2) + ell(px, py, rx * .52, ry * .52, C.a1) + ell(px - rx * .1, py - ry * .1, rx * .24, ry * .24, TINT);
      sp += strokeP(arcP(px, py, rx * 1.5, ry * 1.5, -2.8, -.3), C.a2, sw(.9), 'stroke-opacity=".6"');
      L.push({ cls: 'spring', inner: sp });
    }

    return { layers: L };
  }
  function twoEnter(plate, d, ctx) {
    const A = ctx.anim;
    plate.querySelectorAll('.wl').forEach((p) => {
      const rill = p.classList.contains('rill');
      A(p, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { delay: d + (rill ? 450 : 0), duration: rill ? 420 : 900, easing: 'cubic-bezier(.4,0,.5,1)' });
    });
    plate.querySelectorAll('.band').forEach((g) => {
      const b = +g.dataset.b;
      A(g, [{ opacity: 0, transform: 'scaleX(.05)' }, { opacity: 1, transform: 'none' }], { delay: d + 950 + b * 190, duration: 300, easing: 'cubic-bezier(.3,.8,.3,1)' });
    });
    A(ctx.lay('spring'), [{ opacity: .6 }, { opacity: 1 }], { delay: d, duration: 300 });
    return d + 950 + 3 * 190 + 300;
  }
  S.register('twofields', { build: twoBuild, enter: twoEnter });
})(window.Scenes);
