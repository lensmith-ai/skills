/* Team stage: three plates (crew, threecamps, firstup). Hard edges, stepped light, one amber hue on a night ground. */
(function (S) {
 'use strict';
 const K = S.kit, C = K.C, F = K.F;
 const { rect, circ, ell, fillP, strokeP, pts, lerp } = K;
 const INK = '#05070a';
 const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
 const hair = (d, op, sw) => strokeP(d, '#fff', sw || .8, `stroke-opacity="${op}"`);
 const dash = (d, op, sw, a, b) => strokeP(d, '#fff', sw, `stroke-opacity="${op}" stroke-dasharray="${F(a)} ${F(b)}"`);
 const line = (x1, y1, x2, y2) => `M${F(x1)} ${F(y1)}L${F(x2)} ${F(y2)}`;
 const grp = (cls, inner, css) => `<g class="${cls}"${css ? ` data-css="${css}"` : ''}>${inner}</g>`;
 const org = (x, y) => `transform-origin:${F(x)}px ${F(y)}px`;
 /* polygon from a list, drawn with a pale rim on the edges that face a light direction (lx, ly = unit vector toward the light) */
 function litEdges(p, lx, ly, op, sw, col) {
  let a = 0;
  for (let i = 0; i < p.length; i += 1) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; }
  const sgn = a > 0 ? 1 : -1;
  let d = '', run = [];
  const flush = () => { if (run.length > 1) d += pts(run); run = []; };
  for (let i = 0; i < p.length; i += 1) {
   const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length];
   const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
   const nx = sgn * dy / l, ny = -sgn * dx / l;
   if (nx * lx + ny * ly > .25) { if (!run.length) run.push([x0, y0]); run.push([x1, y1]); } else flush();
  }
  flush();
  return d ? strokeP(d, col || '#fff', sw || .8, `stroke-opacity="${op || .3}"`) : '';
 }
 /* a closed blob from seeded radii */
 function blob(R, cx, cy, rx, ry, n, jit, rot) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
   const a = (i / n) * 6.2832 + (rot || 0), k = 1 + (R() - .5) * 2 * jit;
   out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return out;
 }
 /* CREW */
 const SPACING = .095, A0 = .15;
 function crewGeo(w, h) {
  const wide = w >= 760;
  const hy = h * (wide ? .383 : .42);
  const below = h - hy;
  const g = { wide, hy };
  if (wide) {
   g.bow = [w * .554, hy + below * .175]; g.stern = [w * .928, hy + below * .03];
  } else {
   g.bow = [w * .075, hy + below * (h < 400 ? .3 : .29)]; g.stern = [w * .79, hy + below * (h < 400 ? .13 : .085)];
  }
  g.len = Math.hypot(g.stern[0] - g.bow[0], g.stern[1] - g.bow[1]);
  g.bs = g.len / (g.wide ? 250 : 262);
  g.kb = 1.12; g.ks = .84;
  return g;
 }
 /* station origin on the axis at the waterline and the local scale */
 function crewAt(g, a) {
  return { x: lerp(g.bow[0], g.stern[0], a), y: lerp(g.bow[1], g.stern[1], a), k: g.bs * lerp(g.kb, g.ks, a) };
 }
 const OAR_NEAR = 64 * Math.PI / 180, OAR_FAR = -36 * Math.PI / 180;
 function rowerMark(k, lean) {
  /* one rower seen from the near side, facing the stern (right), hip at the origin, torso leaning back at the finish */
  const s = k * 27;
  const T = (x) => F(x * s);
  let legs = strokeP(`M${T(-.02)} ${T(-.06)}L${T(.58)} ${T(-.1)}L${T(.96)} ${T(.12)}`, C.a4, F(.2 * s), 'stroke-linecap="round" stroke-linejoin="round"')
   + strokeP(`M${T(-.02)} ${T(-.12)}L${T(.58)} ${T(-.16)}L${T(.94)} ${T(.04)}`, C.a2, F(.075 * s), 'stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".9"');
  legs += rect(.82 * s, -.02 * s, .26 * s, .13 * s, C.a2, `rx="${F(.05 * s)}"`);
  const body = rect(-.17 * s, -.78 * s, .34 * s, .78 * s, C.a4, `rx="${F(.17 * s)}" stroke="#2a1c0c" stroke-width="${F(.05 * s)}"`)
   + rect(-.17 * s, -.78 * s, .24 * s, .78 * s, C.a3, `rx="${F(.12 * s)}"`)
   + rect(.01 * s, -.76 * s, .16 * s, .64 * s, C.a1, `rx="${F(.08 * s)}"`)
   + circ(.015 * s, -.96 * s, .13 * s, C.a2, `stroke="#2a1c0c" stroke-width="${F(.04 * s)}"`) + circ(.045 * s, -.97 * s, .098 * s, C.a1)
   + strokeP(`M${T(.03)} ${T(-.62)}L${T(-.03)} ${T(-.38)}L${T(.34)} ${T(-.42)}`, C.a3, F(.105 * s), 'stroke-linecap="round" stroke-linejoin="round"')
   + strokeP(`M${T(.03)} ${T(-.64)}L${T(-.03)} ${T(-.4)}L${T(.34)} ${T(-.44)}`, C.a1, F(.04 * s), 'stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".9"');
  return { legs, body: `<g transform="rotate(${lean})">${body}</g>` };
 }
 function hullPath(g) {
  /* top and bottom of the slim shell in side view, from bow (a 0) to stern (a 1) */
  const top = [], bot = [];
  for (let i = 0; i <= 32; i += 1) {
   const a = i / 32, o = crewAt(g, a);
   const bulge = Math.pow(Math.sin(Math.PI * clamp(a, 0, 1)), .5);
   const zt = 2.8 + 3.8 * bulge + (a < .05 ? (.05 - a) * 36 : 0) + (a > .96 ? (a - .96) * 50 : 0), zb = -2.6 - 3.2 * bulge;
   top.push([o.x, o.y - zt * o.k]);
   bot.push([o.x, o.y - zb * o.k]);
  }
  return { top, bot };
 }
 function crewBoat(g, u) {
  const rowers = [];
  for (let i = 0; i < 8; i += 1) rowers.push(A0 + i * SPACING);
  const hull = hullPath(g);
  let far = '', rowerG = '', riggers = '', near = '', cox = '';
  const lean = -17;
  const quad = (p, d, n, k, l0, l1, wA, wB) => pts([[p[0] - l0 * k * d[0] + n[0] * wA * k, p[1] - l0 * k * d[1] + n[1] * wA * k], [p[0] - l1 * k * d[0] + n[0] * wB * k, p[1] - l1 * k * d[1] + n[1] * wB * k], [p[0] - l1 * k * d[0] - n[0] * wB * k, p[1] - l1 * k * d[1] - n[1] * wB * k], [p[0] - l0 * k * d[0] - n[0] * wA * k, p[1] - l0 * k * d[1] - n[1] * wA * k]], true);
  rowers.forEach((a) => {
   const o = crewAt(g, a), k = o.k;
   const hip = [o.x, o.y - 8.6 * k];
   /* far oar: dim, blade up and to the stern */
   const Lf = [o.x - 1 * k, o.y - 13 * k], df = [Math.cos(OAR_FAR), Math.sin(OAR_FAR)], nf = [-df[1], df[0]];
   const Hf = [Lf[0] - 10 * k * df[0], Lf[1] - 10 * k * df[1]], Bf = [Lf[0] + 24 * k * df[0], Lf[1] + 24 * k * df[1]];
   far += grp('oar oarf', strokeP(line(Hf[0], Hf[1], Bf[0], Bf[1]), '#aab4c3', F(1.2 * k), 'stroke-opacity=".5" stroke-linecap="round"') + fillP(quad(Bf, df, nf, k, 11, -1, 1.6, 3), C.a3, 'opacity=".9"'), org(Lf[0], Lf[1]));
   /* rower */
   const rm = rowerMark(k, lean);
   rowerG += `<g transform="translate(${F(hip[0])} ${F(hip[1])})">${rm.legs}${grp('rower', rm.body, org(0, 0))}</g>`;
   /* rigger and near oar */
   const Ln = [o.x + 3 * k, o.y + 3 * k], dn = [Math.cos(OAR_NEAR), Math.sin(OAR_NEAR)], nn = [-dn[1], dn[0]];
   const Hn = [Ln[0] - 15 * k * dn[0], Ln[1] - 15 * k * dn[1]], Bn = [Ln[0] + 44 * k * dn[0], Ln[1] + 44 * k * dn[1]];
   riggers += strokeP(`M${F(o.x - 1 * k)} ${F(o.y - 4.5 * k)}L${F(Ln[0])} ${F(Ln[1])}`, '#fff', F(1 * k), 'stroke-opacity=".55"') + circ(Ln[0], Ln[1], 1.5 * k, '#fff', 'opacity=".75"');
   near += grp('oar oarn', strokeP(line(Hn[0], Hn[1], Bn[0], Bn[1]), '#e6ebf2', F(1.5 * k), 'stroke-opacity=".92" stroke-linecap="round"')
    + fillP(quad(Bn, dn, nn, k, 13, -1, 1.8, 4.2), C.a1) + fillP(quad(Bn, dn, nn, k, 13, 3, 0, 4), '#ffd27a', 'opacity=".85"')
    + circ(Hn[0], Hn[1], 1.7 * k, C.a2), org(Ln[0], Ln[1]));
  });
  /* the small figure at the stern, facing the rowers, dark against the sun with an amber rim */
  {
   const o = crewAt(g, .94), k = o.k, hip = [o.x, o.y - 8 * k], s = k * 26;
   const body = rect(-.23 * s, -.78 * s, .46 * s, .78 * s, '#0b0e13', `rx="${F(.2 * s)}"`) + circ(.0, -.97 * s, .17 * s, '#0b0e13') + rect(-.2 * s, -.12 * s, .8 * s, .14 * s, '#0b0e13', `rx="${F(.05 * s)}"`);
   cox = `<g transform="translate(${F(hip[0])} ${F(hip[1])})">${body}`
    + strokeP(`M${F(.2 * s)} ${F(-.7 * s)}Q${F(.26 * s)} ${F(-.3 * s)} ${F(.2 * s)} ${F(-.05 * s)}`, C.a1, F(.07 * s), 'stroke-linecap="round"')
    + strokeP(`M${F(-.02 * s)} ${F(-1.14 * s)}A${F(.17 * s)} ${F(.17 * s)} 0 0 1 ${F(.17 * s)} ${F(-.97 * s)}`, C.a1, F(.06 * s), 'stroke-linecap="round"')
    + strokeP(`M${F(-.21 * s)} ${F(-.78 * s)}A${F(.2 * s)} ${F(.2 * s)} 0 0 1 ${F(.0)} ${F(-.8 * s)}`, C.a2, F(.05 * s), 'stroke-linecap="round" stroke-opacity=".8"')
    + `</g>`;
  }
  /* the shell itself */
  const hp = pts(hull.top) + pts(hull.bot.slice().reverse()).replace('M', 'L') + 'Z';
  let hullS = fillP(hp, '#111822');
  const strake = hull.top.map((p, i) => [p[0], p[1] + (hull.bot[i][1] - p[1]) * .36]);
  hullS += fillP(pts(hull.top) + pts(strake.slice().reverse()).replace('M', 'L') + 'Z', '#27344a');
  hullS += strokeP(pts(strake), C.a3, F(.9 * u), 'stroke-opacity=".85"');
  hullS += strokeP(pts(hull.top), '#fff', F(1.1 * Math.max(.8, u)), 'stroke-opacity=".8"');
  hullS += strokeP(pts(hull.bot), '#fff', .7, 'stroke-opacity=".16"');
  const bowo = crewAt(g, 0);
  hullS += circ(bowo.x - .4 * bowo.k, bowo.y - 5 * bowo.k, 1.8 * bowo.k, '#fff', 'opacity=".85"');
  /* the dark smear of its reflection and thin amber slices under it */
  let refl = '';
  const rf = hull.bot.map((p) => [p[0], p[1] + 1.5 * g.bs]);
  refl += fillP(pts(rf) + pts(rf.map(([x, y]) => [x - 3 * g.bs, y + 7 * g.bs]).reverse()).replace('M', 'L') + 'Z', '#07090d', 'opacity=".72"');
  rowers.forEach((a) => {
   const o = crewAt(g, a), k = o.k;
   refl += rect(o.x - 7 * k, o.y + 8 * k, 15 * k, 1.6 * k, C.a4, 'opacity=".85"') + rect(o.x - 4 * k, o.y + 11.5 * k, 9 * k, 1.3 * k, C.a4, 'opacity=".6"');
  });
  return { refl, far, rowers: rowerG, cox, hull: hullS, riggers, near };
 }
 function crewWake(g, u) {
  const st = crewAt(g, 1), k = st.k, hy = g.hy;
  const ax = (g.stern[1] - g.bow[1]) / (g.stern[0] - g.bow[0]);
  const x2 = g.W + 30;
  const ys = (slope) => st.y + (x2 - st.x) * slope;
  const apex = [st.x + 2 * k, st.y + 1.5 * k];
  const up = [x2, Math.max(hy + 5 * u, ys(ax - .04))], lo = [x2, ys(ax + .13)];
  const wake = strokeP(line(apex[0], apex[1], up[0], up[1]), '#fff', F(1 * Math.max(.8, u)), 'stroke-opacity=".6" pathLength="1" class="wk"')
   + strokeP(line(apex[0], apex[1], lo[0], lo[1]), '#fff', F(1 * Math.max(.8, u)), 'stroke-opacity=".6" pathLength="1" class="wk"');
  /* eight pairs of round puddles, evenly spaced, left behind each blade by the last stroke */
  let pud = '';
  for (let i = 0; i < 8; i += 1) {
   const o = crewAt(g, A0 + (i + .5) * SPACING), kk = o.k;
   [[0, 43, 1], [4.5, 51, .8]].forEach(([dx, dy, sc]) => {
    const px = o.x + (22 + dx) * kk, py = o.y + dy * kk, rx = 8.5 * kk * sc, ry = 2.7 * kk * sc;
    pud += `<g class="pud">${ell(px + 1.3 * kk, py + .9 * kk, rx, ry, '#07090d', 'opacity=".5"')}${ell(px, py, rx, ry, '#27344a')}${ell(px, py + .2 * kk, rx * .64, ry * .62, '#131a25')}`
     + strokeP(`M${F(px - rx)} ${F(py)}A${F(rx)} ${F(ry)} 0 0 1 ${F(px + rx)} ${F(py)}`, '#fff', .8, 'stroke-opacity=".55"')
     + strokeP(`M${F(px - rx * 1.45)} ${F(py + ry * .3)}A${F(rx * 1.45)} ${F(ry * 1.45)} 0 0 1 ${F(px + rx * 1.45)} ${F(py + ry * .3)}`, '#fff', .7, 'stroke-opacity=".18"')
     + fillP(`M${F(px + rx * .25)} ${F(py - ry * .8)}A${F(rx * .9)} ${F(ry * .9)} 0 0 1 ${F(px + rx * .9)} ${F(py)}A${F(rx * .5)} ${F(ry * .5)} 0 0 0 ${F(px + rx * .25)} ${F(py - ry * .8)}Z`, C.a2, 'opacity=".9"') + `</g>`;
   });
  }
  return { wake, pud };
 }
 function crewBank(w, h, u, wide) {
  /* near bank in the foreground, dark, with a rack, an empty shell and a few oars leaning on a post */
  const U = wide ? u * 1.2 : u * 1.15;
  const edge = wide
   ? [[-4, h * .9], [w * .15, h * .87], [w * .33, h * .85], [w * .46, h * .84], [w * .62, h * .84], [w * .7, h * .87], [w * .75, h * .94], [w * .78, h + 4]]
   : [[-4, h * .8 - 8 * U], [w * .09, h * .8 - 4 * U], [w * .21, h * .8 + 3 * U], [w * .33, h * .8 + 22 * U], [w * .42, h * .8 + 54 * U], [w * .46, h + 4]];
  const ex = edge[edge.length - 1][0];
  const edgeY = (x) => { for (let i = 0; i < edge.length - 1; i += 1) if (x <= edge[i + 1][0]) { const t = (x - edge[i][0]) / (edge[i + 1][0] - edge[i][0]); return lerp(edge[i][1], edge[i + 1][1], clamp(t, 0, 1)); } return edge[edge.length - 1][1]; };
  let s = fillP(pts(edge) + `L${F(ex)} ${F(h + 6)}L-4 ${F(h + 6)}Z`, '#090c11');
  s += hair(pts(edge), .3, 1);
  let gr = '';
  for (let i = 0; i < (wide ? 70 : 30); i += 1) { const x = (i + .5) / (wide ? 70 : 30) * ex * .94, y = edgeY(x); gr += `M${F(x)} ${F(y)}l${F((i % 3 - 1) * 1.6 * U)} ${F(-(4 + (i % 4) * 1.7) * U)}`; }
  s += hair(gr, .3, .8);
  /* the rack: two posts, a rail */
  const rx0 = wide ? w * .25 : w * .03, rw = wide ? w * .138 : w * .24, yt = edgeY(rx0 + rw * .5), ry = yt - 11 * U;
  const post = (x) => rect(x - 2 * U, ry - 18 * U, 4 * U, 32 * U, '#151d2a') + strokeP(line(x - 2 * U, ry - 18 * U, x - 2 * U, ry + 14 * U), '#fff', .8, 'stroke-opacity=".45"');
  s += post(rx0 + rw * .16) + post(rx0 + rw * .8);
  s += rect(rx0 + rw * .1, ry - 18 * U, rw * .78, 2.6 * U, '#202b3d') + hair(line(rx0 + rw * .1, ry - 18 * U, rx0 + rw * .88, ry - 18 * U), .5, .8);
  /* the empty shell on the rack: a long slim hull with an open top and bare benches */
  const sx0 = rx0 - 4 * U, sx1 = rx0 + rw + 6 * U, sy = ry - 25 * U, sl = sx1 - sx0;
  const top = [], bot = [];
  for (let i = 0; i <= 24; i += 1) { const t = i / 24, bl = Math.pow(Math.sin(Math.PI * t), .5); top.push([sx0 + sl * t, sy - (2.4 + 4 * bl) * U - t * 6 * U]); bot.push([sx0 + sl * t, sy + (2.4 + 3 * bl) * U - t * 6 * U]); }
  s += fillP(pts(top) + pts(bot.slice().reverse()).replace('M', 'L') + 'Z', '#1b2433') + hair(pts(top), .75, 1.2 * Math.max(.8, u)) + strokeP(pts(bot), C.a3, .8, 'stroke-opacity=".55"');
  const strk = top.map((p, i) => [p[0], p[1] + (bot[i][1] - p[1]) * .38]);
  s += strokeP(pts(strk), C.a3, .8, 'stroke-opacity=".7"');
  let rungs = '';
  for (let i = 0; i < 8; i += 1) { const t = .12 + i * .1, p = top[Math.round(t * 24)]; rungs += line(p[0], p[1] - 1.4 * U, p[0], p[1] + 2.2 * U) + line(p[0] - 2.6 * U, p[1] + 2.2 * U, p[0] + 2.6 * U, p[1] + 2.2 * U); }
  s += hair(rungs, .55, 1);
  /* oars leaning on the left post */
  for (let i = 0; i < 3; i += 1) {
   const bx = rx0 + rw * .02 + i * 5 * U, by = yt + 13 * U + i * 1.5 * U, tx = bx + 6 * U - i * 2 * U, ty = by - (66 - i * 4) * U;
   s += strokeP(line(bx, by, tx, ty), '#c8d0db', 1.6 * U, `stroke-opacity="${wide ? .28 : .75}" stroke-linecap="round"`);
   s += fillP(pts([[tx - 2.6 * U, ty + 1 * U], [tx + 2.6 * U, ty + 1 * U], [tx + 3.2 * U, ty - 14 * U], [tx, ty - 19 * U], [tx - 3.2 * U, ty - 14 * U]], true), wide ? '#48515a' : i === 1 ? C.a2 : C.a3, 'opacity=".95"');
  }
  return s;
 }
 function crewWater(w, h, hy, sx, sr, u, R) {
  const cool = w >= 760 ? ['#2d3b50', '#273446', '#222d3c', '#1d2734', '#17212b', '#111822'] : ['#1b2536', '#161e2c', '#121923', '#0f141c', '#0d1118', '#0b0e13'];
  const fr = [0, .06, .15, .3, .5, .72];
  let s = '';
  cool.forEach((c, i) => { const y0 = hy + (h - hy) * fr[i], y1 = i < 5 ? hy + (h - hy) * fr[i + 1] : h; s += rect(0, y0, w, y1 - y0 + 1, c); });
  const half = (cx, cy, rx, ry, fill) => fillP(`M${F(cx - rx)} ${F(cy)}A${F(rx)} ${F(ry)} 0 0 0 ${F(cx + rx)} ${F(cy)}Z`, fill);
  const RING = ['#14100b', '#19130a', '#1f160b', '#281b0c', '#33230d', '#432d10'], KR = [3.3, 2.75, 2.3, 1.9, 1.55, 1.25];
  RING.forEach((c, i) => { if (i >= 3) s += half(sx, hy, sr * KR[i], (h - hy) * (.1 + .035 * (5 - i)), c); });
  s += half(sx, hy, sr * 1.05, (h - hy) * .2, C.a4);
  s += half(sx, hy, sr * .8, (h - hy) * .15, C.a3);
  let y = hy + 2 * u, gap = 2.8 * u, hh = 1.5 * u;
  const cols = [C.a1, C.a2, C.a2, C.a3, C.a3, C.a3, C.a4, C.a4, C.a4, C.a5, C.a5, C.a5, C.a5];
  for (let i = 0; i < 13; i += 1) {
   const wd = sr * 2 * (1 - i * .04) * (.7 + R() * .45), cx = sx + (R() - .5) * sr * .25;
   s += rect(cx - wd / 2, y, wd, hh, cols[i], `opacity="${F(1 - i * .035)}"`);
   s += rect(cx - sr * (.9 + R() * .5), y + hh * .3, sr * (.25 + R() * .4), Math.max(.8, hh * .5), cols[Math.min(12, i + 1)], 'opacity=".6"');
   s += rect(cx + sr * (.5 + R() * .5), y + hh * .2, sr * (.2 + R() * .35), Math.max(.8, hh * .5), cols[Math.min(12, i + 1)], 'opacity=".55"');
   y += hh + gap; gap *= 1.2; hh *= 1.17;
   if (y > h) break;
  }
  let rp = '';
  for (let k = 1; k <= 16; k += 1) {
   const sk = Math.pow(k / 16, 1.5), yy = hy + 6 * u + (h - hy - 6 * u) * sk;
   for (let j = 0; j < 4 + Math.floor(sk * 4); j += 1) { const x = R() * w, len = (10 + R() * 40) * (.5 + sk * 1.6) * u; rp += line(x, yy, x + len, yy); }
  }
  s += hair(rp, .09, .8);
  return s;
 }
 S.register('crew', {
  build(w, h) {
   const g = crewGeo(w, h); g.w = w; g.W = w;
   const wide = g.wide, hy = g.hy, u = K.unit(w, h), R = K.rnd(46);
   const sr = wide ? Math.min(w * .156, hy * .52) : Math.min(w * .215, hy * .46), sx = w * (wide ? .795 : .77), sy = hy - sr / 3;
   const sun = { x: sx, y: sy, r: sr };
   const L = [];
   L.push({ cls: 'sky', inner: K.skyBands(w, hy * 1.02, [1.4, 1.2, 1.05, .95, .9, .85, .85]) + K.stars(R, w, hy, Math.round(34 * Math.min(2, w / 390)), { x: sx, y: sy, r: sr * 1.9 }, u)
    + K.birds([[w * .3, hy * .34, 1], [w * .35, hy * .27, 0], [w * .4, hy * .38, 0], [w * .26, hy * .5, 0]], u)
    + rect(0, hy - 16 * u, w, 16 * u, '#161008', 'opacity=".55"') + rect(0, hy - 9 * u, w, 9 * u, '#1f160b', 'opacity=".6"') + rect(0, hy - 4 * u, w, 4 * u, '#33230d', 'opacity=".7"') });
   if (wide) L.push({ cls: 'distant', inner: K.farBanks(w, h, .16, 74, ['#364354', '#414e62', '#354255']) });
   L.push({ cls: 'sun', inner: K.glow(sx, sy + sr * .05, sr, .74, 2) + K.streaks(R, w, hy, sx, sr, u, 9, w * 1.2) + K.sunDiscs(sx, sy, sr, u) });
   /* far shore: two ranges of low dark hills, a boathouse with one lit window */
   const farB = K.ridge(w, hy - 14 * u, (wide ? 24 : 24) * u, 52, { sharp: .5, rough: .06, dip: { x: sx, w: sr * 1.5, d: sr * .6 } });
   const farF = K.ridge(w, hy - 5 * u, (wide ? 14 : 12) * u, 9, { sharp: .15, rough: .05, dip: { x: sx, w: sr * 1.2, d: sr * .3 } });
   let land = K.fillRidge(farB, h, '#10151d') + K.rims(farB, sun, u, { reach: sr * 3.2 }) + K.strata(farB, [5, 10, 15], u, .06);
   land += K.fillRidge(farF, h, '#080b0f') + K.rims(farF, sun, u, { reach: sr * 3 }) + K.strata(farF, [4, 8], u, .05);
   const bhx = w * (wide ? .28 : .2), bi = Math.round(bhx / w * (farF.length - 1)), bh = [bhx, farF[bi][1] + 1 * u];
   land += rect(bh[0] - 10 * u, bh[1] - 8 * u, 20 * u, 8 * u, '#07090d') + fillP(pts([[bh[0] - 11 * u, bh[1] - 8 * u], [bh[0], bh[1] - 14 * u], [bh[0] + 11 * u, bh[1] - 8 * u]], true), '#07090d') + rect(bh[0] - 1.8 * u, bh[1] - 6 * u, 3.6 * u, 3 * u, C.a1) + hair(line(bh[0] - 11 * u, bh[1] - 8 * u, bh[0], bh[1] - 14 * u), .3, .8);
   land += rect(bh[0] + 10 * u, bh[1] - 1.2 * u, 26 * u, 1.2 * u, '#07090d');
   for (let i = 0; i < 12; i += 1) { const x = w * (.04 + i * .027 + R() * .02), hh = (5 + R() * 8) * u, yy = farF[Math.round(x / w * (farF.length - 1))][1] + 1 * u; if (Math.abs(x - bh[0]) < 16 * u) continue; land += fillP(pts([[x, yy], [x + hh * .28, yy - hh], [x + hh * .56, yy]], true), '#07090d'); }
   L.push({ cls: 'shore', inner: land });
   L.push({ cls: 'water', inner: crewWater(w, h, hy, sx, sr, u, R) });
   const wk = crewWake(g, u);
   L.push({ cls: 'wake', inner: wk.wake });
   L.push({ cls: 'puddles', inner: wk.pud });
   const b = crewBoat(g, u);
   L.push({ cls: 'boat', inner: b.refl + b.far + b.rowers + b.cox + b.hull + b.riggers + b.near });
   const bank = crewBank(w, h, u, wide);
   L.push({ cls: 'bank', inner: wide ? `<g opacity=".64">${bank}</g>` : bank });
   return { layers: L };
  },
  enter(plate, d, ctx) {
   const t = d + 150, ease = 'cubic-bezier(.4,0,.3,1)';
   const stroke = (frames) => ({ delay: t, duration: 2000, easing: 'linear' });
   const KF = (a, b, c) => [{ transform: 'rotate(0deg)', offset: 0, easing: ease }, { transform: `rotate(${a}deg)`, offset: .22, easing: ease }, { transform: `rotate(${b}deg)`, offset: .32, easing: ease }, { transform: 'rotate(0deg)', offset: .6 },
    { transform: 'rotate(0deg)', offset: .6, easing: ease }, { transform: `rotate(${a}deg)`, offset: .8, easing: ease }, { transform: `rotate(${b}deg)`, offset: .9, easing: ease }, { transform: 'rotate(0deg)', offset: 1 }];
   plate.querySelectorAll('.oarn').forEach((o) => ctx.anim(o, KF(46, 52), stroke()));
   plate.querySelectorAll('.oarf').forEach((o) => ctx.anim(o, KF(-46, -52), stroke()));
   plate.querySelectorAll('.rower').forEach((o) => ctx.anim(o, [{ transform: 'rotate(0deg)', offset: 0, easing: ease }, { transform: 'rotate(34deg)', offset: .32, easing: ease }, { transform: 'rotate(0deg)', offset: .6, easing: ease }, { transform: 'rotate(34deg)', offset: .9, easing: ease }, { transform: 'rotate(0deg)', offset: 1 }], stroke()));
   ctx.anim(ctx.lay('boat'), [{ transform: 'translate(40px, -6px)' }, { transform: 'none' }], { delay: d, duration: 2300, easing: 'cubic-bezier(.3,.2,.2,1)' });
   plate.querySelectorAll('.wk').forEach((p) => ctx.anim(p, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { delay: d + 300, duration: 1700, easing: 'cubic-bezier(.3,.1,.3,1)' }));
   plate.querySelectorAll('.pud').forEach((p, n) => ctx.anim(p, [{ opacity: 0 }, { opacity: 1 }], { delay: d + 400 + Math.floor(n / 2) * 120, duration: 400 }));
   return d + 2400;
  },
 });
 /* THREE CAMPS */
 const SH = [.62, .78];
 function bez(a, b, c, d, n) {
  const o = [];
  for (let i = 0; i <= n; i += 1) { const t = i / n, m = 1 - t; o.push([m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0], m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1]]); }
  return o;
 }
 const offs = (p, d) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [q[0] - dy / l * d, q[1] + dx / l * d]; });
 const rotg = (x, y, a, inner) => `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(a)})">${inner}</g>`;
 /* a figure from above: shoulders on an oval, a round head, a long thin shadow to the lower right; item is carried across the shoulders */
 function fig(x, y, S, o) {
  o = o || {};
  const k = S * (o.k || 1) * 1.3, a = o.a || 0, pale = o.pale;
  const sh = fillP(pts([[x + 1 * k, y + 2 * k], [x + 9 * k, y + 8 * k], [x + 11 * k, y + 10.4 * k], [x + 3.4 * k, y + 5 * k]], true), INK, 'opacity=".7"') + rect(x - 4.6 * k + 2.6 * k, y - 3 * k + 3 * k, 12 * k, 6.4 * k, INK, `rx="${F(3.2 * k)}" opacity=".5"`);
  let b = rect(-6 * k, -3.2 * k, 12 * k, 6.4 * k, pale ? '#6a7588' : '#8a540f', `rx="${F(3.2 * k)}"`);
  b += `<path d="M${F(-5.8 * k)} ${F(-.6 * k)}Q${F(-6 * k)} ${F(-3 * k)} ${F(-3 * k)} ${F(-3 * k)}H${F(3 * k)}" fill="none" stroke="${pale ? '#dfe5ee' : C.a2}" stroke-width="${F(1.3 * k)}" stroke-linecap="round"/>`;
  if (o.item === 'plank') b += rect(-12 * k, 3.8 * k, 24 * k, 2.4 * k, '#6e4614') + rect(-12 * k, 3.8 * k, 24 * k, .9 * k, C.a2);
  if (o.item === 'hoe') b += strokeP(line(-1 * k, 4 * k, -1 * k, 14 * k), '#c8d0db', F(.9 * k), 'stroke-opacity=".85"') + rect(-3.6 * k, 13.4 * k, 5 * k, 1.8 * k, C.a2);
  if (o.item === 'stone') b += rect(-3.4 * k, 3 * k, 7 * k, 5.4 * k, '#3a465b') + hair(line(-3.4 * k, 3 * k, 3.6 * k, 3 * k), .6, .8);
  b += circ(0, .2 * k, 3.5 * k, '#3a2208', pale ? 'opacity="0"' : 'opacity=".9"') + circ(-.2 * k, -.2 * k, 3.1 * k, pale ? '#f2f5f9' : C.a1) + `<path d="M${F(-2.4 * k)} ${F(-1.2 * k)}Q${F(-1.4 * k)} ${F(-2.7 * k)} ${F(.8 * k)} ${F(-2.8 * k)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${F(.7 * k)}" stroke-linecap="round"/>`;
  return sh + rotg(x, y, a, b);
 }
 function tree(R, x, y, r, warm) {
  let s = rotg(x + r * .55, y + r * .75, 40, ell(0, 0, r * 1.15, r * .55, INK, 'opacity=".6"'));
  s += circ(x, y, r, '#0c121a');
  for (let i = 0; i < 7; i += 1) { const a = i / 7 * 6.283 + R(); s += circ(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .46, i % 2 ? '#152030' : '#0e1621'); }
  for (let i = 0; i < 5; i += 1) { const a = 3.1 + i * .45; s += circ(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .3, warm ? '#5c3a12' : '#233349'); }
  s += circ(x - r * .22, y - r * .22, r * .22, warm ? C.a2 : '#2e415c') + hair(`M${F(x - r * .87)} ${F(y - r * .5)}A${F(r)} ${F(r)} 0 0 1 ${F(x + r * .3)} ${F(y - r * .95)}`, .45, 1);
  return s;
 }
 function rock(R, x, y, r) {
  const p = [], n = 6;
  for (let i = 0; i < n; i += 1) { const a = i / n * 6.283 + R(), k = .75 + R() * .5; p.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * .8]); }
  return fillP(pts(p.map(([a, b]) => [a + r * .5, b + r * .7]), true), INK, 'opacity=".55"') + fillP(pts(p, true), '#222d3d') + litEdges(p, -SH[0], -SH[1], .6, .8);
 }
 function campGeo(w, h) {
  const wide = w >= 760;
  const S = wide ? Math.min(w / 1440, h / 900) * 2.16 : Math.min(w / 390, h / 475) * .86;
  const P = (fx, fy) => [fx * w, fy * h];
  const g = { w, h, wide, S };
  if (wide) {
   g.tent = P(.635, .535); g.tower = P(.52, .272); g.field = P(.835, .7); g.fieldA = -19;
   g.river = bez(P(.58, -.11), P(.99, .06), P(.788, .23), P(1.06, .475), 30); g.rw = 67 * S; g.bridgeAt = .62;
   g.table = [g.tent[0] - 48 * S, g.tent[1] + 28 * S];
  } else {
   g.tent = P(.398, .527); g.tower = P(.222, .263); g.field = P(.729, .684); g.fieldA = -19;
   g.river = bez(P(.51, -.09), P(.81, .073), P(.698, .234), P(1.08, .36), 30); g.rw = 62 * S; g.bridgeAt = .67;
   g.table = [g.tent[0] - 51 * S, g.tent[1] + 24 * S];
  }
  const bi = Math.round(g.bridgeAt * 30), c = g.river[bi], c2 = g.river[bi + 1], c0 = g.river[bi - 1];
  const dx = c2[0] - c0[0], dy = c2[1] - c0[1], l = Math.hypot(dx, dy);
  g.flow = [dx / l, dy / l];
  g.nrm = [g.flow[1], -g.flow[0]];            /* points to the upper right: the far bank */
  if (g.nrm[1] > 0) g.nrm = [-g.nrm[0], -g.nrm[1]];
  g.bc = c;
  g.head = [c[0] - g.nrm[0] * (g.rw / 2 + 8 * S), c[1] - g.nrm[1] * (g.rw / 2 + 8 * S)];
  g.towerSz = 29 * S;
  return g;
 }
 function campPaths(g) {
  const S = g.S, T = g.tent, out = [];
  const door = (to, r) => { const dx = to[0] - T[0], dy = to[1] - T[1], l = Math.hypot(dx, dy); return [T[0] + dx / l * r, T[1] + dy / l * r]; };
  const ent = [
   [g.head[0] - g.nrm[0] * 4 * S + g.flow[0] * -18 * S, g.head[1] - g.nrm[1] * 4 * S - g.flow[1] * 18 * S],
   [g.field[0] - 58 * S, g.field[1] - 23 * S],
   [g.tower[0] + g.towerSz * .5 + 12 * S, g.tower[1] + g.towerSz * .5 + 14 * S],
  ];
  ent.forEach((e, i) => {
   const a = door(e, 26 * S), dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy), bend = [-.16, .14, .12][i] * l;
   const c1 = [a[0] + dx * .35 - dy / l * bend, a[1] + dy * .35 + dx / l * bend], c2 = [a[0] + dx * .7 + dy / l * bend, a[1] + dy * .7 - dx / l * bend];
   out.push(bez(a, c1, c2, e, 28));
  });
  return out;
 }
 function campGround(g, R) {
  const { w, h, S, wide } = g;
  let s = rect(0, 0, w, h, '#303640');
  // A top-down river basin. Follow the long contour cuts to the three working sites.
  const bank = (t) => Array.from({ length: 29 }, (_, i) => {
   const f = i / 28;
   return [f * w, h * (t + .075 * Math.sin(f * 7 + t * 3) + .18 * f * f + .012 * Math.sin(f * 22 + t * 7))];
  });
  [[.91, '#343943'], [.74, '#3a3c42'], [.58, '#3c3e43'], [.39, '#434245'], [.24, '#464445'], [.105, '#51483e']].forEach(([t, color]) => {
   const edge = bank(t);
   s += fillP(pts([[0, -30], [w, -30], ...edge.slice().reverse()], true), color);
   for (const off of [0, .018, .053]) s += hair(pts(bank(t + off)), off === 0 ? .26 : .12, .78 * S);
  });
  for (const [site, rx, ry, tone] of [[g.tent, 48, 37, '#726450'], [g.field, 72, 45, '#504437'], [g.tower, 45, 39, '#5b5347'], [g.head, 57, 37, '#645a49']]) {
   const cut = blob(R, site[0], site[1], rx * S, ry * S, 24, .14, R() * 3);
   s += fillP(pts(cut, true), tone) + litEdges(cut, -.62, -.78, .4, S, '#a99070');
  }
  let scrub = '';
  for (let i = 0; i < (wide ? 178 : 94); i += 1) {
   const x = R() * w, y = R() * h, a = (2 + R() * 5) * S;
   if (wide && x < w * .41 && i % 3) continue;
   scrub += `M${F(x - a)} ${F(y + a * .26)}l${F(a)} ${F(-a * .49)}l${F(a)} ${F(a * .25)}`;
  }
  s += hair(scrub, .17, .7 * S);
  return s;
 }
 function campRiver(g, R) {
  const { S, rw } = g, r = g.river;
  const edge = (d) => offs(r, d);
  const strip = (d0, d1, fill, op) => fillP(pts(edge(d0).concat(edge(d1).slice().reverse()), true), fill, op ? `opacity="${op}"` : '');
  let s = '';
  const bank = rw / 2 + 11 * S;
  s += strip(-bank - 6 * S, bank + 6 * S, '#07090d', .5);                       /* the cut the river sits in */
  s += strip(-bank, bank, '#1c2736');                                           /* sandy banks */
  s += strip(-rw / 2 - 2 * S, rw / 2 + 2 * S, '#0b0f15');
  const tones = ['#293341', '#202a38', C.n3];
  s += strip(-rw / 2, -rw / 6, tones[0]) + strip(-rw / 6, rw / 6, tones[1]) + strip(rw / 6, rw / 2, tones[2]);
  s += hair(pts(edge(-bank)), .3, 1) + hair(pts(edge(bank)), .12, .8);
  s += hair(pts(edge(-rw / 2 - 2 * S)), .22, .8);
  /* dashes of current */
  let cur = '';
  for (let i = 2; i < r.length - 2; i += 2) for (let j = 0; j < 4; j += 1) { const d = (R() - .5) * rw * .8, a = offs(r, d)[i], b = offs(r, d)[i + 1]; cur += line(a[0], a[1], lerp(a[0], b[0], .8), lerp(a[1], b[1], .8)); }
  s += hair(cur, .5, 1);
  return s;
 }
 function campTent(g) {
  const [x, y] = g.tent, a = 23 * g.S, S = g.S;
  const C_ = [x, y], TL = [x - a, y - a], TR = [x + a, y - a], BR = [x + a, y + a], BL = [x - a, y + a];
  const o = [a * .55, a * .8];
  let s = fillP(pts([TL, TR, [TR[0] + o[0], TR[1] + o[1]], [BR[0] + o[0], BR[1] + o[1]], [BL[0] + o[0], BL[1] + o[1]], BL], true), INK, 'opacity=".62"');
  /* guy ropes and pegs */
  [[TL, -1, -1], [TR, 1, -1], [BR, 1, 1], [BL, -1, 1]].forEach(([p, sx, sy]) => {
   const q = [p[0] + sx * 17 * S, p[1] + sy * 17 * S];
   s += hair(line(p[0], p[1], q[0], q[1]), .4, .8) + circ(q[0] + 1.2 * S, q[1] + 1.5 * S, 1.8 * S, INK, 'opacity=".6"') + circ(q[0], q[1], 1.5 * S, '#cfd6e0', 'opacity=".85"');
  });
  s += fillP(pts([TL, TR, C_], true), '#8296b5') + fillP(pts([TL, BL, C_], true), '#5f7292') + fillP(pts([BL, BR, C_], true), '#1c2635') + fillP(pts([TR, BR, C_], true), '#151c28');
  s += hair(pts([TL, C_, BR]) + pts([TR, C_, BL]), .95, 1.5);
  s += hair(pts([BL, TL, TR]), 1, 2) + hair(pts([TR, BR, BL], false), .4, 1);
  s += rect(x - 4 * S, y + 6 * S, 8 * S, a - 6 * S, '#0a0d12', 'opacity=".8"');       /* the door slit on the lower face */
  s += circ(x, y, 1.8 * S, '#e6ebf2');
  return s;
 }
 function campTable(g, R) {
  const [x, y] = g.table, S = g.S;
  let s = rect(x - 13 * S + 5 * S, y - 7 * S + 6.5 * S, 30 * S, 15 * S, INK, 'opacity=".6"');
  s += rect(x - 15 * S, y - 7.5 * S, 30 * S, 15 * S, '#34415a') + hair(line(x - 15 * S, y - 7.5 * S, x + 15 * S, y - 7.5 * S) + line(x - 15 * S, y - 7.5 * S, x - 15 * S, y + 7.5 * S), .6, 1);
  s += rect(x - 10 * S, y - 4.5 * S, 15 * S, 9 * S, '#d8dee8', 'opacity=".85"') + hair(line(x - 2.5 * S, y - 4.5 * S, x - 2.5 * S, y + 4.5 * S) + line(x - 10 * S, y, x + 5 * S, y), .3, .7);
  s += circ(x + 9 * S, y - 1 * S, 2.2 * S, C.a1, 'opacity=".95"') + circ(x + 9 * S, y - 1 * S, 4.2 * S, 'none', `stroke="${C.a2}" stroke-width=".8" stroke-opacity=".6"`);
  s += fig(x - 4 * S, y - 17 * S, S, { pale: 1, a: 170 }) + fig(x + 6 * S, y + 17 * S, S, { pale: 1, a: -12 });
  return s;
 }
 function pathLayer(g, paths) {
  const S = g.S;
  let s = '';
  paths.forEach((p, i) => {
   const n = p.length, wd = 16 * S;
   const left = [], right = [];
   p.forEach((q, j) => { const t = j / (n - 1), d = lerp(wd, 4.5 * S, Math.pow(t, .8)) / 2, o = offs(p, d)[j], o2 = offs(p, -d)[j]; left.push(o); right.push(o2); });
   s += fillP(pts(left.concat(right.reverse()), true), '#2c3b52') + hair(pts(left), .22, .8) + hair(pts(right), .22, .8) + dash(pts(p), .95, Math.max(1.6, 1.2 * S), 6 * S, 5 * S);
  });
  return s;
 }
 function campBridge(g, R) {
  const { S, head, nrm, flow, rw } = g;
  const dw = 20 * S, len = rw / 2 + 2 * S;
  const P = (a, b) => [head[0] + nrm[0] * a + flow[0] * b, head[1] + nrm[1] * a + flow[1] * b];
  const ang0 = Math.atan2(flow[1], flow[0]) * 180 / Math.PI, hc = P(-28 * S, -6 * S), bl = blob(R, 0, 0, 60 * S, 44 * S, 20, .07, 0);
  let s = rotg(hc[0] + 3 * S, hc[1] + 4 * S, ang0, fillP(pts(bl, true), INK, 'opacity=\".4\"')) + rotg(hc[0], hc[1], ang0, fillP(pts(bl, true), '#2b1f12') + fillP(pts(bl.map(([x, y]) => [x * .66, y * .66]), true), '#3a2810') + litEdges(bl, -.3, -.9, .4, .9, C.a2));
  /* stack of planks, a coil of rope, stakes, a path of cut timber on the bank */
  const stackAt = P(-4 * S, -50 * S);
  [0, 1, 2].forEach((i) => { s += rect(stackAt[0] - 11 * S + 4 * S, stackAt[1] - 5 * S + 5 * S + i * 4 * S, 22 * S, 3.4 * S, INK, 'opacity=".5"'); });
  [0, 1, 2].forEach((i) => { s += rect(stackAt[0] - 11 * S, stackAt[1] - 5 * S + i * 4 * S, 22 * S, 3.4 * S, i % 2 ? C.a4 : '#6e4614') + hair(line(stackAt[0] - 11 * S, stackAt[1] - 5 * S + i * 4 * S, stackAt[0] + 11 * S, stackAt[1] - 5 * S + i * 4 * S), .5, .8); });
  const coil = P(-44 * S, 52 * S);
  s += circ(coil[0] + 2 * S, coil[1] + 2.5 * S, 6 * S, INK, 'opacity=".55"') + circ(coil[0], coil[1], 6 * S, '#2b3548') + circ(coil[0], coil[1], 4 * S, 'none', 'stroke="#fff" stroke-opacity=".3" stroke-width=".8"') + circ(coil[0], coil[1], 2 * S, 'none', 'stroke="#fff" stroke-opacity=".3" stroke-width=".8"');
  /* the half bridge: shadow on the water, piers, deck, rails */
  const quad = (a0, a1, b0, b1) => [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)];
  s += fillP(pts(quad(0, len, -dw / 2 + 6 * S, dw / 2 + 6 * S).map(([x, y]) => [x + 5 * S, y + 7 * S]), true), INK, 'opacity=".5"');
  /* open water beyond the deck, two stakes on the far bank */
  [-1, 1].forEach((sg) => { const a = P(rw + 14 * S, sg * dw / 2); s += hair(line(a[0], a[1], a[0] + 1.5 * S, a[1] - 7 * S), .6, 1.2) + circ(a[0], a[1], 1.4 * S, '#cfd6e0', 'opacity=".8"'); });
  [.35, .78].forEach((f) => [-1, 1].forEach((sg) => { const a = P(len * f, sg * dw / 2 - sg * 1.2 * S); s += circ(a[0] + 1.6 * S, a[1] + 2 * S, 2.3 * S, INK, 'opacity=".55"') + circ(a[0], a[1], 2.3 * S, '#2a3446') + circ(a[0], a[1], 1.4 * S, '#44546c'); }));
  s += fillP(pts(quad(-6 * S, len, -dw / 2, dw / 2), true), '#5a6d8a') + hair(pts(quad(-6 * S, len, -dw / 2, dw / 2), true), .6, 1.2);
  let pl = '';
  for (let a = -4 * S; a < len; a += 3.6 * S) { const p0 = P(a, -dw / 2), p1 = P(a, dw / 2); pl += line(p0[0], p0[1], p1[0], p1[1]); }
  s += hair(pl, .35, .7);
  const rl0 = P(-6 * S, -dw / 2), rl1 = P(len, -dw / 2), rr0 = P(-6 * S, dw / 2), rr1 = P(len, dw / 2);
  s += hair(line(rl0[0], rl0[1], rl1[0], rl1[1]), .7, 1.2) + hair(line(rr0[0], rr0[1], rr1[0], rr1[1]), .25, .8);
  const e0 = P(len, -dw / 2), e1 = P(len, dw / 2);
  s += strokeP(line(e0[0], e0[1], e1[0], e1[1]), C.a2, 1.6 * S, 'stroke-opacity=".9"');
  return s;
 }
 function campBridgeFigs(g, R) {
  const { S, head, nrm, flow, rw } = g;
  const P = (a, b) => [head[0] + nrm[0] * a + flow[0] * b, head[1] + nrm[1] * a + flow[1] * b];
  const ang = Math.atan2(nrm[1], nrm[0]) * 180 / Math.PI + 90;
  const f = [];
  /* one on the deck, thirteen packed on the bank: stacking and carrying planks and stone */
  f.push({ p: P(10 * S, 0), a: ang, item: 'plank' });
  [[-12, -30], [-12, -12], [-12, 8], [-12, 26], [-29, -36], [-29, -18], [-29, 0], [-29, 18], [-29, 36], [-46, -28], [-46, -8], [-46, 12], [-46, 30]].forEach(([a, b], i) => f.push({ p: P((a + (i * 7) % 5 - 2) * S, (b + (i * 3) % 5 - 2) * S), a: ang + (i * 37) % 100 - 50, item: i % 3 ? (i % 4 === 1 ? 'stone' : '') : 'plank' }));
  return f;
 }
 function campField(g, R) {
  const { S } = g, [x, y] = g.field, fw = 130 * S, fh = 66 * S;
  let s = '';
  let i = '';
  i += rect(-fw / 2 + 6 * S, -fh / 2 + 7 * S, fw, fh, INK, 'opacity=".5"');
  i += rect(-fw / 2, -fh / 2, fw, fh, '#18120c');
  const rows = Math.round(fh / (5.4 * S)), done = .62;
  for (let r = 0; r < rows; r += 1) {
   const yy = -fh / 2 + r * (fh / rows), rh = fh / rows;
   i += rect(-fw / 2, yy, fw * done, rh * .52, '#2c1f10') + rect(-fw / 2, yy + rh * .52, fw * done, rh * .48, '#0f0b07');
   i += strokeP(line(-fw / 2, yy, -fw / 2 + fw * done, yy), C.a3, .8, 'stroke-opacity=".5"');
   i += hair(line(-fw / 2 + fw * done, yy + rh * .5, fw / 2, yy + rh * .5), .05, .7);
  }
  i += rect(-fw / 2 + fw * done - 1.2 * S, -fh / 2, 2.4 * S, fh, INK, 'opacity=".5"');
  i += dash(pts([[-fw / 2, -fh / 2], [fw / 2, -fh / 2], [fw / 2, fh / 2], [-fw / 2, fh / 2]], true), .32, 1, 5 * S, 3 * S);
  /* the plough and the pair that pull it, at the edge of the turned earth */
  const px = -fw / 2 + fw * done + 5 * S, py = -fh * .06;
  i += ell(px + 20 * S, py - 4 * S, 8 * S, 4.6 * S, '#0b0f15') + ell(px + 20 * S, py + 6 * S, 8 * S, 4.6 * S, '#0b0f15') + hair(line(px + 14 * S, py - 4 * S, px + 14 * S, py + 6 * S) + line(px + 28 * S, py - 7 * S, px + 33 * S, py - 10 * S) + line(px + 28 * S, py + 3 * S, px + 33 * S, py), .4, .8);
  i += hair(line(px + 14 * S, py + 1 * S, px - 8 * S, py + 1 * S), .55, 1) + hair(pts([[px - 8 * S, py - 3.5 * S], [px - 8 * S, py + 5.5 * S], [px - 15 * S, py + 8.5 * S], [px - 13 * S, py + 1 * S]], true), .8, 1.1);
  s += rotg(x, y, g.fieldA, i);
  return s;
 }
 function campFieldFigs(g) {
  const { S } = g, [x, y] = g.field, fw = 130 * S, fh = 66 * S, a = g.fieldA * Math.PI / 180;
  const T = (lx, ly) => [x + lx * Math.cos(a) - ly * Math.sin(a), y + lx * Math.sin(a) + ly * Math.cos(a)];
  const done = .62, px = -fw / 2 + fw * done + 5 * S;
  return [[px - 20 * S, -fh * .06 + 1 * S, 'hoe'], [-fw * .38, -fh * .28, 'hoe'], [-fw * .24, fh * .22, 'hoe'], [-fw * .12, -fh * .3, ''], [-fw * .42, fh * .16, 'hoe'], [-fw * .06, fh * .3, '']].map(([lx, ly, item]) => ({ p: T(lx, ly), a: g.fieldA + 90, item }));
 }
 function campTower(g, R) {
  const { S } = g, [x, y] = g.tower, z = g.towerSz, st = 8.5 * S;
  const cl = blob(K.rnd(5), x, y, z * 1.9, z * 1.7, 22, .05);
  let s = fillP(pts(cl, true), '#2b1f12') + fillP(pts(cl.map(([a, b]) => [x + (a - x) * .7, y + (b - y) * .7]), true), '#34240f') + litEdges(cl, -.62, -.78, .4, .9, C.a2);
  s += rect(x - z + 6 * S, y - z + 7 * S, z * 2, z * 2, INK, 'opacity=".55"');
  s += rect(x - z, y - z, z * 2, z * 2, '#0a0d12');
  const blk = (bx, by, bw, bh, i) => rect(bx, by, bw, bh, i % 3 ? '#33415a' : '#2a3649') + hair(line(bx, by + bh, bx, by) + line(bx, by, bx + bw, by), .5, .8) + strokeP(line(bx + bw, by, bx + bw, by + bh) + line(bx + bw, by + bh, bx, by + bh), INK, .8, 'stroke-opacity=".7"');
  let n = 0;
  const cnt = Math.round(z * 2 / st);
  for (let i = 0; i < cnt; i += 1) {
   const t = i * st - z;
   s += blk(x + t, y - z, st, st * .8, n++) + blk(x + t, y + z - st * .8, st, st * .8, n++);
   if (i > 0 && i < cnt - 1) { s += blk(x - z, y + t, st * .8, st, n++); if (i < cnt - 3) s += blk(x + z - st * .8, y + t, st * .8, st, n++); }
  }
  /* a ladder and a heap of cut stone */
  const lad = [x + z + 13 * S, y - z + 2 * S];
  s += hair(line(lad[0], lad[1], lad[0] + 1 * S, lad[1] + 26 * S) + line(lad[0] + 6 * S, lad[1], lad[0] + 7 * S, lad[1] + 26 * S), .6, 1);
  for (let i = 1; i < 6; i += 1) s += hair(line(lad[0], lad[1] + i * 4.4 * S, lad[0] + 6.5 * S, lad[1] + i * 4.4 * S), .45, .8);
  [[-z - 18 * S, z * .8], [-z - 10 * S, z + 6 * S], [-z - 26 * S, z + 2 * S]].forEach(([dx, dy], i) => { s += rect(x + dx + 3 * S, y + dy + 3.5 * S, 11 * S, 8 * S, INK, 'opacity=".5"') + rect(x + dx, y + dy, 11 * S, 8 * S, '#33415a') + hair(line(x + dx, y + dy + 8 * S, x + dx, y + dy) + line(x + dx, y + dy, x + dx + 11 * S, y + dy), .5, .8); });
  return s;
 }
 function campTowerFigs(g) {
  const { S } = g, [x, y] = g.tower, z = g.towerSz;
  return [{ p: [x + z * .2, y + z + 13 * S], a: 20, item: 'stone' }, { p: [x - z - 4 * S, y - z * .2], a: 80, item: '' }];
 }
 S.register('threecamps', {
  build(w, h) {
   const g = campGeo(w, h), R = K.rnd(59), S_ = g.S, L = [];
   L.push({ cls: 'ground', inner: campGround(g, R) });
   L.push({ cls: 'river', inner: campRiver(g, R) });
   const paths = campPaths(g);
   const trails = paths.map((p, i) => {
    const width = [12, 7, 3][i] * S_;
    return strokeP(pts(p), '#22252c', width + 4 * S_, 'stroke-opacity=".48" stroke-linecap="round"')
     + strokeP(pts(p), '#9e8869', width, 'stroke-opacity=".36" stroke-linecap="round"');
   }).join('');
   L.push({ cls: 'paths', inner: trails + pathLayer(g, paths) });
   /* trees and rocks, away from the sites */
   const sites = [g.tent, g.tower, g.field, g.bc, g.table, g.head];
   let nat = '';
   for (let i = 0, k = 0; i < 300 && k < (g.wide ? 14 : 8); i += 1) {
    const x = R() * w, y = R() * h;
    if (sites.some((q) => Math.hypot(q[0] - x, q[1] - y) < 50 * S_) || g.river.some((q) => Math.hypot(q[0] - x, q[1] - y) < 50 * S_)) continue;
    nat += rock(R, x, y, (2 + R() * 3) * S_); k += 1;
   }
   /* a dozen trees in a few loose clumps near the edges: big rosette crowns of mixed size */
  const R2 = K.rnd(11);
  (g.wide ? [[.19, .18, 5], [.29, .29, 3], [.55, .87, 4], [.952, .53, 3]] : [[.08, .36, 4], [.15, .72, 5], [.92, .43, 3]]).forEach(([fx, fy, n]) => {
   for (let i = 0; i < n; i += 1) { const a = i * 2.4 + R2(), d = i ? (22 + R2() * 14) * S_ : 0; nat += tree(R2, fx * w + Math.cos(a) * d, fy * h + Math.sin(a) * d * .8, (9 + R2() * 8) * S_ * (i ? 1 : 1.2)); }
  });
  L.push({ cls: 'nature', inner: nat });
   L.push({ cls: 'tent', inner: campTent(g) + campTable(g, R) });
   L.push({ cls: 'sites', inner: campBridge(g, R) + campField(g, R) + campTower(g, R) });
   const groups = [campBridgeFigs(g, R), campFieldFigs(g), campTowerFigs(g)];
   let fs = '';
   groups.forEach((gr, gi) => gr.forEach((f, i) => { fs += `<g class="pf" data-g="${gi}" data-i="${i}">${fig(f.p[0], f.p[1], S_, { a: f.a, item: f.item })}</g>`; }));
   L.push({ cls: 'crowd', inner: fs });
   return { layers: L, paths, groups: groups.map((gr) => gr.map((f) => f.p)), S: S_ };
  },
  enter(plate, d, ctx) {
   const sc = plate.__scene;
   const T = [[1500, 52], [1250, 50], [1000, 50]];
   plate.querySelectorAll('.pf').forEach((el) => {
    const gi = +el.dataset.g, i = +el.dataset.i, path = sc.paths[gi], fin = sc.groups[gi][i];
    const n = path.length, sample = [];
    for (let k = 0; k <= 12; k += 1) {
     const t = k / 12, q = path[Math.round(t * (n - 1))], jit = Math.sin(t * Math.PI) * ((i % 3) - 1) * 5 * sc.S;
     sample.push([q[0] + jit, q[1] + jit * .6]);
    }
    sample.push(fin);
    const kf = sample.map((q, k) => ({ transform: `translate(${F(q[0] - fin[0])}px, ${F(q[1] - fin[1])}px)`, opacity: k === 0 ? 0 : 1, offset: k === 0 ? 0 : k === sample.length - 1 ? 1 : (.04 + (k - 1) / (sample.length - 2) * .96) * .98 }));
    ctx.anim(el, kf, { delay: d + 150 + i * T[gi][1], duration: T[gi][0], easing: 'cubic-bezier(.35,.1,.3,1)' });
   });
   return d + 2300;
  },
 });
 /* FIRST UP */
 const smooth = (p, n) => { let q = p; for (let k = 0; k < n; k += 1) { const o = [q[0]]; for (let i = 0; i < q.length - 1; i += 1) o.push([q[i][0] * .75 + q[i + 1][0] * .25, q[i][1] * .75 + q[i + 1][1] * .25], [q[i][0] * .25 + q[i + 1][0] * .75, q[i][1] * .25 + q[i + 1][1] * .75]); o.push(q[q.length - 1]); q = o; } return q; };
 /* a walking figure in one colour: a long coat, round head, a hand on the new tool, a long staff with a small crosspiece at the top */
 function climber(x, y, H, col, o) {
  o = o || {};
  const sd = o.side || 1, L = (o.lean || .05) * H, st = o.stride || 1, sw = (v) => F(Math.max(.6, v * H));
  const hand = [x + sd * (o.reach || .25) * H, y - .56 * H], top = [hand[0] + (o.tilt || 0) * H, y - (o.staff || 1.3) * H];
  return fillP(`M${F(x - .14 * H + L)} ${F(y - .74 * H)}Q${F(x + L)} ${F(y - .83 * H)} ${F(x + .14 * H + L)} ${F(y - .74 * H)}L${F(x + .18 * H)} ${F(y - .4 * H)}L${F(x - .18 * H)} ${F(y - .4 * H)}Z`, col)
   + circ(x + L * 1.3, y - .9 * H, .078 * H, col) + ell(x - sd * .1 * H + L, y - .63 * H, .12 * H, .14 * H, col)
   + strokeP(`M${F(x - .08 * H)} ${F(y - .42 * H)}L${F(x - .12 * H * st)} ${F(y)}M${F(x + .08 * H)} ${F(y - .42 * H)}L${F(x + .11 * H * st)} ${F(y - (o.up || .03) * H)}`, col, sw(.12), 'stroke-linecap="round"')
   + strokeP(line(x + sd * .1 * H + L, y - .7 * H, hand[0], hand[1]), col, sw(.085), 'stroke-linecap="round"')
   + strokeP(line(hand[0], y - (o.base || 0) * H, top[0], top[1]) + line(top[0] - .12 * H, top[1] + .01 * H, top[0] + .12 * H, top[1] - .015 * H), col, sw(.042), 'stroke-linecap="round"');
 }
 /* the leader, one foot up on the stone, the new staff planted at arm's length, a scarf streaming in the wind */
 function leaderFig(x, y, H, col) {
  const sw = (v) => F(v * H), R_ = 'stroke-linecap="round" stroke-linejoin="round"';
  return strokeP(`M${F(x)} ${F(y - .46 * H)}L${F(x - .17 * H)} ${F(y)}`, col, sw(.12), R_)
   + strokeP(`M${F(x)} ${F(y - .46 * H)}L${F(x + .22 * H)} ${F(y - .36 * H)}L${F(x + .27 * H)} ${F(y - .1 * H)}`, col, sw(.115), R_)
   + fillP(`M${F(x - .1 * H)} ${F(y - .74 * H)}L${F(x + .22 * H)} ${F(y - .8 * H)}L${F(x + .14 * H)} ${F(y - .4 * H)}L${F(x - .2 * H)} ${F(y - .33 * H)}Z`, col)
   + ell(x - .11 * H, y - .64 * H, .1 * H, .13 * H, col) + circ(x + .2 * H, y - .92 * H, .085 * H, col)
   + strokeP(`M${F(x + .2 * H)} ${F(y - .8 * H)}Q${F(x - .05 * H)} ${F(y - .86 * H)} ${F(x - .3 * H)} ${F(y - .78 * H)}`, col, sw(.045), R_)
   + strokeP(`M${F(x + .16 * H)} ${F(y - .7 * H)}L${F(x + .56 * H)} ${F(y - .72 * H)}`, col, sw(.085), R_)
   + strokeP(`M${F(x + .58 * H)} ${F(y + .03 * H)}L${F(x + .6 * H)} ${F(y - 1.55 * H)}M${F(x + .46 * H)} ${F(y - 1.54 * H)}L${F(x + .74 * H)} ${F(y - 1.57 * H)}`, col, sw(.045), R_);
 }
 function fuRidge(w, h, wide, u, lx, R) {
  const out = [], ph = [R() * 6, R() * 6, R() * 6];
  for (let x = -8; x <= w + 8; x += 4) {
   let y;
   if (wide) { const x0 = .3 * w; y = x >= x0 ? lerp(.62 * h, .17 * h, Math.pow((x - x0) / (w - x0), 1.1)) : .62 * h + (x0 - x) * .12; } else y = lerp(.56 * h, .22 * h, Math.pow((x + 8) / (w + 16), 1.05));
   y += (Math.sin(x * .045 + ph[0]) * 3.2 + Math.sin(x * .11 + ph[1]) * 1.6 + Math.sin(x * .3 + ph[2]) * .8) * u;
   y -= 15 * u * Math.exp(-Math.pow((x - lx) / (24 * u), 2));
   out.push([x, y]);
  }
  return out;
 }
 const ptAt = (p, x) => p[clamp(Math.round((x + 8) / 4), 0, p.length - 1)];
 function fuGeo(w, h) {
  const wide = w >= 760, u = wide ? Math.min(w / 1440, h / 900) * 1.9 : clamp(Math.min(w / 390, h / 484), .62, 1);
  const R = K.rnd(73), lx = (wide ? .74 : .62) * w;
  const ridge = fuRidge(w, h, wide, u, lx, R), top = ptAt(ridge, lx);
  const zf = wide ? [[.74, 0], [.68, .4], [.78, .47], [.62, .58], [.77, .69], [.61, .82], [.635, 1.02]] : [[.62, 0], [.4, .39], [.8, .47], [.27, .56], [.82, .645], [.3, .72], [.4, .8]];
  const path = smooth(zf.map(([fx, fy], i) => i ? [fx * w, fy * h] : [lx + 1, top[1] + 1 * u]), 3);
  const y0 = path[0][1], y1 = path[path.length - 1][1];
  return { w, h, wide, u, R, lx, ridge, top, path, y0, y1, wd: (y) => lerp(4, wide ? 100 : 60, Math.pow(clamp((y - y0) / (y1 - y0), 0, 1), 1.25)) * (wide ? 1 : u) };
 }
 function fuFollowers(g) {
  const { path, u, wide } = g, n = path.length;
  const L = [0];
  for (let i = 1; i < n; i += 1) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const f = [], yn = g.y0 + (g.y1 - g.y0) * .84;
  for (let i = 0; i < 9; i += 1) {
   const s = L[n - 1] * [.06, .14, .22, .3, .38, .47, .56, .66, .76][i];
   let j = 1; while (j < n - 1 && L[j] < s) j += 1;
   const t = (s - L[j - 1]) / (L[j] - L[j - 1] || 1), x = lerp(path[j - 1][0], path[j][0], t), y = lerp(path[j - 1][1], path[j][1], t);
   f.push({ x, y, H: (wide ? 1 : u) * (14 + (wide ? 120 : 56) * Math.pow(clamp((y - g.y0) / (yn - g.y0), 0, 1), 1.2)), side: i % 2 ? 1 : -1, rim: [1, 1, 1, .95, .8, .6, .38, .2, 0][i], dir: path[Math.min(n - 1, j + 1)][0] > path[Math.max(0, j - 1)][0] ? 1 : -1 });
  }
  return f;
 }
 function fuSlope(g) {
  const { w, h, u, ridge, R, sun } = g;
  let s = fillP(pts(ridge) + `L${F(w + 8)} ${F(h + 8)}L-8 ${F(h + 8)}Z`, '#10151d');
  const tone = ['#1a2230', '#151c28', '#18202d', '#121822', '#151c28', '#0f141c', '#121822', '#0d1118', '#0f141c'];
  let hl = '';
  [9, 22, 40, 66, 100, 146, 205, 280, 370].forEach((o, i) => {
   const c = ridge.map(([x, y]) => [x, y + o * (g.wide ? u * .85 : u) * (1 + .12 * Math.sin(x * .02 + i)) + Math.sin(x * .07 + i * 2) * 2.5 * u]);
   s += fillP(pts(c) + `L${F(w + 8)} ${F(h + 8)}L-8 ${F(h + 8)}Z`, tone[i]);
   hl += pts(c);
  });
  s += hair(hl, .1, .8);
  [[12, .5, C.a4], [28, .32, C.a5], [50, .2, C.a5]].forEach(([o, op, col]) => { s += fillP(pts(ridge) + pts(ridge.slice().reverse().map(([x, y]) => [x, y + o * u])).replace('M', 'L') + 'Z', col, `opacity="${op}"`); });
  s += K.rims(ridge, sun, u, { reach: sun.r * 5 }) + strokeP(pts(ridge.filter(([x]) => Math.abs(x - sun.x) < sun.r * 1.3)), C.a1, 1.4 * Math.max(.8, u), 'stroke-opacity=".9"');
  let ht = '';
  for (let i = 0; i < (g.wide ? 120 : 70); i += 1) { const x = R() * w, y = g.top[1] + 20 * u + R() * (h - g.top[1]), l = (3 + R() * 9) * u; ht += line(x, y, x - l * .5, y + l); }
  return s + hair(ht, .1, .8);
 }
 function fuPath(g) {
  const { path, wd } = g;
  const off = (sg) => path.map((q, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, d = sg * wd(q[1]) / 2; return [q[0] - dy / l * d, q[1] + dx / l * d]; });
  const A = off(1), B = off(-1), M = path.map((q, i) => [lerp(A[i][0], B[i][0], .5), lerp(A[i][1], B[i][1], .5)]);
  return fillP(pts(A.concat(B.slice().reverse()), true), '#2a3548') + fillP(pts(B.concat(M.slice().reverse()), true), '#232d3f', 'opacity=".8"') + hair(pts(A) + pts(B), .3, .9)
   + strokeP(pts(path), '#fff', .7, `stroke-opacity=".2" stroke-dasharray="${F(5 * g.u)} ${F(7 * g.u)}"`) + strokeP(pts(A.slice(0, Math.round(path.length * .3))), C.a2, 1.1, 'stroke-opacity=".6"');
 }
 function fuRocks(g) {
  const { R, u, w, h } = g;
  let s = '';
  for (let i = 0; i < (g.wide ? 26 : 15); i += 1) {
   const y = g.top[1] + 22 * u + Math.pow(R(), .8) * (h * .66 - g.top[1]), x = R() * w;
   if (g.path.some((q) => Math.hypot(q[0] - x, q[1] - y) < g.wd(q[1]) * .9 + 12 * u)) continue;
   const r = (4 + R() * 7) * (.5 + (y - g.top[1]) / (h - g.top[1]) * 1.6) * u * (g.wide ? 1.4 : 1), p = [];
   for (let j = 0; j < 7; j += 1) { const a = j / 7 * 6.283 + R() * .5; p.push([x + Math.cos(a) * r * (.8 + R() * .4), y + Math.sin(a) * r * .62]); }
   s += fillP(pts(p.map(([a, b]) => [a + r * .3, b + r * .5]), true), INK, 'opacity=".55"') + fillP(pts(p, true), '#1b2431') + litEdges(p, 0, -1, .4, .9);
  }
  [.2, .45, .66].forEach((t, i) => { const q = g.path[Math.round(t * (g.path.length - 1))], r = (4 + t * 9) * u * (g.wide ? 1.7 : 1), x = q[0] + (i % 2 ? 1 : -1) * (g.wd(q[1]) / 2 + 6 * u * (g.wide ? 1.7 : 1)), y = q[1]; for (let j = 0; j < 3; j += 1) s += ell(x + 1, y - j * r * .55 + 1, r * (1 - j * .26), r * .36, INK, 'opacity=".5"') + ell(x, y - j * r * .55, r * (1 - j * .26), r * .36, j ? '#2a3548' : '#222c3c') + hair(`M${F(x - r * (1 - j * .26))} ${F(y - j * r * .55)}A${F(r * (1 - j * .26))} ${F(r * .36)} 0 0 1 ${F(x + r * (1 - j * .26))} ${F(y - j * r * .55)}`, .5, .8); });
  return s;
 }
 function fuPick(g) {
  const { w, h, u, wide, R } = g;
  const cx = wide ? w * .81 : w * .44, cy = wide ? h * .8 : h * .795, k = wide ? u * .9 : u * 1.05;
  const T = (x, y) => [cx + x * k, cy + y * k], P = (a) => a.map(([x, y]) => T(x, y));
  const rk = [];
  for (let i = 0; i <= 26; i += 1) { const a = Math.PI + i / 26 * Math.PI; rk.push(T(Math.cos(a) * 158, 40 + Math.sin(a) * (50 + 8 * Math.sin(i * 1.7)) + (R() - .5) * 3)); }
  let s = fillP(pts(rk.map(([x, y]) => [x + 8 * k, y + 8 * k])) + `L${F(cx + 170 * k)} ${F(cy + 90 * k)}L${F(cx - 160 * k)} ${F(cy + 90 * k)}Z`, INK, 'opacity=".6"')
   + fillP(pts(rk) + `L${F(cx + 166 * k)} ${F(cy + 90 * k)}L${F(cx - 166 * k)} ${F(cy + 90 * k)}Z`, '#121923')
   + fillP(pts(rk) + pts(rk.slice().reverse().map(([x, y]) => [x, y + 9 * k])).replace('M', 'L') + 'Z', '#1f2938')
   + hair(pts(rk), .75, 1.3) + strokeP(pts(rk.slice(14, 24)), C.a2, 1.3, 'stroke-opacity=".6"')
   + hair(pts([T(-120, 30), T(-60, 22), T(10, 26), T(90, 20), T(140, 30)]) + pts([T(-100, 52), T(-20, 46), T(60, 50)]), .1, .9);
  const dk = (a) => fillP(pts(P(a), true), '#07090d'), rm = (a, op) => hair(pts(P(a)), op, 1.4);
  /* the head: a heavy curved crescent on its socket, with a stump of shaft still in it, splintered */
  const q = (c, t) => { const m = 1 - t, a_ = T(-52, -86), b_ = T(c, -46), e = T(-52, -4); return [m * m * a_[0] + 2 * m * t * b_[0] + t * t * e[0], m * m * a_[1] + 2 * m * t * b_[1] + t * t * e[1]]; };
  const arc = (c, t0, t1) => { const o = []; for (let i = 0; i <= 10; i += 1) o.push(q(c, t0 + (t1 - t0) * i / 10)); return pts(o); };
  s += fillP(arc(-130, 0, 1) + arc(-72, 1, 0).replace('M', 'L') + 'Z', '#07090d') + fillP(arc(-130, 0, 1) + arc(-112, 1, 0).replace('M', 'L') + 'Z', '#1d2735')
   + hair(arc(-130, 0, 1), .85, 1.5) + strokeP(arc(-130, 0, .42), C.a1, 1.6, 'stroke-opacity=".9"') + hair(arc(-72, .1, .9), .2, 1);
  s += dk([[-82, -54], [-56, -56], [-12, -47], [-6, -43], [-12, -40], [-5, -36], [-11, -34], [-56, -33], [-82, -35]]) + rm([[-82, -54], [-56, -56], [-12, -47]], .75);
  s += dk([[12, -47], [60, -44], [136, -38], [146, -32], [138, -26], [60, -31], [12, -33], [19, -38]]) + rm([[12, -47], [60, -44], [136, -38], [146, -32]], .7);
  s += strokeP(pts(P([[-12, -47], [-6, -43], [-12, -40], [-5, -36], [-11, -34]])) + pts(P([[12, -47], [19, -38], [12, -33]])), C.a2, 1.1, 'stroke-opacity=".9"');
  return s;
 }
 S.register('firstup', {
  build(w, h) {
   const g = fuGeo(w, h), { u, wide, R } = g;
   const sr = wide ? Math.min(w * .198, h * .35) : w * .33, sx = (wide ? .72 : .6) * w, hyS = ptAt(g.ridge, sx)[1], sy = hyS - sr * .22;
   const sun = { x: sx, y: sy, r: sr }; g.sun = sun;
   const L = [];
   L.push({ cls: 'sky', inner: K.skyBands(w, hyS * 1.5, [1.5, 1.25, 1.05, .95, .85, .8, .8]) + K.stars(R, w, hyS * 1.3, Math.round(60 * Math.min(2, w / 390)), { x: sx, y: sy, r: sr * 1.6 }, u) });
   L.push({ cls: 'sun', inner: K.glow(sx, sy, sr, .95, wide ? 3 : 2) + K.streaks(R, w, hyS, sx, sr, u, 6, w * .9) + K.sunDiscs(sx, sy, sr, u) });
   L.push({ cls: 'birds', inner: K.birds([[sx - sr * .5, sy - sr * .35, 1], [sx - sr * .25, sy - sr * .58, 0], [sx + sr * .3, sy - sr * .6, 1], [sx + sr * .6, sy - sr * .3, 0], [sx - sr * .72, sy - sr * .1, 0]], u * (wide ? 1.5 : 1), '#0b0e13') });
   const rl = ptAt(g.ridge, w * .12)[1], fa = K.ridge(w, rl - (wide ? 70 : 46) * u, (wide ? 50 : 34) * u, 31, { sharp: .75, rough: .06 }), fb = K.ridge(w, rl - 16 * u, (wide ? 34 : 22) * u, 64, { sharp: .45, rough: .05 });
   L.push({ cls: 'far', inner: K.fillRidge(fa, h, '#1b2432') + K.rims(fa, sun, u, { reach: sr * 4 }) + K.fillRidge(fb, h, '#10151d') + K.rims(fb, sun, u, { reach: sr * 4 }) });
   L.push({ cls: 'slope', inner: fuSlope(g) + fuPath(g) + fuRocks(g) });
   let shd = '', fs = '';
   fuFollowers(g).forEach((f, i) => {
    shd += fillP(pts([[f.x - .08 * f.H, f.y], [f.x + .1 * f.H, f.y], [f.x + .5 * f.H, f.y + 1.1 * f.H], [f.x + .1 * f.H, f.y + 1.1 * f.H]], true), INK, 'opacity=".5"');
    const o = { side: f.side, up: .03 + (i % 2) * .03, tilt: f.side * .02 }, y = f.y - .6 * u;
    fs += `<g class="fol"><g opacity=".3" transform="translate(0 ${F(-.018 * f.H - .5)})">${climber(f.x, y, f.H, '#8d98aa', o)}</g>`
     + `<g class="rim" data-r="${f.rim}" opacity="${f.rim}" transform="translate(${F(f.dir * -.012 * f.H)} ${F(-.026 * f.H - .6)})">${climber(f.x, y, f.H, C.a1, o)}</g>${climber(f.x, y, f.H, '#090c11', o)}</g>`;
   });
   L.push({ cls: 'shade', inner: shd });
   L.push({ cls: 'line', inner: fs });
   /* the leader on the crest: a dark figure with an amber rim, one foot up on a stone, the staff planted */
   const lx = g.lx, ly = g.top[1] + 2 * u, LH = (wide ? 1.9 : 1) * u * 40, lb = ly - 5 * u;
   L.push({ cls: 'leader', inner: fillP(pts([[lx - 14 * u, ly + 1], [lx - 9 * u, ly - 5 * u], [lx + 4 * u, ly - 6 * u], [lx + 10 * u, ly + 1]], true), '#090c11') + hair(pts([[lx - 9 * u, ly - 5 * u], [lx + 4 * u, ly - 6 * u]]), .7, 1)
    + ell(lx - 4 * u + .58 * LH, ly + 1, 6 * u, 1.8 * u, '#0a0d12') + hair(`M${F(lx - 4 * u + .52 * LH)} ${F(ly + 1)}Q${F(lx - 4 * u + .58 * LH)} ${F(ly - 2 * u)} ${F(lx - 4 * u + .65 * LH)} ${F(ly + 1)}`, .5, 1)
    + `<g class="lead"><g transform="translate(0 ${F(-.03 * LH)})">${leaderFig(lx - 4 * u, lb, LH, '#ffcf70')}</g>${leaderFig(lx - 4 * u, lb, LH, '#07090d')}</g>` });
   L.push({ cls: 'old', inner: fuPick(g) });
   return { layers: L };
  },
  enter(plate, d, ctx) {
   const u = ctx.wide ? 1.9 : 1, ez = 'cubic-bezier(.3,.1,.3,1)';
   ctx.anim(plate.querySelector('.lead'), [{ transform: `translate(${-24 * u}px, ${13 * u}px)`, offset: 0, easing: ez }, { transform: `translate(${-12 * u}px, ${6 * u}px)`, offset: .46, easing: ez }, { transform: 'translate(0px, 0px)', offset: .9 }, { transform: 'translate(0px, 0px)', offset: 1 }], { delay: d + 80, duration: 1200 });
   plate.querySelectorAll('.rim').forEach((r, i) => ctx.anim(r, [{ opacity: 0 }, { opacity: +r.dataset.r }], { delay: d + 1450 + i * 90, duration: 320 }));
   plate.querySelectorAll('.fol').forEach((f, i) => ctx.anim(f, [{ transform: 'translate(0px, 6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: d + 200 + i * 70, duration: 600 }));
   return d + 2400;
  },
 });
})(window.Scenes);
