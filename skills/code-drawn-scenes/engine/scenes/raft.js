/* Three scenes: raft, onepath, stakes. */
(function (S) {
  'use strict';
  const K = S.kit, C = K.C;
  const { rect, circ, ell, fillP, strokeP, pts, lerp, F } = K;
  const pale = '#fff', black = '#06080c';
  const layer = (cls, inner) => ({ cls, inner });
  const P = (points, fill, attr = '') => fillP(pts(points, true), fill, attr);
  const ink = (d, sw, op, tone = pale) => strokeP(d, tone, sw, `stroke-opacity="${op}"`);
  const edge = (points, sw, op, tone = pale) => ink(pts(points), sw, op, tone);
  const at = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const move = (x, y, sx, sy, inner) => `<g transform="translate(${F(x)} ${F(y)}) scale(${F(sx * 1000) / 1000} ${F(sy * 1000) / 1000})">${inner}</g>`;
  const dash = (a, b, cls, width, tone, op) => strokeP(pts([a, b]), tone, width,
    `class="${cls}" pathLength="1" stroke-dasharray="1" stroke-opacity="${op}"`);
  const sky = (w, hy) => K.skyBands(w, hy + 1, [1.55, 1.25, 1.03, .9, .8, .76, .7]);

  // All tracks, the raft's starting position and the slip share this camera.
  function harbour(w, h) {
    const wide = w >= 760, short = !wide && h < 380;
    const x = w * (wide ? .724 : .63), y = h * (wide ? .563 : short ? .64 : .599);
    const width = w * (wide ? .24 : .225);
    return { wide, short, x, y, width, hy: h * (wide ? .42 : .46), slip: [w * (wide ? .47 : .393), h * (wide ? .49 : .525)] };
  }

  function yard(hx, hy, width, height) {
    const keel = 'M1 -44Q14 -39 32 -40Q64 -41 101 -57Q97 -43 89 -33Q84 -20 66 -17Q46 -14 25 -19Q9 -24 1 -44Z';
    let bones = '', rails = '';
    for (let i = 0; i < 10; i += 1) {
      const x = 10 + i * 8.5, y = -39 - i * 1.35;
      bones += `M${F(x + 7)} ${F(y - 8)}Q${F(x + 5)} ${F(y + 7)} ${F(x - 2)} ${F(-22 + 5 * Math.sin(i * .4))}`;
    }
    let docks = ink('M13 0L25 -27L35 0M42 0L54 -21L66 0M68 0L79 -24L91 0', 2.4, .9, black);
    docks += ink('M15 -2L25 -24L33 -2M45 -2L54 -19L64 -2M71 -2L79 -21L89 -2', .45, .48);
    for (const x of [7, 26, 49, 72, 92]) rails += `M${x} -54V3`;
    const lattice = ink(rails + 'M5 -35H29M65 -35H97M7 -11H92M7 -11L26 -35M72 -35L92 -11', .36, .43);
    const crane = ink('M73 -36V-72L97 -63L107 -56L93 -60L75 -66M73 -72L79 -59L91 -65M76 -69L73 -51M104 -57V-39Q104 -36 102 -37', .49, .65);
    const skin = 'M2 -43Q13 -31 30 -30Q57 -26 89 -37L84 -30Q68 -20 44 -20Q17 -20 8 -33Z';
    const body = fillP(keel, '#28303a') + fillP('M1 -44Q20 -37 48 -42Q73 -46 101 -57Q82 -40 68 -35Q38 -29 11 -35Z', C.n2)
      + ink(bones, .56, .59) + fillP(skin, '#17212c') + ink(keel, .67, .69)
      + ink('M8 -34Q44 -19 88 -37M12 -29Q46 -17 84 -33M18 -24Q47 -16 78 -28', .35, .48)
      + ink('M2 -44Q0 -48 1 -53M99 -51L103 -61', 1.02, .56);
    const ladder = (x, yy, tilt) => {
      let d = `M${x} 1L${x + tilt} ${yy}M${x + 5} 1L${x + 5 + tilt} ${yy}`;
      for (let i = 1; i <= 9; i += 1) d += `M${F(x + tilt * i / 10)} ${F(lerp(1, yy, i / 10))}h5`;
      return ink(d, .44, .68);
    };
    const idle = K.figDark(34, -41, 10.2) + K.figDark(61, -46, 9.6) + ink('M33 -48L31 -46L33 -44M62 -52L64 -50', .5, .54);
    return move(hx, hy, width / 108, height / 77, docks + body + idle + lattice + crane + ladder(12, -39, 6) + ladder(79, -44, -7));
  }

  function boat(x, y, width, height) {
    const W = width / 100, H = height / 100;
    const sail = fillP('M46 -90Q59 -71 86 -35Q64 -34 47 -22Q42 -51 46 -90Z', C.a2)
      + fillP('M46 -90Q51 -55 47 -22Q60 -35 66 -37Q54 -52 46 -90Z', C.a3)
      + P([[51, -64], [60, -58], [58, -49], [51, -51]], C.a1)
      + P([[62, -48], [72, -48], [77, -40], [66, -36]], C.a4)
      + ink('M46 -90Q59 -71 86 -35Q64 -34 47 -22Q42 -51 46 -90Z', .62, .57);
    let timber = '';
    [[3, 91], [10, 97], [-3, 88], [5, 103], [12, 94]].forEach(([l, r], j) => {
      const yy = -7 + j * 3.4;
      const top = [[l, yy + 1], [r, yy - 2.8], [r - 4, yy], [l - 3, yy + 3]];
      timber += P([[l - 3, yy + 3], [r - 4, yy], [r - 4, yy + 1.8], [l - 3, yy + 4.8]], C.a4)
        + P(top, [C.a3, C.a2, C.a3, C.a1, C.a2][j]) + edge(top.slice(0, 2), .32, .49)
        + ink(`M${l + 3} ${F(yy + 2)}l${F(r * .36)} -1.3m7 -.2l11 -.38m6 -.19l13 -.45`, .36, .72, C.a4)
        + ink(`M${F(r - 6)} ${F(yy + 1)}l-2 1`, .44, .65, C.a2);
    });
    const seams = ink('M51 -64L60 -58L58 -49L51 -51ZM62 -48L72 -48L77 -40L66 -36Z', .34, .72, C.a4)
      + ink('M48 -81Q56 -62 64 -55M69 -53Q72 -46 79 -40M49 -27Q60 -35 75 -36', .44, .49, C.a4);
    const lash = ink('M22 -8L20 8M25 -8L23 8M77 -11L74 6M80 -11L77 6', .92, .85, C.a4);
    const figure = move(25, -.8, 1, 1, K.shadow(0, 0, 25, -33, 4, 1.25, black, .59)
      + K.figLit(0, 0, 25, 1) + ink('M-1 -17Q-5 -12 -10 -14L-13 -16M0 -14L-6 -10L-16 -11', 1.43, .95, C.a1));
    return move(x - width / 2, y, W, H, ell(47, 11, 53, 6, black, 'opacity=".66"') + timber
      + ink('M44 0L44 -94M44 -87L12 -1M47 -24L88 -3', 1.12, .85, C.a4)
      + ink('M45 -91V-1', .57, .84, C.a1) + sail + seams + lash + figure
      + ink('M17 -26L-6 20', 1.3, .94, C.a2) + ink('M-13 20q7 -4 15 -1m-11 3q6 -2 16 -1', .5, .5));
  }

  function raftScene(w, h) {
    const { wide, short, x, y, width, hy, slip } = harbour(w, h);
    const u = K.unit(w, h), R = K.rnd(41);
    const sx = w * (wide ? .825 : .80), sr = w * (wide ? .143 : .226);
    const sun = { x: sx, y: hy, r: sr };
    const ridge = K.ridge(w, hy - u, 10 * u, 75, { sharp: .35, step: 8 });
    let water = rect(0, hy, w, h - hy, C.n2);
    for (let i = 0; i < 11; i += 1) {
      const t = i / 11, yy = hy + (h - hy) * t ** 1.6;
      water += rect(0, yy, w, (h - hy) * (((i + 1) / 11) ** 1.6 - t ** 1.6) + .5, [C.n2, C.n1, C.n2, C.n1, C.n2, C.n1, C.n1, '#0b0e13', C.n1, '#0b0e13', '#0b0e13'][i]);
    }
    let waves = '';
    for (let i = 0; i < (wide ? 126 : 68); i += 1) {
      const t = R() ** 1.65, yy = hy + (h - hy) * t, xx = R() * w;
      waves += `M${F(xx)} ${F(yy)}h${F((3 + R() * 15) * (1 + 4 * t) * u)}`;
    }
    water += ink(waves, .62 * u, .18);
    let shines = '';
    [0, 1, 2, 3, 4, 5].forEach((i) => {
      const t = i / 5, yy = hy + (h - hy) * (.037 + .59 * t ** 1.48);
      const mid = sx - sr * (.09 + .35 * t), span = sr * (1.3 - .94 * t), hh = (wide ? 3.5 : 1.8) * (1 + .52 * t);
      shines += P([[mid - span / 2, yy], [mid + span / 2, yy], [mid + span * .43, yy + hh], [mid - span * .38, yy + hh]],
        i < 2 ? C.a2 : C.a3, 'class="reflect" opacity=".83"');
    });
    const coast = [[0, hy + h * .02], [w * .16, hy + h * .022], [slip[0] - width * .13, slip[1] - h * .021],
      [slip[0] + width * .015, slip[1]], [slip[0] - width * .25, slip[1] + h * .027], [w * .13, hy + h * .123], [0, hy + h * .15]];
    let shore = P(coast, C.n3) + P([coast[3], coast[4], coast[5], coast[6], [0, coast[6][1] + h * .026]], C.n1)
      + edge(coast.slice(2), 1.05 * u, .44);
    shore += P([[slip[0] - .25 * width, slip[1] - .035 * h], [slip[0] - .11 * width, slip[1] - .052 * h], slip,
      [slip[0] - .063 * width, slip[1] + .013 * h]], C.n1, 'stroke="#fff" stroke-opacity=".35"');
    const wakes = [-1, 0, 1].map((j) => {
      const end = [x - width * (.5 + j * .035), y + h * (.018 + .014 * j)];
      const start = [slip[0], slip[1] + j * 2 * u];
      return strokeP(`M${F(start[0])} ${F(start[1])}Q${F(lerp(start[0], end[0], .47))} ${F(lerp(start[1], end[1], .24))} ${F(end[0])} ${F(end[1])}`,
        pale, (.72 + .14 * (1 - Math.abs(j))) * u, 'class="wake-line" pathLength="1" stroke-dasharray="1" stroke-opacity=".56"');
    }).join('');
    let shoreGrain = '';
    for (let i = 0; i < (wide ? 51 : 22); i += 1) {
      const px = R() * (slip[0] - width * .26), py = hy + h * (.037 + .083 * R()) * (1 - .73 * px / slip[0]);
      shoreGrain += `M${F(px)} ${F(py)}l${F(u * (1.5 + R() * 9))} ${F(-R() * u)}`;
    }
    const birds = K.birds([[w * .39, hy * .42, 1], [w * .43, hy * .37, 0], [w * .46, hy * .44, 0]], u, 'rgba(255,255,255,.39)');
    return { layers: [
      layer('sky', sky(w, hy) + K.stars(R, w, hy, wide ? 38 : 17, { x: sx, y: hy, r: sr * 1.65 }, u) + birds),
      layer('sun', K.glow(sx, hy, sr, .59, 1) + K.sunDiscs(sx, hy, sr, u)),
      layer('horizon', K.fillRidge(ridge, hy + 3 * u, C.n3) + K.rims(ridge, sun, u, { reach: sr * 2 })),
      layer('water', water), layer('light', shines), layer('shore', shore + ink(shoreGrain, .73 * u, .26)),
      layer('yard', yard(w * (wide ? .14 : .032), hy + h * .073, w * (wide ? .18 : .34), h * (wide ? .205 : short ? .28 : .29))),
      layer('wake', wakes), layer('raft', boat(x, y, width, h * (wide ? .361 : short ? .268 : .249))),
    ] };
  }

  /* ================= onepath: a crossroads in rolling country at dusk; every road is closed but one ================= */
  const OPDK = '#07090d', OPMID = '#16202c', OPFACE = '#141c28', OPHI = '#34445c';
  const hexOf = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const p = hexOf(a), q = hexOf(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); };
  const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const HILL = ['#2a364e', '#1c2537', '#141b28', '#0a0d13'];

  /* a smooth curve through hand-set points, sampled about every `step` px, each sample with its unit tangent */
  function opSpline(ctrl, step) {
    const n = ctrl.length, out = [];
    const g = (i) => ctrl[clampN(i, 0, n - 1)];
    for (let i = 0; i < n - 1; i += 1) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      const m = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let j = i ? 1 : 0; j <= m; j += 1) {
        const t = j / m, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, e) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - e) * t2 + (-a + 3 * b - 3 * c + e) * t3);
        out.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]) });
      }
    }
    out.forEach((p, i) => {
      const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
      p.tx = dx / l; p.ty = dy / l; p.t = i / (out.length - 1);
    });
    return out;
  }

  /* a road from the junction to the far hills: a straight run to its end with a swing either side that shrinks with distance */
  function opCtrl(r, yh, jy) {
    const out = [];
    for (let i = 0; i <= 18; i += 1) {
      const t = i / 18, y = r.y0 + (r.y1 - r.y0) * (1 - Math.pow(1 - t, 1.4)), sc = (y - yh) / (jy - yh);
      const u0 = Math.min(1, Math.max(0, (t - .06) / .32));
      out.push([lerp(r.x0, r.x1, t) + r.A * sc * Math.sin(r.c * 6.283 * t + r.ph) * u0 * u0 * (3 - 2 * u0), y]);
    }
    return out;
  }

  /* local frame on a road: a is across (-1 and 1 are the road's edges), b is up, both in half road widths */
  function opFrame(p, k0 = 1) {
    const hw = p.w / 2 * 1.1 * k0;
    return { hw, f: (a, b) => [p.x + a * hw, p.y + a * p.tx * .1 * hw - b * hw] };
  }
  const lq = (f, list, fill, ex = '') => fillP(pts(list.map(([a, b]) => f(a, b)), true), fill, ex);
  const lb = (f, a0, a1, b0, b1, fill) => lq(f, [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], fill);
  const ll = (f, list, sw, op, tone = pale) => strokeP(pts(list.map(([a, b]) => f(a, b))), tone, sw, `stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round"`);
  /* a shadow thrown toward the viewer and to the left (the sun is behind and to the right) */
  const lshade = (f, a0, a1, hgt) => lq(f, [[a0, 0], [a1, 0], [a1 - hgt * .62, -hgt * .3], [a0 - hgt * .62, -hgt * .3]], black, 'opacity=".5"');

  function opGate(f, hw) {
    const sw = Math.max(.45, hw * .016);
    let s = lshade(f, -1.3, 1.3, 1.1);
    s += lb(f, -1.3, -1.1, 0, 1.12, OPDK) + lb(f, -1.16, -1.1, 0, 1.12, OPHI) + lb(f, -1.34, -1.06, 1.12, 1.2, OPMID);
    s += lb(f, 1.1, 1.3, 0, 1.12, OPDK) + lb(f, 1.24, 1.3, 0, 1.12, OPHI) + lb(f, 1.06, 1.34, 1.12, 1.2, OPMID);
    s += lb(f, -1.1, -.98, .12, 1.0, OPFACE) + lb(f, .98, 1.1, .12, 1.0, OPFACE);
    for (const b of [.12, .34, .56, .78]) s += lb(f, -1.1, 1.1, b, b + .11, OPFACE) + ll(f, [[-1.1, b + .11], [1.1, b + .11]], sw, .55);
    s += lq(f, [[-1, .12], [-.86, .12], [1.02, .9], [.88, .99]], '#0a0e14') + ll(f, [[-.86, .12], [1.02, .9]], sw, .3);
    s += ll(f, [[1.1, .5], [1.2, .44], [1.2, .3]], sw * 1.5, .7) + lb(f, 1.14, 1.27, .16, .3, '#c5d0e4');
    s += ll(f, [[-1.04, .96], [-1.04, .08]], sw, .3);
    return s;
  }

  function opTree(f, hw) {
    const sw = Math.max(.45, hw * .016), A0 = -1.5, A1 = 1.05;
    const T = (a) => { const t = (a - A0) / (A1 - A0); return [.04 + .12 * t, .62 - .22 * t]; };
    const low = [], up = [], mid = [];
    for (let i = 0; i <= 12; i += 1) {
      const a = lerp(A0, A1, i / 12), [b0, th] = T(a), wob = Math.sin(i * 1.9) * .012;
      low.push([a, b0 + wob]); up.push([a, b0 + th + wob]); mid.push([a, b0 + th * .62 + wob]);
    }
    let s = lshade(f, -1.8, 1.6, .7);
    s += lq(f, low.concat(up.slice().reverse()), '#080c12') + lq(f, mid.concat(up.slice().reverse()), '#1a2535');
    s += ll(f, up, sw * 1.8, .85);
    s += ll(f, [[-1.2, .3], [-.7, .26], [-.2, .31]], sw, .2) + ll(f, [[.1, .24], [.6, .3], [1.1, .27]], sw, .2) + ll(f, [[-.6, .46], [0, .5], [.5, .46]], sw, .16);
    // root plate standing at the left end: an earth-heavy disc with torn roots
    const root = [];
    for (let i = 0; i < 18; i += 1) { const q = i / 18 * 6.283, r = .5 + .05 * Math.sin(i * 2.3); root.push([A0 - .04 + Math.cos(q) * r * .72, .5 + Math.sin(q) * r]); }
    s += lq(f, root, OPDK) + ll(f, root.slice(8, 15), sw * 1.1, .5);
    for (const [ra, rb, ex, ey] of [[A0 - .38, .8, -.28, .3], [A0 - .42, .45, -.3, -.04], [A0 - .22, 1.18, -.12, .3], [A0 + .12, 1.26, .1, .2]]) s += ll(f, [[ra, rb], [ra + ex, rb + ey]], sw * 2.2, .95, OPDK) + ll(f, [[ra, rb], [ra + ex, rb + ey]], sw * .7, .25);
    // the crown end: a heap of dark leaf masses, with broken boughs standing off the trunk
    const hwOf = (f2) => Math.hypot(f2(1, 0)[0] - f2(0, 0)[0], f2(1, 0)[1] - f2(0, 0)[1]);
    const U = hwOf(f);
    for (const [ba, bb, ex, ey] of [[-.5, .56, -.25, .62], [.15, .5, .12, .78], [.62, .46, .36, .6]]) {
      s += ll(f, [[ba, bb], [ba + ex * .5, bb + ey * .6], [ba + ex, bb + ey]], sw * 3, .95, OPDK) + ll(f, [[ba, bb], [ba + ex * .5, bb + ey * .6], [ba + ex, bb + ey]], sw * .8, .3);
    }
    for (const [ca, cb, cr] of [[1.0, .5, .3], [1.3, .62, .28], [1.26, .92, .22], [1.6, .46, .22], [.96, .86, .2], [1.56, .8, .18], [1.45, .26, .2]]) {
      const [cx, cy] = f(ca, cb);
      const r2 = cr * U, ring = (k0) => Array.from({ length: 11 }, (_, i) => { const q = i / 11 * 6.283, rr = r2 * k0 * (.84 + .22 * Math.sin(i * 2.7 + ca * 3) + .12 * Math.cos(i * 4.1)); return [cx + Math.cos(q) * rr, cy + Math.sin(q) * rr * .92]; });
      s += fillP(pts(ring(1), true), '#080c12') + fillP(pts(ring(.62).map(([x, y]) => [x + r2 * .16, y - r2 * .14]), true), '#131d2b')
        + strokeP(pts(ring(1).slice(8, 11).concat([ring(1)[0], ring(1)[1]])), '#fff', sw * 1.1, 'stroke-opacity=".4"');
    }
    return s;
  }

  function opRope(f, hw) {
    const sw = Math.max(.45, hw * .016);
    const curve = (b0, sag, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [-1.2 + 2.4 * t, b0 - sag * 4 * t * (1 - t)]; });
    let s = lshade(f, -1.3, 1.3, .9);
    for (const a of [-1.28, 1.12]) s += lb(f, a, a + .16, 0, .98, OPDK) + lb(f, a + .1, a + .16, 0, .98, OPHI) + lb(f, a - .03, a + .19, .98, 1.06, OPMID);
    const top = curve(.84, .2, 14), low = curve(.5, .12, 14);
    s += ll(f, low, sw * 2.2, .95, OPDK) + ll(f, low, sw * .9, .5);
    for (let i = 1; i < 14; i += 1) {
      if (i % 2) continue;
      const [a, b] = top[i];
      s += lq(f, [[a - .13, b], [a + .13, b], [a, b - .42]], i % 4 ? '#2a364c' : '#0a0e14') + ll(f, [[a - .13, b], [a, b - .42], [a + .13, b]], sw, .5);
    }
    s += ll(f, top, sw * 2.4, .95, OPDK) + ll(f, top, sw * 1.1, .8);
    return s;
  }

  function opBarrier(f, hw) {
    const sw = Math.max(.45, hw * .016);
    let s = lshade(f, -1.4, 1.4, 1);
    for (const a0 of [-.98, .98]) {
      s += lq(f, [[a0 - .3, 0], [a0 - .19, 0], [a0 - .04, .9], [a0 - .15, .9]], OPDK) + lq(f, [[a0 + .19, 0], [a0 + .3, 0], [a0 + .15, .9], [a0 + .04, .9]], OPDK);
      s += ll(f, [[a0 + .19, 0], [a0 + .04, .9]], sw, .3);
    }
    for (const [b0, b1] of [[.3, .5], [.64, .88]]) {
      s += lb(f, -1.4, 1.4, b0, b1, OPFACE);
      for (let i = 0; i < 11; i += 1) { const a = -1.4 + i * .255; s += lq(f, [[a, b0], [a + .13, b0], [a + .26, b1], [a + .13, b1]], '#9fb0cc', 'opacity=".5"'); }
      s += ll(f, [[-1.4, b1], [1.4, b1]], sw * 1.1, .65) + lb(f, 1.4, 1.47, b0, b1, '#26324a') + lb(f, -1.47, -1.4, b0, b1, '#26324a');
    }
    for (const sg of [1, -1]) {
      const d = [[-1.0 * sg, .3], [-.86 * sg, .3], [1.0 * sg, .9], [.86 * sg, .9]];
      s += lq(f, d, '#0f1520') + ll(f, [d[1], d[2]], sw * 1.1, .55) + ll(f, [d[0], d[3]], sw, .2);
    }
    return s;
  }

  /* the bridge is gone: a cut across the road, two abutments, broken beams, planks in the gap */
  function opBridge(pa, pb) {
    const A = opFrame(pa), B = opFrame(pb), sw = Math.max(.5, A.hw * .018);
    const edge = (fr, jit) => Array.from({ length: 17 }, (_, i) => { const a = -2.4 + 4.8 * i / 16; return fr.f(a, jit * (i % 3 === 1 ? .1 : i % 2 ? -.04 : .06)); });
    const near = edge(A, 1), far = edge(B, 1.2);
    const mixp = (k) => near.map(([x, y], i) => [lerp(x, far[i][0], k), lerp(y, far[i][1], k)]);
    // the cut: far wall in lit stone, dark void, a stepped band of water along the near lip
    let s = fillP(pts(near.concat(far.slice().reverse()), true), '#080c13');
    const wall = far.map(([x, y]) => [x, y + A.hw * .62]);
    s += fillP(pts(far.concat(wall.slice().reverse()), true), '#1f2b3d') + strokeP(pts(far), '#fff', sw * 1.3, 'stroke-opacity=".55"');
    s += strokeP(pts(far.map(([x, y]) => [x, y + A.hw * .22])), '#fff', sw, 'stroke-opacity=".16"') + strokeP(pts(far.map(([x, y]) => [x, y + A.hw * .42])), '#fff', sw, 'stroke-opacity=".12"');
    const w0 = mixp(.1), w1 = mixp(.42);
    s += fillP(pts(w0.concat(w1.slice().reverse()), true), '#2f4666', 'opacity=".75"') + fillP(pts(w0.concat(mixp(.22).slice().reverse()), true), '#4c6a94', 'opacity=".55"');
    s += strokeP(pts(mixp(.3).slice(2, 15)), '#fff', sw, 'stroke-opacity=".3"');
    // abutments of dressed stone on both banks
    const blk = (fr, a) => lb(fr.f, a, a + .46, 0, .34, '#26334a') + lb(fr.f, a, a + .46, .34, .4, '#3a4c6a') + lb(fr.f, a + .3, a + .46, 0, .34, OPHI) + ll(fr.f, [[a, .4], [a + .46, .4]], sw, .6);
    s += blk(A, -1.36) + blk(A, .9) + blk(B, -1.36) + blk(B, .9);
    // beams broken off the near bank, one plank dropped across the gap, rail posts left standing on the far side
    const gap = (a, b, k) => { const [x0, y0] = A.f(a, b), [x1, y1] = B.f(a, b); return [lerp(x0, x1, k), lerp(y0, y1, k)]; };
    for (const [a, k, drop] of [[-.7, .42, .6], [.2, .34, .78], [.74, .26, .5]]) {
      const p0 = gap(a, .06, 0), p1 = gap(a, .06, k), p2 = [p1[0] + A.hw * .08, p1[1] + A.hw * drop];
      s += strokeP(pts([p0, p1, p2]), OPDK, sw * 4.2, 'stroke-linejoin="round"') + strokeP(pts([p0, p1, p2]), '#fff', sw * 1.1, 'stroke-opacity=".5"');
      s += strokeP(pts([p0, p1]), '#46587a', sw * 1.8, 'stroke-opacity=".9"');
    }
    const pl = [gap(-.5, 0, .9), gap(.3, 0, .74), gap(.46, -.4, .78), gap(-.34, -.4, .94)];
    s += fillP(pts(pl, true), '#16202e') + strokeP(pts([pl[0], pl[1]]), '#fff', sw * 1.1, 'stroke-opacity=".6"');
    for (const sg of [-1, 1]) s += ll(B.f, [[1.2 * sg, .3], [1.3 * sg + (sg > 0 ? .2 : 0), 1.05]], sw * 3.4, .95, OPDK) + ll(B.f, [[1.2 * sg, .3], [1.3 * sg + (sg > 0 ? .2 : 0), 1.05]], sw * 1.1, .55);
    s += ll(B.f, [[-1.3, .95], [-.5, .7], [.3, .42]], sw * .9, .55);
    return s;
  }

  function opPine(x, yb, H, tone, rimTone, rimOp, side) {
    const wT = H * .3;
    let s = rect(x - H * .03, yb - H * .16, H * .06, H * .16, black);
    for (let i = 0; i < 3; i += 1) {
      const by = yb - H * (.1 + .26 * i), hw2 = wT * (1 - .24 * i), ay = by - H * .44;
      s += fillP(`M${F(x - hw2)} ${F(by)}L${F(x)} ${F(ay)}L${F(x + hw2)} ${F(by)}Z`, tone)
        + fillP(`M${F(x)} ${F(ay)}L${F(x + side * hw2)} ${F(by)}L${F(x + side * hw2 * .45)} ${F(by)}Z`, rimTone, `opacity="${rimOp}"`);
    }
    return s;
  }

  function opTraveller(x, y, H) {
    const body = [
      fillP('M-8 -36L-1 -36L-2 -5L-9 -5Z', C.a3), fillP('M1 -36L8 -36L9 -5L2 -5Z', C.a2),
      fillP('M5 -36L8 -36L9 -5L6 -5Z', C.a1), rect(-10, -6, 9, 6, C.a5, 'rx="2"'), rect(1, -6, 10, 6, C.a5, 'rx="2"'),
      fillP('M-14 -80Q-16 -56 -18 -28L18 -28Q17 -56 14 -80Q0 -86 -14 -80Z', C.a1),
      fillP('M9 -81Q13 -57 14 -29L18 -28Q17 -56 14 -80Z', '#ffd27a'),
      fillP('M-15 -46L-18 -28L-9 -28Z', C.a4),
      rect(-14, -80, 27, 38, C.a3, 'rx="6"'), rect(5, -78, 8, 34, C.a1, 'rx="3"'),
      rect(-16, -88, 32, 10, C.a2, 'rx="5"'), rect(7, -87, 9, 8, C.a1, 'rx="3"'),
      strokeP('M-5 -78V-48M5 -78V-48', C.a5, 1.4, 'stroke-opacity=".9"'),
      strokeP('M-14 -62L-17 -48', C.a4, 5.4, 'stroke-linecap="round"'),
      strokeP('M13 -75L22 -56', C.a3, 5.4, 'stroke-linecap="round"'), circ(22.5, -55, 2.7, C.a1),
      strokeP('M23 3L25 -110', C.a2, 2.4, 'stroke-linecap="round"'), strokeP('M24 -2L25.6 -108', C.a1, .9, 'stroke-opacity=".8"'), strokeP('M25.5 -110L25.5 -104', C.a3, 1.2),
      rect(21, -104, 9, 11, C.a3), rect(22.4, -102.6, 6.2, 8.2, C.a1), rect(24, -101.4, 3, 3.4, '#ffe9b8'), rect(20, -105, 11, 1.6, C.a5), rect(20, -93.4, 11, 1.4, C.a5),
      circ(1, -96, 8.2, C.a1), fillP('M-3 -92Q-3 -90 1 -90.4L1 -104Q-4 -102 -3 -92Z', C.a2),
      ell(1, -99, 13.5, 3, C.a3), fillP('M-8 -99Q-6 -111 1 -111Q9 -111 10 -99Z', C.a2), fillP('M3 -110Q9 -108 10 -99L6 -99Z', C.a1),
    ].join('');
    const halo = body.replace(/fill="#[0-9a-fA-F]{3,6}"/g, 'fill="#07090d"').replace(/stroke="#[0-9a-fA-F]{3,6}"/g, 'stroke="#07090d"')
      .replace(/stroke-width="([\d.]+)"/g, (m, v) => `stroke-width="${Number(v) + 4}"`);
    const glow = rect(12, -126, 27, 31, C.a5, 'opacity=".5"') + rect(16, -122, 19, 23, C.a4, 'opacity=".5"');
    return move(x, y, H / 112, H / 112, `${glow}<g stroke="#07090d" stroke-width="4" stroke-linejoin="round" opacity=".85">${halo}</g>${body}`);
  }

  function opSign(x, y, H) {
    const s = H / 200;
    let g = fillP('M-6 0L-5.5 -204L5.5 -204L6 0Z', '#0e141c') + rect(1.6, -204, 4, 204, OPHI, 'opacity=".9"')
      + strokeP('M-6 0L-5.5 -204', '#fff', .8, 'stroke-opacity=".26"')
      + fillP('M-8 -204L0 -214L8 -204Z', '#151d29') + strokeP('M-8 -204L0 -214L8 -204', '#fff', .7, 'stroke-opacity=".4"');
    // pale scars where the other arms hung, with a bolt each
    for (const yy of [-118, -138, -158, -178]) {
      g += rect(-5.2, yy, 10.4, 12, 'none', 'stroke="#fff" stroke-opacity=".22" stroke-width=".8"') + circ(0, yy + 6, .9, '#fff', 'opacity=".4"');
    }
    // the one arm left: lit amber, pointing up the lit road
    g += fillP('M5 -194L66 -204L90 -190L66 -176L5 -172Z', C.a4) + fillP('M5 -194L66 -204L90 -190L5 -186Z', C.a2)
      + fillP('M5 -186L90 -190L66 -176L5 -172Z', C.a3)
      + strokeP('M5 -194L66 -204L90 -190', C.a1, 1.4, 'stroke-linecap="round" stroke-linejoin="round"') + strokeP('M5 -172L66 -176L90 -190', '#fff', .6, 'stroke-opacity=".5"')
      + circ(14, -184, 1.6, C.a5) + strokeP('M28 -191L37 -186L28 -181M42 -191L51 -186L42 -181', C.a5, .9, 'stroke-opacity=".7" stroke-linejoin="round"');
    // the taken-down arms, stacked neatly at the foot
    const planks = [[-44, 4, 76, 1], [-48, -1, 66, 0], [-42, -6, 80, 1], [-47, -11, 62, 0], [-43, -16, 72, 1]];
    for (const [px, py, len, tip] of planks) {
      const x0 = px, x1 = px + len;
      g += fillP(`M${x0} ${py}L${x1} ${py - 3}L${x1} ${py + 2}L${x0} ${py + 5}Z`, '#0a0e14')
        + fillP(`M${x0} ${py}L${x1 - 4} ${py - 3}L${x1 + 8} ${py - 5.5}L${x1 - 2} ${py - 8.5}L${x0} ${py - 6}Z`, tip ? '#34425a' : '#2a364c')
        + strokeP(`M${x0} ${py - 6}L${x1 - 2} ${py - 8.5}L${x1 + 8} ${py - 5.5}`, '#fff', .9, 'stroke-opacity=".6" stroke-linejoin="round"');
    }
    return move(x, y, s, s, g);
  }

  const OP_LAPTOP = {
    vw: 1440, vh: 900, bases: [391, 436, 494, 554], amps: [22, 24, 24, 8], seeds: [91, 29, 77, 5],
    bumps: [[[560, 78, 190], [1340, 96, 170]], [[430, 52, 200], [1190, 44, 150]], [[1420, 50, 130], [690, 18, 120]], []],
    sun: { x: 1060, y: 331, r: 177 }, k: 1.3, jy: 640, yh: 330, w0: 88, plaza: { x: 928, rx: 225, ry: 32 },
    walker: { x: 806, y: 650, h: 124 }, sign: { x: 888, y: 644, h: 240 },
    trees: [22, 34, 40], tree: 92,
    birds: [[930, 190, 1], [980, 160, 0], [1070, 205, 0], [1040, 132, 0]],
    roads: [
      { kind: 'lit', x0: 962, y0: 650, x1: 1036, y1: 414, A: 84, c: 1.1, ph: 3.14 },
      { kind: 'tree', ord: 3, atY: 540, x0: 770, y0: 626, x1: 496, y1: 416, A: 30, c: 1, ph: 0, k: 1.2 },
      { kind: 'bridge', ord: 5, atY: 494, x0: 1170, y0: 620, x1: 1340, y1: 440, A: 30, c: 1.2, ph: 2, k: .9 },
      { kind: 'rope', ord: 2, atY: 520, x0: 1040, y0: 618, x1: 1170, y1: 446, A: 30, c: 1.1, ph: .5, k: .9 },
      { kind: 'barrier', ord: 1, atY: 576, x0: 1080, y0: 628, x1: 1240, y1: 500, A: 30, c: 1, ph: 3.4, k: .95 },
      { kind: 'gate', ord: 0, atY: 618, x0: 1206, y0: 646, x1: 1390, y1: 540, A: 18, c: .9, ph: 1, k: .95 },
    ],
  };

  const OP_PHONE = {
    vw: 390, vh: 484, bases: [226, 262, 304, 350], amps: [12, 14, 12, 5], seeds: [91, 29, 77, 5], bumps: [[[96, 24, 80], [392, 40, 66]], [[30, 12, 60]], [[372, 12, 60]], []],
    sun: { x: 288, y: 192, r: 70 }, jy: 364, yh: 204, w0: 68, plaza: { x: 150, rx: 140, ry: 18 },
    walker: { x: 152, y: 368, h: 76 }, sign: { x: 66, y: 364, h: 136 },
    trees: [8, 12, 12], tree: 56,
    birds: [[246, 112, 1], [272, 94, 0], [330, 128, 0]],
    roads: [
      { kind: 'lit', x0: 182, y0: 358, x1: 288, y1: 226, A: 36, c: 1.1, ph: 3.14 },
      { kind: 'tree', ord: 1, atY: 312, k: 1.1, x0: 86, y0: 352, x1: 12, y1: 270, A: 14, c: 1, ph: 0 },
      { kind: 'barrier', ord: 0, atY: 298, x0: 262, y0: 352, x1: 366, y1: 262, A: 14, c: 1, ph: 3.4 },
      { kind: 'gate', ord: 2, atY: 350, k: .82, x0: 300, y0: 364, x1: 392, y1: 318, A: 8, c: 1, ph: 1 },
      { kind: 'rope', ord: 3, atY: 262, k: .9, x0: 126, y0: 344, x1: 156, y1: 240, A: 12, c: 1.1, ph: .5 },
    ],
  };

  function onepathScene(w, h) {
    const wide = w >= 760, G = wide ? OP_LAPTOP : OP_PHONE;
    const X = (v) => v * w / G.vw, Y = (v) => v * h / G.vh;
    const sz = wide ? w / G.vw : Math.pow(h / G.vh, .6);
    const u = K.unit(w, h), R = K.rnd(62);
    const sun = { x: X(G.sun.x), y: Y(G.sun.y), r: G.sun.r * (wide ? w / G.vw : Math.min(1, h / G.vh * 1.4)) };
    const vs = h / G.vh;
    const rs = wide ? 12 : 8, sp = wide ? 7 : 5;
    const rg = G.bases.map((b, i) => {
      const line = K.ridge(w, Y(b), G.amps[i] * vs, G.seeds[i], i === 0
        ? { sharp: .4, step: rs, dip: { x: sun.x, w: sun.r * .72, d: G.amps[0] * 1.2 * vs } } : { sharp: .2, step: rs });
      (G.bumps[i] || []).forEach(([bx, bh, bs]) => line.forEach((q) => { q[1] -= bh * vs * Math.exp(-Math.pow((q[0] - X(bx)) / (bs * w / G.vw), 2)); }));
      return line;
    });
    const rstep = rg[0][1][0] - rg[0][0][0];
    const ryAt = (k, x) => { const a = rg[k], f = clampN((x - a[0][0]) / rstep, 0, a.length - 1.001), i = Math.floor(f); return lerp(a[i][1], a[i + 1][1], f - i); };
    const bandOf = (x, y) => { let b = -1; for (let k = 0; k < rg.length; k += 1) if (y >= ryAt(k, x)) b = k; return b; };
    const jy = Y(G.jy), yh = Y(G.yh), w0 = G.w0 * sz;
    const widthAt = (y) => Math.max(1, w0 * Math.pow(Math.max(0, (y - yh) / (jy - yh)), .8));
    const hv = (p) => [-p.ty * p.w / 2, p.tx * (.1 + .3 * clampN((p.y - yh) / (jy - yh), 0, 1)) * p.w / 2];

    const lay = rg.map(() => ({ road: '', bars: [], lit: '' }));
    const roadSamples = [];
    let litInfo = null, litSamples = null;

    G.roads.forEach((r) => {
      const s = opSpline((r.ctrl || opCtrl(r, G.yh, G.jy)).map(([x, y]) => [X(x), Y(y)]), sp);
      s.forEach((p) => { p.w = widthAt(p.y); p.band = bandOf(p.x, p.y); });
      s.forEach((p, i) => {
        const m = Math.max(2, Math.round(p.w * .5 / sp)); let tx = 0, ty = 0;
        for (let q = -m; q <= m; q += 1) { const a = s[clampN(i + q, 0, s.length - 1)]; tx += a.tx; ty += a.ty; }
        const l = Math.hypot(tx, ty) || 1; p.sx = tx / l; p.sy = ty / l;
      });
      s.forEach((p) => { p.tx = p.sx; p.ty = p.sy; });
      // a road narrows as it goes over a rise
      s.forEach((p) => {
        let f = 1;
        for (let k = 0; k < rg.length - 1; k += 1) { const dy = (p.y - ryAt(k, p.x)) / (p.w * .5 + 5 * sz); f *= 1 - (r.kind === 'lit' ? .28 : .5) * Math.exp(-dy * dy); }
        p.w0 = p.w; p.fr = f; p.w = Math.max(1, p.w * f);
      });
      const lit = r.kind === 'lit';
      let skipFrom = -1, skipTo = -1, pick = -1;
      if (r.atY) { let best = -1; s.forEach((p, i) => { if (Math.abs(p.y - Y(r.atY)) < 26 * vs && p.fr > best) { best = p.fr; pick = i; } }); }
      if (r.kind === 'bridge') {
        const len = s[pick].w0 * 1.15; skipFrom = pick;
        skipTo = pick; while (skipTo < s.length - 1 && Math.hypot(s[skipTo].x - s[pick].x, s[skipTo].y - s[pick].y) < len) skipTo += 1;
      }
      s.forEach((p, i) => {
        p.skip = p.band < 0 || (i > skipFrom && i < skipTo && skipFrom >= 0);
        if (!lit && !p.skip) for (let k = 0; k < rg.length - 1; k += 1) { const ry = ryAt(k, p.x); if (p.y < ry && p.y > ry - (.6 * sz + p.w * .04)) p.skip = true; }
        if (!p.skip) roadSamples.push(p);
      });
      // cut into runs of one band
      let i = 0;
      while (i < s.length) {
        if (s[i].skip) { i += 1; continue; }
        let j = i; while (j + 1 < s.length && !s[j + 1].skip && s[j + 1].band === s[i].band) j += 1;
        let a0 = i, a1 = j;
        const ext = clampN(Math.round(s[i].w * .45 / sp), 2, 9);
        while (a0 > i - ext && a0 > 0 && !s[a0 - 1].skip) a0 -= 1;
        while (a1 < j + ext && a1 < s.length - 1 && !s[a1 + 1].skip) a1 += 1;
        const run = s.slice(a0, a1 + 1);
        const b = s[i].band;
        if (run.length > 1) {
          const left = run.map((p) => { const v = hv(p); return [p.x + v[0], p.y + v[1]]; }), right = run.map((p) => { const v = hv(p); return [p.x - v[0], p.y - v[1]]; });
          if (lit) {
            // three stepped bands of amber by distance along the road
            let a0 = 0;
            for (let q = 1; q <= run.length; q += 1) {
              const step = (idx) => (run[idx].t < .36 ? 0 : run[idx].t < .68 ? 1 : 2);
              if (q === run.length || step(q) !== step(a0)) {
                const e = Math.min(q, run.length - 1);
                lay[b].lit += fillP(pts(left.slice(a0, e + 1).concat(right.slice(a0, e + 1).reverse()), true), [C.a3, C.a2, C.a1][step(a0)]);
                a0 = q;
              }
            }
            const mid = run.map((p) => [p.x, p.y]);
            lay[b].lit += strokeP(pts(left), C.a1, Math.max(.6, 1.1 * u), 'stroke-opacity=".8"') + strokeP(pts(right), C.a2, Math.max(.6, 1.1 * u), 'stroke-opacity=".7"')
              + strokeP(pts(mid), '#fff', Math.max(.5, .9 * u), `stroke-opacity=".5" stroke-dasharray="${F(7 * sz)} ${F(8 * sz)}"`);
          } else {
            const tone = mix(HILL[b], '#9bb0d4', b > 2 ? .2 : .26);
            lay[b].road += fillP(pts(left.concat(right.slice().reverse()), true), tone);
            const m = run[Math.floor(run.length / 2)], v = hv(m), sd = (v[0] * (sun.x - m.x) + v[1] * (sun.y - m.y)) > 0;
            lay[b].road += strokeP(pts(left), '#fff', Math.max(.5, .9 * u), `stroke-opacity="${sd ? .4 : .14}"`) + strokeP(pts(right), '#fff', Math.max(.5, .9 * u), `stroke-opacity="${sd ? .14 : .4}"`);
            for (const q of [-.36, .36]) lay[b].road += strokeP(pts(run.map((p) => { const v = hv(p); return [p.x + v[0] * q, p.y + v[1] * q]; })), '#05070a', Math.max(.5, .9 * u), 'stroke-opacity=".32"');
          }
          const rr = run.map((p) => p.y);
          if (lit) { litInfo = litInfo || []; litInfo.push({ band: b, y0: Math.min(...rr) - 6, y1: Math.max(...rr) + 6 }); }
        }
        i = j + 1;
      }
      if (!lit && pick >= 0) {
        const p = s[pick], fr = opFrame({ x: p.x, y: p.y, tx: p.tx, w: p.w0 }, (r.k || 1) * (G.k || 1)), b = clampN(p.band, 0, rg.length - 1);
        let inner = '';
        if (r.kind === 'gate') inner = opGate(fr.f, fr.hw);
        else if (r.kind === 'tree') inner = opTree(fr.f, fr.hw);
        else if (r.kind === 'rope') inner = opRope(fr.f, fr.hw);
        else if (r.kind === 'barrier') inner = opBarrier(fr.f, fr.hw);
        else if (r.kind === 'bridge') inner = opBridge({ x: s[skipFrom].x, y: s[skipFrom].y, tx: s[skipFrom].tx, w: s[skipFrom].w0 }, { x: s[skipTo].x, y: s[skipTo].y, tx: s[skipTo].tx, w: s[skipTo].w0 * .8 });
        lay[b].bars.push({ kind: r.kind, svg: `<g class="bar" data-ord="${r.ord}">${inner}</g>` });
      }
      if (lit) litSamples = s;
    });

    // things along the lit road
    const litRoad = litSamples;
    const at = (t) => litRoad[clampN(Math.round(t * (litRoad.length - 1)), 0, litRoad.length - 1)];
    const lampAt = (t, side) => {
      const p = at(t), v = hv(p), q = [p.x + side * v[0] * 1.5, p.y + side * v[1] * 1.5], H = p.w * 1.2 + 6 * sz, k = Math.max(.5, p.w * .02 + .3 * sz);
      const band = clampN(p.band, 0, rg.length - 1);
      lay[band].lit += K.shadow(q[0], q[1], H, -.6, .5, .9, black, .5)
        + strokeP(`M${F(q[0])} ${F(q[1])}V${F(q[1] - H)}`, OPMID, k * 1.1) + strokeP(`M${F(q[0] + k * .5)} ${F(q[1])}V${F(q[1] - H)}`, '#fff', Math.max(.4, k * .3), 'stroke-opacity=".3"')
        + rect(q[0] - k * 3.2, q[1] - H - k * 1.5, k * 6.4, k * 1.5, OPDK)
        + rect(q[0] - k * 3.2, q[1] - H - k * 5.6, k * 6.4, k * 4.1, C.a3) + rect(q[0] - k * 2.2, q[1] - H - k * 4.8, k * 4.4, k * 2.6, C.a2) + rect(q[0] - k * 1.2, q[1] - H - k * 4.1, k * 2.4, k * 1.3, C.a1)
        + strokeP(`M${F(q[0] - k * 3.4)} ${F(q[1] - H - k * 5.8)}H${F(q[0] + k * 3.4)}`, OPDK, k * .7);
      return band;
    };
    lampAt(.46, -1); lampAt(.7, 1);
    {
      const p = at(.2), v = hv(p), q = [p.x + v[0] * 1.5, p.y + v[1] * 1.5], H = Math.max(5, p.w * .36), b = clampN(p.band, 0, rg.length - 1);
      const d = `M${F(q[0] - H * .32)} ${F(q[1])}L${F(q[0] - H * .32)} ${F(q[1] - H * .7)}Q${F(q[0] - H * .32)} ${F(q[1] - H)} ${F(q[0])} ${F(q[1] - H)}Q${F(q[0] + H * .32)} ${F(q[1] - H)} ${F(q[0] + H * .32)} ${F(q[1] - H * .7)}L${F(q[0] + H * .32)} ${F(q[1])}Z`;
      lay[b].lit += K.shadow(q[0], q[1], H, -.6, .5, 1.4, black, .55) + fillP(d, '#1b2432')
        + fillP(`M${F(q[0] + H * .06)} ${F(q[1])}L${F(q[0] + H * .06)} ${F(q[1] - H * .98)}Q${F(q[0] + H * .32)} ${F(q[1] - H)} ${F(q[0] + H * .32)} ${F(q[1] - H * .7)}L${F(q[0] + H * .32)} ${F(q[1])}Z`, C.a2)
        + strokeP(`M${F(q[0] - H * .32)} ${F(q[1] - H * .7)}Q${F(q[0] - H * .32)} ${F(q[1] - H)} ${F(q[0])} ${F(q[1] - H)}`, '#fff', Math.max(.5, H * .05), 'stroke-opacity=".5"');
    }
    {
      const p = at(.9), b = clampN(p.band, 0, rg.length - 1), x = p.x + p.w * 2.4 + 8 * sz, y = p.y + p.w * .5, s2 = Math.max(.45, p.w * .06 + .35 * sz);
      lay[b].lit += fillP(pts([[x - 7 * s2, y], [x - 7 * s2, y - 5 * s2], [x, y - 9 * s2], [x + 7 * s2, y - 5 * s2], [x + 7 * s2, y]], true), OPDK)
        + rect(x - 2.4 * s2, y - 4.6 * s2, 4.8 * s2, 3.4 * s2, C.a1);
    }

    // hills: fills, rim light, warm light near the sun, pines, hairline strata
    const hillSvg = rg.map((p, k) => {
      let s = K.fillRidge(p, h + 2, HILL[k]);
      if (k < rg.length - 1) s += K.fillRidge(p.map(([x, y]) => [x, y + (ryAt(k + 1, x) - ryAt(k, x)) * .5]), h + 2, mix(HILL[k], '#05070a', .3));
      if (k < rg.length - 1) {
        for (let q = 0; q < (wide ? 4 : 3); q += 1) {
          const xa = R() * w * .85, xb = xa + w * (.12 + .2 * R()), o1 = .14 + .22 * R(), o2 = o1 + .16 + .14 * R();
          const top = [], bot = [];
          for (let x = xa; x <= xb; x += rs) { const z = ryAt(k + 1, x) - ryAt(k, x), y0 = ryAt(k, x); top.push([x, y0 + z * o1]); bot.push([x, y0 + z * o2]); }
          if (top.length > 2) s += fillP(pts(top.concat(bot.reverse()), true), mix(HILL[k], '#8aa0c8', .05 + .05 * R())) + strokeP(pts(top), '#fff', Math.max(.5, .8 * u), 'stroke-opacity=".07"');
        }
      }
      if (k > 0 && k < rg.length - 1) s += K.strata(p, [9, 20], u, .06);
      if (k < rg.length - 2) {
        const top = p.map(([x]) => [x, ryAt(k + 1, x) - 20 * vs]), bot = p.map(([x]) => [x, ryAt(k + 1, x) + 2 * vs]);
        s += fillP(pts(top.concat(bot.slice().reverse()), true), '#9fb3d8', 'opacity=".055"');
      }
      if (k < rg.length - 1) s += K.rims(p, sun, u, { reach: sun.r * (2.6 - k * .35) });
      if (k < rg.length - 2) {
        const reach = sun.r * (2.1 - k * .3);
        [[.9, .34], [.46, .22]].forEach(([f, op], q) => {
          const top = p.filter(([x]) => Math.abs(x - sun.x) < reach);
          if (top.length < 2) return;
          const bot = top.map(([x, y]) => [x, y + (10 + q * 12) * f * 2 * vs * (1 - Math.pow((x - sun.x) / reach, 2))]);
          s += fillP(pts(top.concat(bot.slice().reverse()), true), C.a4, `opacity="${op}"`);
        });
      }
      
      if (k < rg.length - 1) {
        let placed = 0;
        for (let q = 0; q < G.trees[k] * 4 && placed < G.trees[k]; q += 1) {
          const x = R() * w, y0 = ryAt(k, x), y1 = ryAt(k + 1, x), z = y1 - y0;
          if (z < 8 * vs || (x < w * .5 && y0 > h * .5 && wide)) continue;
          const yb = y0 + z * (.2 + .65 * R()), H = G.tree * sz * Math.max(.1, (yb - yh) / (jy - yh)) * (.75 + .5 * R());
          let clear = true;
          for (let m = 0; m < roadSamples.length; m += 2) { const rp = roadSamples[m]; if (Math.abs(rp.y - yb) < rp.w * .5 + H * .1 && Math.abs(rp.x - x) < rp.w * .5 + H * .35 + 3) { clear = false; break; } }
          if (!clear) continue;
          const near = Math.hypot(x - sun.x, yb - sun.y) < sun.r * 3.2;
          s += opPine(x, yb, H, mix(HILL[k], '#05070a', .5), near ? '#4a331a' : '#5a6e92', near ? .6 : .3, x < sun.x ? 1 : -1);
          placed += 1;
        }
      }
      return s;
    });

    const layers = [];
    const hyF = Y(G.bases[0]);
    let cloud = '';
    for (let q = 0; q < (wide ? 6 : 3); q += 1) {
      const len = (wide ? 140 + 160 * R() : 50 + 70 * R()) * sz, yy = hyF * (.3 + .55 * R()), xx = (wide ? w * .02 + R() * w * .42 : R() * w * .5);
      cloud += rect(xx, yy, len, (2 + 2 * R()) * sz, '#8aa0c8', `rx="${F(2 * sz)}" opacity="${F(.05 + .05 * R())}"`);
    }
    layers.push(layer('sky', sky(w, hyF) + cloud + K.stars(R, w, hyF, wide ? 34 : 14, { x: sun.x, y: sun.y, r: sun.r * 1.7 }, u)));
    layers.push(layer('sun', K.glow(sun.x, sun.y, sun.r, .93, 4) + K.streaks(R, w, hyF, sun.x, sun.r, u, wide ? 5 : 3, w * .5)
      + `<g class="path-sun">${K.sunDiscs(sun.x, sun.y, sun.r, u, false)}</g>`
      + K.birds(G.birds.map(([x, y, k]) => [X(x), Y(y), k]), u * (wide ? 1.4 : 1), 'rgba(12,8,4,.85)')));
    const names = ['lita', 'litb', 'litc', 'litd', 'lite'];
    rg.forEach((p, k) => {
      let inner = hillSvg[k];
      if (k === rg.length - 1) {
        const pl = G.plaza;
        inner += ell(X(pl.x), jy, pl.rx * w / G.vw, pl.ry * vs, '#161d29');
      }
      if (k === rg.length - 1) {
        let tuft = '', stones = '';
        const n = wide ? 70 : 26;
        for (let q = 0; q < n; q += 1) {
          const x = R() * w, y = jy - 6 * vs + R() * (h - jy + 6 * vs) * .5, sc2 = (2.5 + 5 * R()) * sz;
          if (wide && x < w * .44) continue;
          if (R() < .62) tuft += `M${F(x)} ${F(y)}l${F(-sc2 * .5)} ${F(-sc2 * 1.6)}M${F(x)} ${F(y)}l${F(sc2 * .1)} ${F(-sc2 * 2)}M${F(x)} ${F(y)}l${F(sc2 * .6)} ${F(-sc2 * 1.5)}`;
          else stones += fillP(pts([[x - sc2 * 1.3, y], [x - sc2 * .7, y - sc2 * .8], [x + sc2 * .6, y - sc2 * .9], [x + sc2 * 1.4, y]], true), '#1a2230') + strokeP(pts([[x - sc2 * .7, y - sc2 * .8], [x + sc2 * .6, y - sc2 * .9]]), '#fff', Math.max(.5, .6 * sz), 'stroke-opacity=".3"');
        }
        inner += strokeP(tuft, '#7f93b6', Math.max(.6, .9 * sz), 'stroke-opacity=".34" stroke-linecap="round"') + stones;
      }
      inner += lay[k].road;
      if (k === rg.length - 1 && wide) {
        for (const [fx, fy, fh] of [[500, 700, 330], [418, 724, 250], [1436, 690, 250]]) inner += opPine(X(fx), Y(fy), fh * vs, '#06080c', '#6a80a6', .16, fx < 900 ? 1 : -1) + K.shadow(X(fx), Y(fy), fh * vs * .5, -.5, 1, .8, black, .5);
      }
      layers.push(layer('hill' + names[k].slice(3), inner));
      // each barrier is its own layer, so settling it moves a picture and repaints nothing else
      lay[k].bars.forEach((b) => layers.push(layer('bar' + b.kind, b.svg)));
      if (lay[k].lit) {
        const info = (litInfo || []).filter((q) => q.band === k);
        let mark = '';
        if (info.length) {
          const run = { cls: names[k], y0: Math.max(0, Math.min(...info.map((q) => q.y0))), y1: Math.min(h, Math.max(...info.map((q) => q.y1))) };
          mark = `<g class="litmark" data-y0="${F(run.y0 / h * 100)}" data-y1="${F(run.y1 / h * 100)}" data-ms="${Math.round(100 + (run.y1 - run.y0) / h * 1300)}"/>`;
        }
        layers.push(layer(names[k], mark + lay[k].lit));
      }
    });
    // foreground: the sign, the stack at its foot, the traveller and their long shadows
    const wk = G.walker, sg = G.sign, wH = wk.h * (wide ? w / G.vw : sz), sH = sg.h * (wide ? w / G.vw : sz);
    const wx = X(wk.x), wy = Y(wk.y), sx2 = X(sg.x), sy2 = Y(sg.y);
    const sdx = (px) => (px - sun.x) * .5;
    layers.push(layer('walker', K.shadow(sx2, sy2, sH * .5, sdx(sx2), 120, 1.15, black, .7) + ell(wx + 18 * sz, wy + 4 * sz, 62 * sz, 10 * sz * (wide ? 1 : .8), C.a5, 'opacity=".5"') + ell(wx + 18 * sz, wy + 4 * sz, 34 * sz, 6 * sz * (wide ? 1 : .8), C.a4, 'opacity=".34"') + K.shadow(wx, wy, wH, sdx(wx), 120, 2, black, .8)
      + opSign(sx2, sy2, sH) + opTraveller(wx, wy, wH)));
    return { layers };
  }

  function stack(x, y, width) {
    const q = width / 100;
    let timber = P([[1, 7], [63, 17], [108, -3], [80, 27], [23, 20]], black, 'opacity=".7"');
    for (let i = 0; i < 5; i += 1) {
      const yy = -i * 3.3, dx = i % 2 * 2;
      const a = [4 + dx, yy], b = [58 + dx, yy + 8], c = [97 + dx, yy - 11], d = [44 + dx, yy - 18];
      timber += P([b, c, [c[0], c[1] + 3], [b[0], b[1] + 3]], C.n2) + P([a, b, [b[0], b[1] + 3], [a[0], a[1] + 3]], C.n1)
        + P([a, b, c, d], '#303842') + edge([a, b, c], .54, .51);
      for (const t of [.16, .38, .62, .82]) {
        const [gx, gy] = at(a, b, t);
        timber += ink(`M${F(gx - 3)} ${F(gy + 1.3)}q2 -1.3 5 .6`, .32, .48);
      }
      if (i === 4) {
        for (const t of [.19, .42, .65, .8]) {
          const p = at(a, b, t), end = at(d, c, t);
          timber += edge([p, end], .54, .72, C.n1) + edge([at(p, end, .17), at(p, end, .85)], .26, .35);
        }
      }
    }
    const saw = fillP('M40 -12L72 -27L75 -22L70 -18L69 -19L67 -17L66 -18L64 -16L63 -17L61 -15L60 -16L58 -14L57 -15L55 -13L54 -14L52 -12L51 -13L49 -11L48 -12L43 -9Z', '#b6b1a7')
      + fillP('M32 -12L39 -14L45 -10L41 -7L35 -6L29 -10ZM34 -11L34 -9L38 -8L41 -10L39 -12Z', C.a4, 'fill-rule="evenodd" stroke="#fff" stroke-opacity=".64" stroke-width=".52"')
      + ink('M42 -12L72 -26', .56, .8);
    const mallet = ink('M52 -21L43 -30', 2.2, 1, '#a99579')
      + P([[39, -31], [48, -35], [51, -32], [42, -28]], '#8c8170')
      + P([[39, -31], [42, -28], [42, -26], [39, -29]], C.a4)
      + edge([[39, -31], [48, -35], [51, -32]], .5, .75);
    return move(x, y, q, q, timber + saw + mallet);
  }

  function peg(p, size, banner) {
    const [x, y] = p, cap = y - size;
    const post = rect(x - size * .105, cap, size * .21, size, '#d1cbc0', 'class="peg"')
      + rect(x, cap + size * .12, size * .108, size * .88, '#7b7166');
    return post + (banner ? P([[x, cap], [x + size * 1.38, cap + size * .31], [x, cap + size * .67]], C.a1,
      `class="pennant" data-arrive="${banner}" data-css="transform-origin:${F(x)}px ${F(cap)}px"`) : '');
  }

  function groundskeeper(x, y, H, crouch) {
    const figure = crouch
      ? ink('M-7 -20L-12 -10L-4 -10L-8 0M-3 -18L3 -9L12 -8L13 -2', 4, .94, C.a3)
        + fillP('M-11 -20Q-8 -30 -2 -29Q3 -29 8 -23L3 -17Q-3 -14 -11 -20Z', C.a2)
        + ink('M-10 -21Q-8 -28 -3 -28M4 -26L11 -19L17 -20M5 -23L10 -17L15 -16', 2, .95, C.a1)
        + circ(8, -29, 3.75, C.a1) + ink('M-13 0h5M10 -1h5', 1.9, .81, C.a2)
      : K.figLit(0, 0, 40, -1) + ink('M2 -29L9 -27L16 -29M3 -22L11 -23L15 -28', 2.3, .97, C.a1)
        + ell(17, -29, 4.1, 3.4, C.a3, 'stroke="#fff" stroke-opacity=".6" stroke-width=".6"')
        + circ(17, -29, 1.25, C.a1) + ink('M17 -25q2 7 5 13', .65, .71, C.a2);
    return move(x, y, H / 40, H / 40, figure);
  }

  function stakesScene(w, h) {
    const wide = w >= 760, u = K.unit(w, h), R = K.rnd(83);
    const xy = (x, y) => [x * w, y * h];
    // A broad cut of earth and a foreshortened floor plan, not a horizon with a motif set on it.
    const corners = wide ? [[.641, .293], [.911, .481], [.777, .754], [.524, .526]]
      : [[.375, .222], [.902, .42], [.657, .745], [.084, .478]];
    const [A, B, D, E] = corners.map(([x, y]) => xy(x, y));
    const plan = (x, y) => at(at(A, B, x), at(E, D, x), y);
    const earth = (t) => [[0, t], [.21, t + .031], [.44, t - .014], [.72, t + .063], [1, t + .23]].map(([x, y]) => xy(x, y));
    let ground = rect(0, 0, w, h, '#222731');
    [[.81, '#282d36'], [.65, '#30323a'], [.49, '#37363a'], [.31, '#403b3b'], [.14, '#48403a'], [-.05, '#373236']].forEach(([t, c]) => {
      const edgePts = earth(t);
      ground += P([[0, 0], [w, 0], ...edgePts.slice().reverse()], c) + edge(edgePts, .8 * u, .17, '#e0cdaf');
    });
    const bed = [[-.086, -.07], [1.066, -.082], [1.08, 1.095], [.64, 1.127], [-.09, 1.095]].map(([x, y]) => plan(x, y));
    ground += P(bed, '#746049') + P([A, B, D, E], '#55493c') + edge(bed, 1.1 * u, .55, '#bfaa86');
    for (let i = 1; i < 26; i += 1) {
      const t = i / 26;
      ground += edge([plan(-.064, t), plan(.48, t + .023), plan(1.055, t + .038)], .57 * u, .15 + (i % 3) * .09, i % 2 ? '#d2bb98' : '#24242c');
    }
    let grit = '';
    for (let i = 0; i < (wide ? 142 : 88); i += 1) {
      const x = (wide ? lerp(.34, 1, R()) : R()) * w, y = R() * h, s = (1 + R() * 3) * u;
      grit += `M${F(x)} ${F(y)}l${F(s)} ${F(-s * .44)}l${F(s * .6)} ${F(s * .26)}`;
    }
    ground += ink(grit, .7 * u, .34, '#b6a89a');
    const points = [[0, 0], [.735, 0], [1, 0], [1, .49], [1, 1], [.68, 1], [.48, 1], [.32, 1], [0, 1], [0, .49], [.46, .49], [1, .76], [.46, 0], [.72, .49]];
    const onGround = points.map(([x, y]) => plan(x, y));
    const size = (i) => (wide ? h * .033 : h * .043) * (.77 + .35 * points[i][1]);
    const heads = onGround.map(([x, y], i) => [x, y - size(i) * .56]);
    const sequence = [[0, 12], [12, 1], [1, 2], [2, 3], [3, 11], [11, 4], [4, 5], [5, 6], [7, 8], [8, 9], [9, 0], [9, 10], [10, 13], [13, 3], [10, 12]];
    const flags = { 2: 2, 4: 5, 8: 8 };
    let pegs = '', shadows = '', strings = '';
    onGround.forEach(([x, y], i) => {
      const s = size(i);
      shadows += P([[x - s * .1, y], [x + s * 2.05, y + s * 1.61], [x + s * .1, y]], black, 'opacity=".83"');
      pegs += peg([x, y], s, flags[i]);
    });
    sequence.forEach(([a, b]) => {
      shadows += edge([onGround[a].map((v, j) => v + size(a) * (j ? .8 : 1.05)), onGround[b].map((v, j) => v + size(b) * (j ? .8 : 1.05))], 1.2 * u, .52, black);
      strings += dash(heads[a], heads[b], 'string', wide ? 3.5 : 2.15, C.a1, 1);
    });
    const [lx, ly] = xy(wide ? .772 : .626, wide ? .299 : .253);
    const [ax, ay] = plan(-.064, .15), [bx, by] = plan(.58, 1.064), H = h * (wide ? .075 : .106);
    const pair = K.shadow(ax, ay, H, 2, 1.55, 2.15, black, .88) + K.shadow(bx, by, H * .74, 2, 1.55, 2.15, black, .9)
      + groundskeeper(ax, ay, H, false) + groundskeeper(bx, by, H * 1.16, true);
    return { layers: [
      layer('ground', ground), layer('shadows', shadows),
      layer('lumber', stack(lx, ly, w * (wide ? .176 : .314))), layer('pegs', pegs),
      layer('strings', strings), layer('workers', pair),
    ] };
  }

  S.register('raft', {
    build: raftScene,
    enter(plate, d, ctx) {
      const { x, y, width, slip } = harbour(ctx.w, ctx.h);
      ctx.anim(ctx.lay('raft'), [{ transform: `translate(${F(slip[0] - x + width * .43)}px, ${F(slip[1] - y)}px)` }, { transform: 'none' }], { delay: d + 180, duration: 900 });
      plate.querySelectorAll('.wake-line').forEach((node, i) => ctx.anim(node, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: d + 198 + i * 29, duration: 900 }));
      plate.querySelectorAll('.reflect').forEach((node, i) => ctx.anim(node, [{ opacity: 0 }, { opacity: .83 }], { delay: d + 1110 + i * 104, duration: 170 }));
      return d + 1800;
    },
  });

  S.register('onepath', {
    build: onepathScene,
    enter(plate, d, ctx) {
      const t0 = d + 140;
      const bars = Array.from(plate.querySelectorAll('.bar')).sort((a, b) => a.dataset.ord - b.dataset.ord);
      bars.forEach((node, i) => ctx.anim(node.closest('.pl'), [{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], { delay: t0 + i * 105, duration: 240 }));
      let t = t0 + bars.length * 105 + 160;
      Array.from(plate.querySelectorAll('.litmark')).sort((a, b) => b.dataset.y1 - a.dataset.y1).forEach((mark) => {
        const ms = Number(mark.dataset.ms);
        const top = (share) => (plate.__at || ((p) => p))([0, share / 100 * ctx.h])[1];
        ctx.anim(mark.closest('.pl'), [{ clipPath: `inset(${top(mark.dataset.y1)}px 0 0 0)` }, { clipPath: `inset(${top(mark.dataset.y0)}px 0 0 0)` }], { delay: t, duration: ms, easing: 'linear' });
        t += ms;
      });
      plate.querySelectorAll('.path-sun circle').forEach((node, i) => ctx.anim(node,
        [{ transform: 'translateY(8px)', opacity: i === 0 ? .72 : 0 }, { transform: 'none', opacity: 1 }],
        { delay: t - 120 + i * 70, duration: 240 }));
      return t + 260;
    },
  });

  S.register('stakes', {
    build: stakesScene,
    enter(plate, d, ctx) {
      const start = d + 170, step = 79;
      plate.querySelectorAll('.string').forEach((node, i) => ctx.anim(node, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: start + i * step, duration: 100, easing: 'linear' }));
      plate.querySelectorAll('.pennant').forEach((node) => ctx.anim(node, [{ transform: 'rotate(67deg)', opacity: 0 }, { transform: 'rotate(-7deg)', opacity: 1, offset: .76 }, { transform: 'none', opacity: 1 }], { delay: start + Number(node.dataset.arrive) * step + 94, duration: 220 }));
      return start + 1270;
    },
  });
})(window.Scenes);
