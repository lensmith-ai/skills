/* Scene engine for the plates: every picture is a list of layers, back to front, drawn as inline SVG.
   Hard edges only: banded sky, stepped sun, layered hills with rim lines, hairline details, figures, shadows.
   Nothing here takes data from the page; all markup is built from numbers. */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  /* Day paint. The page (theme.js) sets data-paint="day" on the html element when the light theme is on. The engine reads that
     attribute EVERY time it builds a picture (isDay() below, never stored in a constant) and caches nothing across the two paints, so a
     caller can set or remove the attribute and rebuild. With the attribute absent every function here returns exactly what it always did.
     Day paint = the same scenes in day colours: sky, glow and sun have their own ramps below; every other colour a scene writes (about
     400 literals) passes through dayColor() when the SVG is parsed: night greys and blues become warm taupe in the same order (far
     lightest), warm shadow browns become pale lit tints, white and pale line work becomes ink, and the bright ambers stay. A scene
     whose colours the map gets wrong is corrected in DAY_TUNE (per scene, keyed by figure id), applied by plate(). */
  const isDay = () => typeof document !== 'undefined' && document.documentElement.getAttribute('data-paint') === 'day';
  const INK = '#2a2117';
  const DAY_PAPER = '#f5efe3';
  const DAY_SKY = ['#eee7d6', '#f0e8d4', '#f2e8d1', '#f4e8cd', '#f5e7c8', '#f6e6c2', '#f7e4ba'];
  const DAY_RING = ['#f4ead4', '#f5e8ce', '#f5e5c6', '#f6e2be', '#f6dfb5', '#f7dbab'];
  const DAY_SUN = ['#f1b958', '#f5ab35', '#f9a626', '#ffa010']; // outer disc to core
  const DAY_CLOUD = ['#fbf4e2', '#f8efda', '#f0bd62', '#e8cf9c']; // near lens, far lens, near underside, far underside
  const DAY_NATIVE = new Set([DAY_PAPER, ...DAY_SKY, ...DAY_RING, ...DAY_SUN, ...DAY_CLOUD, INK]);
  /* ---------- your own colours (a palette) ----------
     A scene, a page or one plate() call may give named colours for night and day (see checkPalette). While a plate is built, ACTIVE holds the
     palette in use and the set of colours the day map must leave alone; plate() sets it and puts the old value back, so nothing leaks from
     one scene to the next. With no palette every function below returns what it always did. */
  let ACTIVE = null;
  const pal = () => (ACTIVE && ACTIVE.p ? ACTIVE.p[isDay() ? 'day' : 'night'] : null);
  const hexRgb = (h) => { const t = h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h; return [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16)); };
  const rgbHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  /* the colour t of the way from a to b (hex in, hex out); the result is one the day map leaves alone */
  const mix = (a, b, t) => {
    const x = hexRgb(a), y = hexRgb(b), c = rgbHex(x.map((v, i) => v + (y[i] - v) * t));
    if (ACTIVE) ACTIVE.native.add(c);
    return c;
  };
  const C = {
    get ground() { const p = pal(); return p ? p.ground : isDay() ? DAY_PAPER : '#0b0e13'; },
    get n1() { const p = pal(); return p ? p.n1 : '#0e131b'; }, get n2() { const p = pal(); return p ? p.n2 : '#131a25'; }, get n3() { const p = pal(); return p ? p.n3 : '#1a2331'; },
    get a1() { const p = pal(); return p ? p.a1 : '#ffb020'; }, get a2() { const p = pal(); return p ? p.a2 : '#e0901a'; }, get a3() { const p = pal(); return p ? p.a3 : '#a8650f'; },
    get a4() { const p = pal(); return p ? p.a4 : '#5c3a12'; }, get a5() { const p = pal(); return p ? p.a5 : '#2a1c0c'; },
  };
  const LINE = () => { const p = pal(); return p ? p.line : '#fff'; };
  let uid = 0;
  const F = (n) => Math.round(n * 10) / 10;
  function rnd(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const unit = (w, h) => Math.max(.34, Math.min(1.5, Math.min(w / 390, h / 490)));

  /* ---------- tiny markup helpers ---------- */
  const rect = (x, y, w, h, fill, ex = '') => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" fill="${fill}" ${ex}/>`;
  const circ = (x, y, r, fill, ex = '') => `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" fill="${fill}" ${ex}/>`;
  const ell = (x, y, rx, ry, fill, ex = '') => `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(rx)}" ry="${F(ry)}" fill="${fill}" ${ex}/>`;
  const fillP = (d, fill, ex = '') => `<path d="${d}" fill="${fill}" ${ex}/>`;
  const strokeP = (d, stroke, sw, ex = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${F(sw * 100) / 100}" ${ex}/>`;
  const pts = (a, close) => 'M' + a.map((p) => F(p[0]) + ' ' + F(p[1])).join('L') + (close ? 'Z' : '');
  const lerp = (a, b, t) => a + (b - a) * t;
  const wrapSvg = (w, h, inner, cls) => `<svg xmlns="${NS}" viewBox="0 0 ${F(w)} ${F(h)}" preserveAspectRatio="xMidYMid slice" class="ly" aria-hidden="true" focusable="false">${inner}</svg>`;

  /* ---------- sky, sun, glow ---------- */
  const NIGHT = ['#0b0e13', '#0c1016', '#0e131b', '#10161f', '#131a25', '#161e2b', '#1a2331'];
  function skyBands(w, hy, weights) {
    const tot = weights.reduce((a, b) => a + b, 0);
    let y = 0, s = '';
    const p = pal();
    (p ? p.bands : isDay() ? DAY_SKY : NIGHT).forEach((c, i) => {
      const hh = hy * weights[i] / tot;
      if (i >= 5 && ACTIVE && ACTIVE.lights) ACTIVE.lights.push({ top: y, bottom: y + hh, colour: c });   // the low sky, for the same check as the sun
      s += rect(0, y, w, hh + 1, c);
      y += hh;
    });
    return s;
  }
  const NIGHT_RING = ['#14100b', '#19130a', '#1f160b', '#281b0c', '#33230d', '#432d10'];
  const RING_K = [3.3, 2.75, 2.3, 1.9, 1.55, 1.25];
  const GLOW_A = [.05, .06, .07, .09, .11, .14];
  function glow(cx, cy, r, squash, from) {
    let s = '';
    const p = pal();
    /* with a palette the rings are thin washes of the light colour, so each step blends with whatever sky is behind it and the outer edge is soft */
    if (p) { for (let i = from || 0; i < GLOW_A.length; i += 1) s += ell(cx, cy, r * RING_K[i], r * RING_K[i] * squash, p.light, `opacity="${GLOW_A[i]}"`); return s; }
    const RING = isDay() ? DAY_RING : NIGHT_RING;
    for (let i = from || 0; i < RING.length; i += 1) s += ell(cx, cy, r * RING_K[i], r * RING_K[i] * squash, RING[i]);
    return s;
  }
  function sunDiscs(cx, cy, r, u, rings) {
    const p = pal();
    const D = p ? p.discs : isDay() ? DAY_SUN : [C.a4, C.a3, C.a2, C.a1];
    lightAt(cx, cy, r, D[1], 'sun');
    let s = circ(cx, cy, r, D[0]) + circ(cx, cy, r * .78, D[1]) + circ(cx, cy, r * .62, D[2]) + circ(cx, cy, r * .46, D[3]);
    if (rings !== false) {
      s += `<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 1.13)}" fill="none" stroke="${p ? p.halo : C.a2}" stroke-opacity=".55" stroke-width="${F(.9 * u)}"/>`;
      s += `<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 1.3)}" fill="none" stroke="${LINE()}" stroke-opacity=".16" stroke-width="${F(.8 * u)}" stroke-dasharray="${F(2 * u)} ${F(5 * u)}"/>`;
    }
    return s;
  }
  /* where the sun or moon is, for the check that nothing thin and pale stands in front of it (tools/check-scene.js). It draws nothing. */
  const lightAt = (x, y, r, colour, kind) => { if (ACTIVE && ACTIVE.lights) ACTIVE.lights.push({ x, y, r, colour, kind }); };
  /* a moon, for a night that is night: a pale disc with a small halo and three flat marks. No rings, unlike sunDiscs. */
  function moon(cx, cy, r) {
    const p = pal(), face = p ? p.light : isDay() ? DAY_PAPER : '#c9d2df', mark = p ? mix(p.light, p.sky, .16) : isDay() ? DAY_CLOUD[3] : '#b4bfcf';
    lightAt(cx, cy, r, face);
    return circ(cx, cy, r * 1.9, face, 'opacity=".06"') + circ(cx, cy, r * 1.4, face, 'opacity=".1"') + circ(cx, cy, r, face)
      + circ(cx - r * .32, cy - r * .2, r * .24, mark) + circ(cx + r * .3, cy + r * .12, r * .16, mark) + circ(cx - r * .05, cy + r * .46, r * .12, mark);
  }
  /* a heap cloud: x, y is the left end of its flat base. A low rounded bar carries two or three wide domes that overlap far, the biggest off
     centre, so no notch is deep; the lower half of the bar is a second tone. The seed picks the side of the big dome, the sizes and whether there
     is a small third one. By day it is near the light colour; at night it is only a little paler than the sky, never white. */
  function cloud(x, y, width, seed) {
    const R = rnd(seed), p = pal(), day = isDay();
    const body = p ? (day ? mix(p.light, p.horizon, .15) : mix(p.sky, p.horizon, .55)) : day ? DAY_CLOUD[0] : '#1a2331';
    const under = p ? mix(body, p.sky, day ? .2 : .3) : day ? DAY_CLOUD[1] : '#161e2b';
    R();   // the first number is much alike for small seeds
    const flip = R() < .5, b = width * (.06 + R() * .02), base = y - b;
    const vary = (v, by) => v * (1 - by + R() * 2 * by);
    // a dome as [centre, half width, height] in shares of the width, measured for the big dome left of the middle
    const two = R() < .3, big = [0, vary(two ? .31 : .26, .1), vary(.2, .22)], side = [0, vary(two ? .24 : .21, .12), vary(.12, .25)], tail = [0, vary(.16, .15), vary(.095, .25)];
    big[0] = two ? big[1] + .03 + R() * .08 : .38 + R() * .11; side[0] = .97 - side[1]; tail[0] = .03 + tail[1];
    const domes = two ? [big, side] : [tail, big, side];
    let s = '';
    domes.forEach(([c, rx, ry]) => {
      const cx = x + width * (flip ? 1 - c : c);
      s += fillP(`M${F(cx - width * rx)} ${F(base)}A${F(width * rx)} ${F(width * ry)} 0 0 1 ${F(cx + width * rx)} ${F(base)}Z`, body);
    });
    s += fillP(`M${F(x + b)} ${F(y)}A${F(b)} ${F(b)} 0 0 1 ${F(x + b)} ${F(y - 2 * b)}H${F(x + width - b)}A${F(b)} ${F(b)} 0 0 1 ${F(x + width - b)} ${F(y)}Z`, body);
    return s + fillP(`M${F(x)} ${F(base)}H${F(x + width)}A${F(b)} ${F(b)} 0 0 1 ${F(x + width - b)} ${F(y)}H${F(x + b)}A${F(b)} ${F(b)} 0 0 1 ${F(x)} ${F(base)}Z`, under);
  }
  /* long flat clouds lit from below by the sun */
  function streaks(R, w, hy, sx, sr, u, n, spread) {
    let s = '';
    const day = isDay(), p = pal();
    for (let i = 0; i < n; i += 1) {
      const y = hy - sr * (.12 + R() * 1.25);
      const len = (46 + R() * 120) * u;
      const x = sx + (R() - .35) * spread - len / 2;
      const hh = (2 + R() * 3) * u;
      const near = Math.abs(x + len / 2 - sx) < sr * 2.2;
      s += rect(x, y, len, hh, p ? p.clouds[near ? 0 : 1] : day ? DAY_CLOUD[near ? 0 : 1] : near ? C.a4 : C.a5, `rx="${F(hh / 2)}" opacity="${F(.55 + R() * .4)}"`);
      s += rect(x + len * .12, y + hh * .8, len * .6, Math.max(.7, hh * .3), p ? p.clouds[near ? 2 : 3] : day ? DAY_CLOUD[near ? 2 : 3] : near ? C.a3 : C.a4, `rx=".5" opacity=".55"`);
    }
    return s;
  }
  function stars(R, w, hy, n, avoid, u) {
    let d = '', dots = '';
    for (let i = 0; i < n; i += 1) {
      const x = R() * w, y = R() * hy * .78;
      if (avoid && Math.hypot(x - avoid.x, y - avoid.y) < avoid.r) continue;
      if (R() < .42) { dots += circ(x, y, (.6 + R() * .6) * u, LINE(), `opacity="${F(.45 + R() * .4)}"`); continue; }
      const s = (1.4 + R() * 2.3) * u;
      d += `M${F(x - s)} ${F(y)}H${F(x + s)}M${F(x)} ${F(y - s)}V${F(y + s)}`;
    }
    if (isDay()) return ''; // no stars by day; the loop above still ran, so the random numbers every later layer draws are the same in both paints
    return strokeP(d, LINE(), .7 * Math.max(.8, u), 'stroke-opacity=".62"') + dots;
  }
  function birds(list, u, stroke) {
    let d = '';
    list.forEach(([x, y, k]) => {
      const s = (5 + (k || 0) * 3) * u;
      d += `M${F(x - s)} ${F(y - s * .5)}Q${F(x - s * .45)} ${F(y - s * .85)} ${F(x)} ${F(y)}Q${F(x + s * .45)} ${F(y - s * .85)} ${F(x + s)} ${F(y - s * .5)}`;
    });
    if (!stroke && pal()) return strokeP(d, LINE(), .9 * Math.max(.8, u), 'stroke-linecap="round" stroke-opacity=".7"');
    return strokeP(d, stroke || 'rgba(255,255,255,.7)', .9 * Math.max(.8, u), 'stroke-linecap="round"');
  }

  /* ---------- ridges ---------- */
  function ridge(w, base, amp, seed, o) {
    o = o || {};
    const R = rnd(seed);
    const k = [1 + Math.floor(R() * 2), 2 + R() * 2, 5 + R() * 4];
    const ph = [R() * 6.283, R() * 6.283, R() * 6.283];
    const out = [];
    const step = o.step || 5;
    for (let x = -step; x <= w + step; x += step) {
      const t = x / w;
      let a = Math.sin(6.283 * k[0] * t + ph[0]);
      let b = Math.sin(6.283 * k[1] * t + ph[1]);
      let c = Math.sin(6.283 * k[2] * t + ph[2]);
      if (o.sharp) { a = lerp(a, 1 - 2 * Math.abs(Math.sin(3.1416 * k[0] * t + ph[0])), o.sharp); b = lerp(b, 1 - 2 * Math.abs(Math.sin(3.1416 * k[1] * t + ph[1])), o.sharp); }
      let v = .6 * a + .3 * b + (o.rough || .08) * c;
      if (o.slope) v += o.slope * (t - .5) * 2;
      out.push([x, base - amp * v + (o.dip ? o.dip.d * Math.exp(-Math.pow((x - o.dip.x) / o.dip.w, 2)) : 0)]);
    }
    return out;
  }
  const fillRidge = (p, bottom, fill) => fillP(pts(p) + `L${F(p[p.length - 1][0])} ${F(bottom)}L${F(p[0][0])} ${F(bottom)}Z`, fill);
  /* rim line on the side that faces the sun: runs of segments whose normal points at it */
  function rims(p, sun, u, o) {
    o = o || {};
    let pale = '', warm = '', pRun = [], wRun = [];
    const flush = () => {
      if (pRun.length > 1) pale += pts(pRun);
      if (wRun.length > 1) warm += pts(wRun);
      pRun = []; wRun = [];
    };
    for (let i = 0; i < p.length - 1; i += 1) {
      const [x0, y0] = p[i], [x1, y1] = p[i + 1];
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
      const nx = dy / len, ny = -dx / len;
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const sx = sun.x - mx, sy = sun.y - my, sl = Math.hypot(sx, sy) || 1;
      const dot = (nx * sx + ny * sy) / sl;
      const isPale = dot > .1;
      const isWarm = dot > .5 && sl < (o.reach || sun.r * 3.4);
      if (isPale) { if (!pRun.length) pRun.push([x0, y0]); pRun.push([x1, y1]); } else if (pRun.length) { pale += pts(pRun); pRun = []; }
      if (isWarm) { if (!wRun.length) wRun.push([x0, y0]); wRun.push([x1, y1]); } else if (wRun.length) { warm += pts(wRun); wRun = []; }
    }
    flush();
    const pc = pal();
    return strokeP(pale, LINE(), Math.max(.8, u), 'stroke-opacity=".22"') + (warm ? strokeP(warm, pc ? pc.light : C.a2, 1.2 * Math.max(.8, u), 'stroke-opacity=".75"') : '');
  }
  /* hairline strata under a ridge, parallel to it */
  function strata(p, offsets, u, op) {
    let s = '';
    offsets.forEach((o) => { s += strokeP(pts(p.map(([x, y]) => [x, y + o * u])), LINE(), .7, `stroke-opacity="${op || .07}"`); });
    return s;
  }
  function pylon(x, yb, H, stroke, op) {
    const b = H * .17, t = H * .035;
    let d = `M${F(x - b)} ${F(yb)}L${F(x - t)} ${F(yb - H)}M${F(x + b)} ${F(yb)}L${F(x + t)} ${F(yb - H)}`;
    const lv = [0, .22, .46, .7, .92];
    const half = (l) => lerp(b, t, l);
    lv.forEach((l, i) => {
      d += `M${F(x - half(l))} ${F(yb - H * l)}H${F(x + half(l))}`;
      if (i < lv.length - 1) {
        const n = lv[i + 1];
        d += `M${F(x - half(l))} ${F(yb - H * l)}L${F(x + half(n))} ${F(yb - H * n)}M${F(x + half(l))} ${F(yb - H * l)}L${F(x - half(n))} ${F(yb - H * n)}`;
      }
    });
    d += `M${F(x - H * .26)} ${F(yb - H * .8)}H${F(x + H * .26)}M${F(x - H * .17)} ${F(yb - H * .62)}H${F(x + H * .17)}`;
    return strokeP(d, stroke || LINE(), Math.max(.6, H * .012 + .4), `stroke-opacity="${op || .6}"`);
  }
  function wire(x1, y1, x2, y2, sag, stroke, op) {
    return strokeP(`M${F(x1)} ${F(y1)}Q${F((x1 + x2) / 2)} ${F((y1 + y2) / 2 + sag)} ${F(x2)} ${F(y2)}`, stroke || LINE(), .7, `stroke-opacity="${op || .4}"`);
  }

  /* ---------- figures: pill body, dot head, legs; long thin shadow ---------- */
  function figDark(x, y, H) {
    const r = H * .085, sw = Math.max(.45, H * .022);
    const st = `stroke="${LINE()}" stroke-opacity=".34" stroke-width="${F(sw * 100) / 100}"`;
    if (H < 9) {
      return rect(x - H * .15, y - H * .82, H * .3, H * .82, C.n3, `rx="${F(H * .14)}" ${st}`) + circ(x, y - H + r, r, C.n3, st);
    }
    return circ(x, y - H + r, r, C.n3, st)
      + rect(x - H * .14, y - H * .8, H * .28, H * .46, C.n3, `rx="${F(H * .14)}" ${st}`)
      + rect(x - H * .125, y - H * .36, H * .1, H * .36, C.n3, `rx="${F(H * .04)}" ${st}`)
      + rect(x + H * .025, y - H * .36, H * .1, H * .36, C.n3, `rx="${F(H * .04)}" ${st}`);
  }
  function figLit(x, y, H, sunSide) {
    const r = H * .085, side = sunSide;
    if (H < 9) {
      return rect(x - H * .15, y - H * .82, H * .3, H * .82, C.a1, `rx="${F(H * .14)}"`) + circ(x, y - H + r, r, C.a1);
    }
    const bx = x - H * .14, bw = H * .28;
    const litW = H * .19, litX = side < 0 ? bx : bx + bw - litW;
    return circ(x, y - H + r, r, C.a1)
      + rect(bx, y - H * .8, bw, H * .46, C.a3, `rx="${F(H * .14)}"`)
      + rect(litX, y - H * .8, litW, H * .46, C.a1, `rx="${F(H * .095)}"`)
      + rect(x - H * .125, y - H * .36, H * .1, H * .36, C.a3, `rx="${F(H * .04)}"`)
      + rect(x + H * .025, y - H * .36, H * .1, H * .36, C.a3, `rx="${F(H * .04)}"`);
  }
  function shadow(x, y, H, dx, dy, k, color, op) {
    const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    const len = H * k, wd = Math.max(.7, H * .15);
    const px = -uy * wd, py = ux * wd;
    const p = pal();
    return fillP(`M${F(x + px)} ${F(y + py)}L${F(x + ux * len)} ${F(y + uy * len)}L${F(x - px)} ${F(y - py)}Z`, color || (p ? p.ink : '#05070a'), `opacity="${op || .55}"`);
  }

  /* ---------- PLATE 1: reach (low eye level, huge sun at the left edge, a crowd on a plain) ---------- */
  function reach(w, h) {
    if (w >= 760 && w > h * 1.15) return reachLandscape(w, h);
    const wide = w > h * 1.15;
    const u = unit(w, h), R = rnd(21);
    const hy = h * (wide ? .46 : .43), front = h * (wide ? .86 : .87);
    const sr = Math.min(w * (wide ? .27 : .31), h * .38), sx = w * .012, sy = hy - sr * .2;
    const sun = { x: sx, y: sy, r: sr };
    const L = [];
    L.push({ cls: 'sky', inner: skyBands(w, hy * 1.02, [1.7, 1.35, 1.1, .95, .85, .8, .75]) + stars(R, w, hy, Math.round(30 * Math.min(2, w / 390)), { x: sx, y: sy, r: sr * 2 }, u) + birds([[w * .62, hy * .36, 0], [w * .68, hy * .3, 1], [w * .73, hy * .4, 0], [w * .8, hy * .26, 0], [w * .9, hy * .2, 1]], u) });
    L.push({ cls: 'sun', inner: glow(sx, sy + sr * .08, sr, .8) + streaks(R, w, hy, sx, sr, u, 8, w * .75) + sunDiscs(sx, sy, sr, u) });
    const far = ridge(w, hy - 4 * u, 27 * u, 33, { sharp: .3, rough: .05 });
    const far2 = ridge(w, hy + 1 * u, 13 * u, 44, { rough: .05 });
    const mid = ridge(w, hy + 6 * u, 7 * u, 58, { rough: .04 });
    const gnd = ridge(w, hy + 12 * u, 3 * u, 17, { rough: .05 });
    let land = fillRidge(far, h, C.n3) + rims(far, sun, u, { reach: sr * 3.6 }) + strata(far, [7, 14, 21], u, .06);
    const py = [[.58, 30], [.72, 22], [.86, 15], [.96, 10]].map(([fx, hh]) => [fx * w, hh * u]);
    py.forEach(([x, hh], i) => {
      const yb = far[Math.min(far.length - 1, Math.round((x / w) * (far.length - 1)))][1] + 2 * u;
      land += pylon(x, yb, hh * 1.7, '#fff', .55);
      if (i < py.length - 1) {
        const [x2, h2] = py[i + 1];
        const yb2 = far[Math.min(far.length - 1, Math.round((x2 / w) * (far.length - 1)))][1] + 2 * u;
        land += wire(x + hh * .42, yb - hh * 1.4, x2 - h2 * .42, yb2 - h2 * 1.4, 3 * u);
      }
    });
    land += fillRidge(far2, h, '#161e2b') + rims(far2, sun, u, { reach: sr * 3.5 }) + strata(far2, [6, 12], u, .05);
    land += fillRidge(mid, h, C.n2) + rims(mid, sun, u, { reach: sr * 3.4 });
    land += fillRidge(gnd, h, C.n1) + rims(gnd, sun, u, { reach: sr * 3.2 });
    let cl = '';
    const NR = 13;
    for (let k = 1; k <= NR; k += 1) {
      const s = Math.pow(k / NR, 1.7), y = hy + 14 * u + (h - hy - 14 * u) * s, ph = R() * 6;
      let d = `M0 ${F(y)}`;
      for (let x = 0; x <= w; x += w / 14) d += `L${F(x)} ${F(y + Math.sin(x / w * 6.283 * 1.5 + ph) * (1 + s * 3.4) * u)}`;
      cl += d;
    }
    land += strokeP(cl, '#fff', .7, 'stroke-opacity=".06"');
    L.push({ cls: 'land', inner: land });

    // three stepped bands of warmer ground, each ending in a curved edge that dissolves into hairlines
    const X = [.97, .77, .54], tone = [C.a5, '#3a260e', C.a4];
    const rowY = (k) => hy + 12 * u + (h - hy - 12 * u) * Math.pow(k / NR, 1.7);
    const edgeX = (X0, y) => w * Math.min(.9, X0 * (1 - .27 * Math.pow((y - hy) / (h - hy), 1.45)));
    const poolPath = (X0) => {
      const out = gnd.filter((p) => p[0] <= edgeX(X0, hy + 12 * u)).map((p) => [p[0], p[1]]);
      for (let i = 0; i <= 28; i += 1) { const y = lerp(hy + 12 * u, h, i / 28); out.push([edgeX(X0, y), y]); }
      out.push([0, h]);
      return pts(out, true);
    };
    X.forEach((X0, i) => {
      let inner = fillP(poolPath(X0), tone[i]);
      if (i === 2) {
        let cl2 = '', sc = '';
        for (let k = 1; k <= NR; k += 1) {
          const y = rowY(k), ex = edgeX(X0, y);
          cl2 += `M0 ${F(y)}L${F(ex - 3 * u)} ${F(y)}`;
          sc += `M${F(ex + 6 * u)} ${F(y)}H${F(ex + 28 * u * (1 + (k % 3) * .4))}`;
        }
        inner += strokeP(cl2, C.a2, .8, 'stroke-opacity=".4"') + strokeP(sc, C.a2, .8, `stroke-opacity=".3" stroke-dasharray="${F(9 * u)} ${F(6 * u)} ${F(3 * u)} ${F(7 * u)}"`);
      }
      L.push({ cls: 'pool pool' + (i + 1), inner });
    });

    // the crowd, in loose receding rows
    const rows = [14, 12, 10, 9, 8, 7, 6, 5];
    const yTop = hy + 16 * u;
    const fscale = wide ? 2.35 : Math.min(Math.max(u, .55), 1.15);
    let dark = '', shadows = '', lit = '';
    rows.forEach((n, j) => {
      const t = (j + .5) / rows.length, s = Math.pow(t, 1.5);
      const y = yTop + (front - yTop) * s;
      const H = (6 + 28 * ((y - hy) / (front - hy))) * fscale;
      const sp = (w * 1.0) / n;
      for (let i = 0; i < n; i += 1) {
        const x = (i + .5) * sp + (R() - .5) * sp * .55 + (j % 2 ? sp * .22 : -sp * .1);
        if (x < w * .02 || x > w * .985) continue;
                const isLit = x < edgeX(X[0], y) - 8 * u;
        dark += figDark(x, y, H);
        if (isLit) {
          shadows += shadow(x, y, H, x - sx, (y - hy) * .5, 3.1, '#05070a', .6);
          lit += `<g class="lf" data-x="${F(x / w * 1000) / 1000}">${figLit(x, y, H, -1)}</g>`;
        }
      }
    });
    L.push({ cls: 'crowd-sh', inner: shadows });
    L.push({ cls: 'crowd-dark', inner: dark });
    L.push({ cls: 'crowd-lit', inner: lit });
    return { layers: L, kind: 'reach' };
  }

  function reachLandscape(w, h) {
    const R = rnd(21), u = h / 540, hy = h * .437;
    const sx = w * .772, sy = h * .316, sr = h * .141;
    const sun = { x: sx, y: sy, r: sr };
    const sky = skyBands(w, hy + 5, [1.5, 1.2, 1.1, .98, .85, .76, .7])
      + stars(R, w, hy, 48, { x: sx, y: sy, r: sr * 1.52 }, u);
    const far = ridge(w, hy - 11 * u, 32 * u, 45, { step: 9, sharp: .32, rough: .07 });
    const near = ridge(w, hy + 8 * u, 14 * u, 58, { step: 9, rough: .04 });
    let land = fillRidge(far, h, '#303c4e') + strata(far, [7, 14], u, .11);
    land += fillRidge(near, h, '#262e3a') + rims(near, sun, u, { reach: sr * 2.1 });
    for (let i = 1; i < 10; i += 1) {
      const t = (i / 10) ** 1.4, y = lerp(hy + 15 * u, h, t);
      land += strokeP(`M0 ${F(y)}Q${F(w * .54)} ${F(y - h * .034 * (1 - t))} ${w} ${F(y + t * 18 * u)}`, '#d2cfbd', .8, 'stroke-opacity=".12"');
    }
    const patch = (f) => pts([[.55, .462], [.91, .464], [.95, .783], [.46, .732]].map(([x, y]) => [lerp(.72, x, f) * w, y * h]), true);
    const pool = fillP(patch(1), '#333235') + fillP(patch(.87), '#463720') + fillP(patch(.63), '#584021');
    let shadowMarks = '', figures = '', warm = '';
    [12, 11, 10, 9, 8, 7, 6, 5].forEach((n, j) => {
      const t = j / 7, y = h * lerp(.481, .747, t ** 1.45), edge = lerp(.551, .465, t);
      for (let i = 0; i < n; i += 1) {
        const x = w * lerp(edge, lerp(.938, .948, t), (i + .25 + R() * .53) / n), H = (8 + 17 * t) * u;
        const lit = x / w < lerp(.915, .854, t) && x / w > edge + .027;
        if (lit) {
          shadowMarks += shadow(x, y, H, x - sx, h * .24, 2.7, '#13141a', .77);
          warm += `<g class="lf" data-x="${F(x / w * 1000) / 1000}">${figLit(x, y, H, x < sx ? 1 : -1)}</g>`;
        } else figures += figDark(x, y, H);
      }
    });
    return { kind: 'reach', layers: [
      { cls: 'sky', inner: sky }, { cls: 'sun', inner: sunDiscs(sx, sy, sr, u) }, { cls: 'land', inner: land },
      { cls: 'pool pool1', inner: pool }, { cls: 'crowd-sh', inner: shadowMarks },
      { cls: 'crowd-dark', inner: figures }, { cls: 'crowd-lit', inner: warm },
    ] };
  }

  function shiftPainting(layers, names, dx, dy, sx = 1) {
    for (const layer of layers) if (names.includes(layer.cls)) {
      layer.inner = `<g transform="translate(${F(dx)} ${F(dy)}) scale(${sx} 1)">${layer.inner}</g>`;
    }
  }

  /* ---------- PLATE 2: story (high eye level down a valley, one winding road) ---------- */
  function roadModel(w, h, u, vx, hy, bottomW) {
    const yb = h * 1.0, yh = hy + 7 * u;
    const A = w * (w > h * 1.15 ? .17 : .3);
    const at = (s) => { // s: 1 at the bottom edge, 0 at the horizon
      const y = lerp(yh, yb, s);
      const ph = 1.25 * 6.283 * (Math.log(1.12) - Math.log(s + .12));
      const x = vx + A * Math.pow(s, .9) * Math.sin(ph + 2.55) + (w * .02) * s;
      if (w >= 760 && w > h * 1.15) return { x: x + w * .054 * Math.min(1, s * 2.4), y, w: Math.max(.9, bottomW * s) };
      return { x, y, w: Math.max(.9, bottomW * s) };
    };
    return { at, yb, yh };
  }
  function story(w, h) {
    const wide = w > h * 1.15;
    const u = unit(w, h), R = rnd(5);
    const hy = h * (wide ? .3 : .28), vx = w * (wide ? .64 : .47);
    const sr = Math.max(22, w * (wide ? .03 : .066) * Math.max(.75, u)), sx = w * (wide ? .86 : .74), sy = h * (wide ? .14 : .125);
    const sun = { x: sx, y: sy, r: sr };
    const L = [];
    L.push({ cls: 'sky', inner: skyBands(w, hy * 1.02, [1.5, 1.2, 1, .9, .85, .8, .8]) + stars(R, w, hy, Math.round(30 * Math.min(2, w / 390)), { x: sx, y: sy, r: sr * 3 }, u) + birds([[w * .22, hy * .5, 1], [w * .3, hy * .42, 0], [w * .16, hy * .64, 0], [w * .45, hy * .3, 0]], u) });
    L.push({ cls: 'sun', inner: glow(sx, sy + sr * .05, sr, .95, 3) + streaks(R, w, hy, sx, sr, u, 4, w * .6) + sunDiscs(sx, sy, sr, u) });
    const far = ridge(w, hy + 2 * u, 28 * u, 91, { sharp: .65, rough: .05 });
    const far2 = ridge(w, hy + 12 * u, 16 * u, 29, { sharp: .3, slope: .25, rough: .05 });
    let land = fillRidge(far, h, C.n3) + rims(far, sun, u, { reach: sr * 8 }) + strata(far, [8, 16, 24], u, .06);
    const p1 = w * .12, p2 = w * .27;
    const yb1 = far[Math.round(.12 * (far.length - 1))][1] + 3 * u, yb2 = far[Math.round(.27 * (far.length - 1))][1] + 3 * u;
    land += pylon(p1, yb1, 34 * u, '#fff', .55) + pylon(p2, yb2, 22 * u, '#fff', .45) + wire(p1 + 6 * u, yb1 - 28 * u, p2 - 4 * u, yb2 - 18 * u, 3 * u, '#fff', .38);
    land += fillRidge(far2, h, '#161e2b') + rims(far2, sun, u, { reach: sr * 8 });
    const apex = [vx, hy + 9 * u];
    const lRidge = [], rRidge = [];
    for (let i = 0; i <= 30; i += 1) {
      const t = i / 30;
      lRidge.push([lerp(apex[0] - 3 * u, -6, t), lerp(apex[1] - 2 * u, hy + h * .21, Math.pow(t, 1.35)) + Math.sin(t * 9 + 1) * 3.2 * u * t]);
      rRidge.push([lerp(apex[0] + 3 * u, w + 6, t), lerp(apex[1] - 2 * u, hy + h * .27, Math.pow(t, 1.3)) + Math.sin(t * 8 + 4) * 3.2 * u * t]);
    }
    const floorL = [apex[0] - (apex[0] + w * .3) * 1.0, h + 12], floorR = [apex[0] + (w - apex[0] + w * .3) * 1.0, h + 12];
    const lWall = pts(lRidge) + `L${F(-6)} ${F(h + 12)}L${F(floorL[0])} ${F(floorL[1])}L${F(apex[0])} ${F(apex[1])}Z`;
    land += fillP(lWall, '#1a2331');
    // warm light climbing the sun-facing wall, in hard steps under its ridge
    [[16, .5], [32, .32], [50, .2]].forEach(([o, op]) => {
      land += fillP(pts(lRidge) + pts(lRidge.slice().reverse().map(([x, y]) => [x, y + o * u])).replace('M', 'L') + 'Z', C.a4, `opacity="${op}"`);
    });
    land += fillP(pts(rRidge) + `L${F(w + 6)} ${F(h + 12)}L${F(floorR[0])} ${F(floorR[1])}L${F(apex[0])} ${F(apex[1])}Z`, '#0e131b');
    land += fillP(pts([apex, floorR, floorL], true), '#141c29');
    // terraces: alternating tone bands across the floor, converging
    const edgeAt = (y) => [lerp(apex[0], floorL[0], (y - apex[1]) / (h + 12 - apex[1])), lerp(apex[0], floorR[0], (y - apex[1]) / (h + 12 - apex[1]))];
    let terr = '';
    const NT = 14;
    for (let k = 0; k < NT; k += 1) {
      const y0 = lerp(apex[1], h + 12, Math.pow(k / NT, 1.9)), y1 = lerp(apex[1], h + 12, Math.pow((k + 1) / NT, 1.9));
      const [l0, r0] = edgeAt(y0), [l1, r1] = edgeAt(y1);
      if (k % 2 === 0) land += fillP(pts([[l0, y0], [r0, y0], [r1, y1], [l1, y1]], true), '#1c2635');
      terr += `M${F(l1)} ${F(y1)}L${F(r1)} ${F(y1)}`;
    }
    land += strokeP(terr, '#fff', .7, 'stroke-opacity=".08"');
    let fan = '';
    for (let i = -9; i <= 9; i += 1) fan += `M${F(apex[0] + i * .6)} ${F(apex[1])}L${F(w * (.5 + i * .17))} ${F(h + 12)}`;
    land += strokeP(fan, '#fff', .7, 'stroke-opacity=".05"');
    land += strokeP(pts(lRidge), C.a2, 1.3 * Math.max(.8, u), 'stroke-opacity=".85"');
    land += strokeP(pts(rRidge), '#fff', Math.max(.8, u), 'stroke-opacity=".22"');
    land += strata(lRidge, [10, 20, 30], u, .08) + strata(rRidge, [12, 26], u, .06);
    // trees along the valley floor, big at the front, tiny far off; a village near the end of the road
    const tree = (x, y, H, side) => {
      const wdt = H * .34;
      return fillP(`M${F(x)} ${F(y - H)}L${F(x + wdt)} ${F(y - H * .38)}L${F(x + wdt * .45)} ${F(y - H * .38)}L${F(x + wdt * .85)} ${F(y)}L${F(x - wdt * .85)} ${F(y)}L${F(x - wdt * .45)} ${F(y - H * .38)}L${F(x - wdt)} ${F(y - H * .38)}Z`, '#0b0e13')
        + strokeP(`M${F(x)} ${F(y - H)}L${F(x - wdt)} ${F(y - H * .38)}`, '#fff', .7, 'stroke-opacity=".28"');
    };
    for (let i = 0; i < 16; i += 1) {
      const sv = .1 + i * .058, y = lerp(apex[1], h, Math.pow(sv, 1.15));
      const [el_, er_] = edgeAt(y);
      const inL = lerp(el_, apex[0], .52 + (i % 3) * .06), inR = lerp(er_, apex[0], .55 + (i % 4) * .05);
      land += tree(inL, y, 30 * u * (.12 + sv), -1) + tree(inR, y + 2 * u, 26 * u * (.12 + sv), 1);
    }
    let vil = '';
    for (let i = 0; i < 7; i += 1) {
      const side = i % 2 ? 1 : -1, vx0 = apex[0] + side * (7 + i * 4.5) * u, vy0 = apex[1] + (4 + (i % 3) * 3) * u;
      vil += rect(vx0 - 2.2 * u, vy0 - 3.4 * u, 4.4 * u, 3.4 * u, '#0b0e13') + fillP(`M${F(vx0 - 2.8 * u)} ${F(vy0 - 3.4 * u)}L${F(vx0)} ${F(vy0 - 6 * u)}L${F(vx0 + 2.8 * u)} ${F(vy0 - 3.4 * u)}Z`, '#0b0e13') + rect(vx0 - .6 * u, vy0 - 2.6 * u, 1.2 * u, 1.3 * u, C.a1);
    }
    land += vil;
    // framing mounds at the bottom corners
    const mL = `M-6 ${F(h * .74)}Q${F(w * .09)} ${F(h * .8)} ${F(w * .13)} ${F(h + 12)}L-6 ${F(h + 12)}Z`;
    const mR = `M${F(w + 6)} ${F(h * .76)}Q${F(w * .93)} ${F(h * .83)} ${F(w * .9)} ${F(h + 12)}L${F(w + 6)} ${F(h + 12)}Z`;
    land += fillP(mL, C.ground) + fillP(mR, C.ground);
    land += strokeP(`M-6 ${F(h * .74)}Q${F(w * .09)} ${F(h * .8)} ${F(w * .13)} ${F(h + 12)}`, '#fff', Math.max(.8, u), 'stroke-opacity=".18"');
    L.push({ cls: 'land', inner: land });

    const bottomW = (wide ? 170 : 94) * u;
    const rd = roadModel(w, h, u, vx, hy, bottomW);
    const left = [], right = [], mid = [];
    for (let i = 0; i <= 90; i += 1) {
      const s = 1 - i / 90, p = rd.at(Math.max(.001, s));
      left.push([p.x - p.w / 2, p.y]); right.push([p.x + p.w / 2, p.y]); mid.push([p.x, p.y]);
    }
    const roadPoly = pts(left.concat(right.slice().reverse()), true);
    let road = fillP(roadPoly, '#3a2f20');
    road += strokeP(pts(left), '#fff', 1.4 * Math.max(.9, u), 'stroke-opacity=".8"') + strokeP(pts(right), '#fff', 1.4 * Math.max(.9, u), 'stroke-opacity=".8"');
    road += strokeP(pts(mid), C.a1, 1.6 * Math.max(.8, u), `stroke-opacity=".95" stroke-dasharray="${F(7 * u)} ${F(7 * u)}"`);
    L.push({ cls: 'road', inner: road });

    const marks = [[.8, -1], [.62, 1], [.46, -1], [.31, 1], [.19, -1]];
    let posts = '', lantern = '';
    marks.forEach(([s, side], i) => {
      const p = rd.at(s), sc = s;
      const px = p.x + side * (p.w / 2 + 7 * u * sc + 2), H = 46 * u * (.25 + sc * .9);
      if (i === 2) {
        const top = [px, p.y - H * 1.12];
        posts += strokeP(`M${F(px)} ${F(p.y)}V${F(top[1])}`, '#fff', 1.5 * Math.max(.8, u), 'stroke-opacity=".9" stroke-linecap="round"');
        const lr = 5.4 * u * (.45 + sc);
        lantern += ell(px - side * 4 * u, p.y + 1, 36 * u * sc * 1.6, 9.5 * u * sc * 1.6, C.a5, 'opacity=".95"');
        lantern += ell(px - side * 4 * u, p.y + 1, 25 * u * sc * 1.6, 6.5 * u * sc * 1.6, C.a4);
        lantern += ell(px - side * 4 * u, p.y + 1, 13 * u * sc * 1.6, 3.5 * u * sc * 1.6, C.a3);
        lantern += `<g class="lant">${circ(top[0], top[1], lr * 3.1, 'none', `stroke="${C.a4}" stroke-width="${F(1.2 * Math.max(.8, u))}"`)}${circ(top[0], top[1], lr * 2.1, 'none', `stroke="${C.a2}" stroke-width="${F(1.2 * Math.max(.8, u))}" stroke-opacity=".8"`)}${circ(top[0], top[1], lr * 1.35, C.a3)}${circ(top[0], top[1], lr, C.a1)}</g>`;
      } else {
        posts += `<g class="post" data-css="--i:${i}">${strokeP(`M${F(px)} ${F(p.y)}V${F(p.y - H)}`, '#fff', 1.4 * Math.max(.8, u), 'stroke-opacity=".85" stroke-linecap="round"')}${rect(px - 2.6 * u * sc - .6, p.y - H - 1.6 * u, 5.2 * u * sc + 1.2, 2.2 * u + .6, '#fff', 'opacity=".85"')}</g>`;
      }
    });
    const p0 = rd.at(.7);
    const fH = (wide ? 50 : 38) * u, fx = p0.x - p0.w * .14, fy = p0.y + 4 * u;
    const fig = shadow(fx, fy, fH, -.8, .45, .9, '#05070a', .6) + figLit(fx, fy, fH, 1);
    L.push({ cls: 'posts', inner: posts });
    L.push({ cls: 'lantern', inner: lantern });
    L.push({ cls: 'walker', inner: fig });

    return { layers: L, kind: 'story', road: rd };
  }

  /* ---------- PLATE 3: facade (one plank thick, propped from behind, huge low sun behind) ---------- */
  function facade(w, h) {
    const wide = w > h * 1.15;
    const u = unit(w, h), R = rnd(31);
    const hy = h * (wide ? .6 : .6);
    const sr = wide ? Math.min(w * .2, h * .4) : w * .34, sx = w * (wide ? .8 : .62), sy = hy - sr * .12;
    const sun = { x: sx, y: sy, r: sr };
    const L = [];
    L.push({ cls: 'sky', inner: skyBands(w, hy * 1.02, [1.6, 1.3, 1.05, .9, .8, .75, .7]) + stars(R, w, hy, Math.round(26 * Math.min(2, w / 390)), { x: sx, y: sy, r: sr * 1.9 }, u) + birds([[w * (wide ? .92 : .84), hy * .3, 1], [w * (wide ? .95 : .9), hy * .38, 0]], u) });
    L.push({ cls: 'sun', inner: glow(sx, sy + sr * .05, sr, .76) + streaks(R, w, hy, sx, sr, u, 7, w * .9) + sunDiscs(sx, sy, sr, u) });
    const far = ridge(w, hy - 2 * u, 12 * u, 77, { sharp: .2, rough: .05 });
    const far2 = ridge(w, hy + 3 * u, 6 * u, 12, { rough: .04 });
    const gnd = ridge(w, hy + 9 * u, 3 * u, 41, { rough: .04 });
    let land = fillRidge(far, h, C.n3) + rims(far, sun, u, { reach: sr * 3 }) + strata(far, [5, 10], u, .06);
    land += fillRidge(far2, h, '#161e2b') + rims(far2, sun, u, { reach: sr * 3 });
    land += fillRidge(gnd, h, C.n1) + rims(gnd, sun, u, { reach: sr * 3 });
    // the plain is lit from behind: warm bands, strongest at the horizon, fading toward the viewer
    [[0, .13, '#3a260e'], [.13, .27, '#2a1c0c'], [.27, .44, '#1d1509'], [.44, .64, '#141109']].forEach(([a0, a1, c]) => {
      const y0 = hy + 10 * u + (h - hy - 10 * u) * a0, y1 = hy + 10 * u + (h - hy - 10 * u) * a1;
      land += rect(0, y0, w, y1 - y0 + 1, c);
    });
    let cl = '';
    for (let k = 1; k <= 13; k += 1) {
      const s = Math.pow(k / 13, 1.7), y = hy + 12 * u + (h - hy - 12 * u) * s, ph = R() * 6;
      let d = `M0 ${F(y)}`;
      for (let x = 0; x <= w; x += w / 12) d += `L${F(x)} ${F(y + Math.sin(x / w * 6.283 * 1.3 + ph) * (1 + s * 3) * u)}`;
      cl += d;
    }
    land += strokeP(cl, '#fff', .7, 'stroke-opacity=".07"');
    land += pylon(w * .96, hy + 2 * u, 36 * u, '#fff', .5) + pylon(w * .995, hy + 1 * u, 22 * u, '#fff', .4);
    L.push({ cls: 'land', inner: land });

    // the plank, seen from the front and to the right: the right end is nearer, its thickness shows
    const fw = wide ? Math.min(w * .3, h * .5) : w * .54, fh = fw * 1.04;
    const x0 = w * (wide ? .46 : .08), yb = hy + 44 * u + fh * .04;
    const yb1 = yb + 13 * u;
    const hL = fh * .93, hR = fh * 1.07;
    const x1 = x0 + fw;
    const TL = [x0, yb - hL], TR = [x1, yb1 - hR], BL = [x0, yb], BR = [x1, yb1];
    const T = [12 * u, -4.8 * u];
    const at = (a, b) => [lerp(x0, x1, a), lerp(lerp(yb - hL, yb1 - hR, a), lerp(yb, yb1, a), b)];
    // long shadow toward the viewer; the window throws a patch of light inside it
    const sh = [-.42 * fh, .64 * fh];
    const proj2 = (p, base) => { const k = (base[1] - p[1]) / fh; return [base[0] + sh[0] * k, base[1] + sh[1] * k]; };
    const sPoly = (a0, a1, b0, b1) => {
      const q = [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
      return pts(q.map((p) => proj2(p, [p[0], lerp(yb, yb1, (p[0] - x0) / fw)])), true);
    };
    let shd = fillP(sPoly(0, 1, 0, 1), '#06080c', 'opacity=".78"');
    const wA = [.54, .86, .44, .66], dA = [.13, .38, .46, 1];
    shd += fillP(sPoly(...wA), C.a4, 'opacity=".95"') + fillP(sPoly(wA[0] + .035, wA[1] - .035, wA[2] + .04, wA[3] - .04), C.a3);
    shd += fillP(sPoly(wA[0] + .09, wA[1] - .09, wA[2] + .075, wA[3] - .075), C.a2);
    L.push({ cls: 'shadow', inner: shd });

    // two long struts, each on a small foot, drawn before the face so they stay behind it
    const depth = 1.0 * fh, bv = [.62 * depth, -.2 * depth];
    const strut = (a, bAttach, name) => {
      const p = at(a, bAttach), base = [lerp(x0, x1, a) + T[0], lerp(yb, yb1, a) + T[1]];
      const foot = [base[0] + bv[0], base[1] + bv[1]];
      const wd = 5 * u;
      const body = fillP(`M${F(p[0] + T[0] - wd / 2)} ${F(p[1] + T[1])}L${F(foot[0] - wd / 2)} ${F(foot[1])}L${F(foot[0] + wd / 2)} ${F(foot[1])}L${F(p[0] + T[0] + wd / 2)} ${F(p[1] + T[1])}Z`, C.n3);
      const rimL = strokeP(`M${F(p[0] + T[0] - wd / 2)} ${F(p[1] + T[1])}L${F(foot[0] - wd / 2)} ${F(foot[1])}`, '#fff', Math.max(.8, u), 'stroke-opacity=".6"');
      const shade = strokeP(`M${F(p[0] + T[0] + wd / 2)} ${F(p[1] + T[1])}L${F(foot[0] + wd / 2)} ${F(foot[1])}`, C.n1, 1.3 * u);
      const ft = fillP(pts([[foot[0] - 12 * u, foot[1] + 1], [foot[0] + 11 * u, foot[1] + 1], [foot[0] + 15 * u, foot[1] - 4.5 * u], [foot[0] - 8 * u, foot[1] - 4.5 * u]], true), C.n3)
        + strokeP(pts([[foot[0] - 8 * u, foot[1] - 4.5 * u], [foot[0] + 15 * u, foot[1] - 4.5 * u]]), '#fff', Math.max(.8, u), 'stroke-opacity=".55"');
      const fs = fillP(pts([[foot[0] - 12 * u, foot[1] + 1], [foot[0] - 30 * u, foot[1] + 10 * u], [foot[0] - 2 * u, foot[1] + 2]], true), '#05070a', 'opacity=".6"');
      return `<g class="strut ${name}" data-css="transform-origin:${F(p[0] + T[0])}px ${F(p[1] + T[1])}px">${fs}${body}${rimL}${shade}${ft}</g>`;
    };
    L.push({ cls: 'struts', inner: strut(.6, .18, 's1') + strut(.93, .1, 's2') });

    const P = (a, b) => at(a, b);
    const quad = (a0, a1, b0, b1) => pts([P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)], true);
    const edge = (a, b, c, d, op, sw) => strokeP(pts([P(a, b), P(c, d)]), '#fff', sw || Math.max(.8, u), `stroke-opacity="${op}"`);
    let g = '';
    g += fillP(pts([TR, [TR[0] + T[0], TR[1] + T[1]], [BR[0] + T[0], BR[1] + T[1]], BR], true), '#0b0e13');
    g += strokeP(pts([TR, [TR[0] + T[0], TR[1] + T[1]], [BR[0] + T[0], BR[1] + T[1]]]), '#fff', Math.max(.8, u), 'stroke-opacity=".6"');
    g += fillP(pts([TL, TR, [TR[0] + T[0], TR[1] + T[1]], [TL[0] + T[0], TL[1] + T[1]]], true), '#2a3648');
    g += fillP(pts([TL, TR, BR, BL], true), '#151c29');
    let planks = '';
    for (let i = 1; i < 16; i += 1) { const a = i / 16; planks += `M${F(P(a, 0)[0])} ${F(P(a, 0)[1])}L${F(P(a, 1)[0])} ${F(P(a, 1)[1])}`; }
    g += strokeP(planks, '#fff', .6, 'stroke-opacity=".07"');
    g += fillP(quad(0, 1, .94, 1), '#0e131b') + edge(0, .94, 1, .94, .2, .7);
    // blank sign board with brackets and an inner frame
    g += fillP(quad(.14, .86, .07, .23), '#10161f') + strokeP(pts([P(.14, .07), P(.86, .07), P(.86, .23), P(.14, .23)], true), '#fff', Math.max(.9, u), 'stroke-opacity=".78"')
      + strokeP(pts([P(.18, .105), P(.82, .105), P(.82, .195), P(.18, .195)], true), '#fff', .7, 'stroke-opacity=".22"');
    g += strokeP(`M${F(P(.22, .07)[0])} ${F(P(.22, .07)[1])}v${F(-4 * u)}M${F(P(.78, .07)[0])} ${F(P(.78, .07)[1])}v${F(-4 * u)}`, '#fff', 1, 'stroke-opacity=".55"');
    // window with a mullion: the sun shows through it
    g += fillP(quad(...wA), C.a2) + fillP(quad(wA[0], wA[1], wA[2] + .1, wA[3]), C.a1);
    const wm = [(wA[0] + wA[1]) / 2, (wA[2] + wA[3]) / 2];
    g += strokeP(`M${F(P(wm[0], wA[2])[0])} ${F(P(wm[0], wA[2])[1])}L${F(P(wm[0], wA[3])[0])} ${F(P(wm[0], wA[3])[1])}M${F(P(wA[0], wm[1])[0])} ${F(P(wA[0], wm[1])[1])}L${F(P(wA[1], wm[1])[0])} ${F(P(wA[1], wm[1])[1])}`, '#151c29', 2.4 * u);
    g += strokeP(pts([P(wA[0], wA[2]), P(wA[1], wA[2]), P(wA[1], wA[3]), P(wA[0], wA[3])], true), '#fff', Math.max(1, u), 'stroke-opacity=".85"');
    g += fillP(quad(wA[0] - .02, wA[1] + .02, wA[3], wA[3] + .035), '#1d2838') + edge(wA[0] - .02, wA[3], wA[1] + .02, wA[3], .6);
    // door, two panels and a knob
    g += fillP(quad(...dA), '#0b0f15') + strokeP(pts([P(dA[0], dA[3]), P(dA[0], dA[2]), P(dA[1], dA[2]), P(dA[1], dA[3])]), '#fff', Math.max(1, u), 'stroke-opacity=".8"');
    g += strokeP(pts([P(.17, .57), P(.34, .57), P(.34, .73), P(.17, .73)], true) + pts([P(.17, .79), P(.34, .79), P(.34, .94), P(.17, .94)], true), '#fff', .7, 'stroke-opacity=".3"');
    g += circ(P(.35, .78)[0], P(.35, .78)[1], 1.6 * u + .4, C.a1);
    // striped awning with a scalloped edge
    const aTop = .27, aBot = .385, fwdx = -2 * u, fwdy = 9 * u;
    const aq = (a0, a1) => pts([P(a0, aTop), P(a1, aTop), [P(a1, aBot)[0] + fwdx, P(a1, aBot)[1] + fwdy], [P(a0, aBot)[0] + fwdx, P(a0, aBot)[1] + fwdy]], true);
    const NS_ = 9;
    const stripe = (i) => (i % 2 ? '#1c2535' : (i % 4 === 0 ? C.a3 : C.a2));
    for (let i = 0; i < NS_; i += 1) g += fillP(aq(.08 + i * .84 / NS_, .08 + (i + 1) * .84 / NS_), stripe(i));
    for (let i = 0; i < NS_; i += 1) {
      const a0 = .08 + i * .84 / NS_, a1 = .08 + (i + 1) * .84 / NS_;
      const p0 = P(a0, aBot), p1 = P(a1, aBot);
      g += fillP(`M${F(p0[0] + fwdx)} ${F(p0[1] + fwdy)}Q${F((p0[0] + p1[0]) / 2 + fwdx)} ${F((p0[1] + p1[1]) / 2 + fwdy + 7 * u)} ${F(p1[0] + fwdx)} ${F(p1[1] + fwdy)}Z`, stripe(i));
    }
    g += strokeP(pts([P(.08, aTop), P(.92, aTop), [P(.92, aBot)[0] + fwdx, P(.92, aBot)[1] + fwdy], [P(.08, aBot)[0] + fwdx, P(.08, aBot)[1] + fwdy]], true), '#fff', Math.max(.8, u), 'stroke-opacity=".5"');
    g += edge(0, 1, 1, 1, .7, Math.max(1, u * 1.2)) + edge(0, 0, 1, 0, .9, Math.max(1, u * 1.3)) + edge(0, 0, 0, 1, .45) + edge(1, 0, 1, 1, .65);
    L.push({ cls: 'front', inner: `<g class="face">${g}</g>` });

    // one amber coin at the door, with a tiny shadow
    const cp = [P(.27, 1)[0] + 6 * u, P(.27, 1)[1] + 17 * u];
    const cr = 9 * u;
    let coin = ell(cp[0] - 6 * u, cp[1] + 3 * u, cr * 1.05, cr * .34, '#05070a', 'opacity=".65"');
    coin += `<g class="coin">${ell(cp[0], cp[1] + 2 * u, cr, cr * .42, C.a3)}${ell(cp[0], cp[1], cr, cr * .42, C.a1)}${ell(cp[0], cp[1], cr * .62, cr * .24, 'none', `stroke="${C.a3}" stroke-width="${F(Math.max(.7, u * .9))}"`)}</g>`;
    L.push({ cls: 'coinl', inner: coin });
    if (w >= 760 && wide) shiftPainting(L, ['shadow', 'struts', 'front', 'coinl'], w * .127, -h * .072, .88);
    return { layers: L, kind: 'facade', door: P(.27, 1) };
  }

  /* ---------- backdrop for Idea and Build on a wide screen: the mosaic's picture, recomposed to fill the screen ---------- */
  function dawn(w, h) {
    const u = unit(w, h), R = rnd(8);
    const hy = h * .35, sx = w * .76, sr = Math.min(w * .1, h * .17), sy = hy;
    const sun = { x: sx, y: sy, r: sr };
    const dip = (d, ww) => ({ x: sx, w: ww, d });
    const far = ridge(w, hy + 6 * u, 56 * u, 61, { sharp: .55, dip: dip(sr * .5, sr * 1.3), step: 5 });
    const mid = ridge(w, hy + 70 * u, 48 * u, 13, { dip: dip(sr * .5, sr * 1.2), step: 5 });
    const near = ridge(w, hy + 150 * u, 40 * u, 77, { dip: dip(sr * .4, sr * 1.4), step: 5 });
    const L = [];
    L.push({ cls: 'sky', inner: skyBands(w, hy + 20, [1.7, 1.4, 1.15, 1, .9, .85, .8]) });
    L.push({ cls: 'sun', inner: glow(sx, sy, sr, .86) + stars(R, w, hy, Math.round(70 * Math.min(2, w / 390)), { x: sx, y: sy, r: sr * 1.6 }, u) + streaks(R, w, hy, sx, sr, u, 9, w * .7) + sunDiscs(sx, sy, sr, u) });
    let land = '';
    [[.06, 40], [.12, 30], [.36, 26], [.46, 18], [.97, 34]].forEach(([fx, hh]) => {
      const idx = Math.round(fx * (far.length - 1)); land += pylon(fx * w, far[idx][1] + 3 * u, hh * 1.8 * u, '#fff', .6);
    });
    land = fillRidge(far, h, C.n3) + rims(far, sun, u, { reach: sr * 2.4 }) + strata(far, [8, 17], u, .06) + land
      + fillRidge(mid, h, C.n2) + rims(mid, sun, u, { reach: sr * 2.2 }) + strata(mid, [10, 22], u, .05)
      + fillRidge(near, h, C.n1) + rims(near, sun, u, { reach: sr * 2 });
    L.push({ cls: 'land', inner: land });
    return { layers: L, kind: 'dawn' };
  }

  // Broad cuts for the remote side of a landscape, not foreground linework.
  function farBanks(w, h, y, seed, colors) {
    return colors.map((color, i) => {
      const p = ridge(w, h * y + i * h * .052, h * (.026 + i * .009), seed + i * 19, { step: 16, rough: .03 });
      return fillRidge(p, h, color);
    }).join('');
  }

  const SCENES = { reach, story, facade, dawn };
  const quietBank = (w, h, y, drop, fill) => fillP(`M0 ${F(h*y)}Q${F(w*.25)} ${F(h*(y+.025))} ${F(w*.37)} ${F(h*(y+.055))}Q${F(w*.5)} ${F(h*(y+.095))} ${F(w*.556)} ${F(h*(y+drop))}L${F(w*.58)} ${h}H0Z`, fill);
  SCENES.reach = (w, h) => {
    const plate = reach(w, h);
    if (w >= 760 && w > h * 1.15) {
      const sky = plate.layers[0];
      sky.inner = skyBands(w, h, [1.7, 1.3, 1.1, 1, .9, .8, .7]) + farBanks(w, h, .18, 45, ['#364455', '#425066', '#334154']) + stars(rnd(21), w, h * .437, 48, { x: w * .772, y: h * .316, r: h * .214 }, h / 540);
      plate.layers.splice(3, 0, { cls: 'bank', inner: quietBank(w, h, .48, .49, '#263241') });
    }
    return plate;
  };
  SCENES.story = (w, h) => {
    const plate = story(w, h);
    if (w >= 760 && w > h * 1.15) {
      const sky = plate.layers[0];
      sky.inner += farBanks(w, h, .12, 106, ['#354152', '#424e61', '#2e3b4c']);
      const land = plate.layers.findIndex(layer => layer.cls === 'land');
      plate.layers.splice(land + 1, 0, { cls: 'bank', inner:
        quietBank(w, h, .27, .63, '#293547') + quietBank(w, h, .405, .57, '#212b39') });
      // Pin the distant end of the road and make its near bend stay east of the copy.
      const bend = .12 * w / h;
      for (const layer of plate.layers) if (['road', 'posts', 'lantern', 'walker'].includes(layer.cls)) {
        layer.inner = `<g transform="matrix(1 0 ${bend} 1 ${F(-bend * h * .3)} 0)">${layer.inner}</g>`;
      }
    }
    return plate;
  };

  /* ---------- palettes: check what a person gives, fill in what they leave out ----------
     A palette is a plain object: { night: { sky, ground, accent, ... }, day: { ... } }. Colours are '#rgb' or '#rrggbb'. Only sky, ground and
     accent are needed; the rest is worked out (and listed in the notes). Give one theme and the other is worked out from it. */
  const ROLES = {
    sky: 'the top of the sky', horizon: 'the sky at the horizon', light: 'the sun or moon and the light around it', far: 'the far hills',
    near: 'the near hills and land', ground: 'the lowest, darkest land', accent: 'the one thing that stands out (a boat, a figure, a lit window)',
    ink: 'shadows and dark shapes', line: 'thin lines, stars and birds',
  };
  const NEEDED = ['sky', 'ground', 'accent'];
  const lum = (c) => { const v = hexRgb(c).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mixHex = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map((v, i) => v + (y[i] - v) * t)); };
  function normHex(v, where) {
    if (typeof v !== 'string' || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) throw new Error('palette ' + where + ': "' + String(v) + '" is not a colour. Write it as #rgb or #rrggbb, for example "#d6352f".');
    return rgbHex(hexRgb(v));
  }
  /* the colours of one theme: what was given, plus every role that was left out, plus the ramps the kit parts draw from */
  function fillTheme(g, day) {
    const out = {}, made = [];
    const take = (k, f) => { if (g[k]) out[k] = g[k]; else { out[k] = f(); made.push(k); } };
    out.sky = g.sky; out.ground = g.ground; out.accent = g.accent;
    take('light', () => mixHex(g.sky, '#ffffff', day ? .85 : .8));
    const moonlit = !day && Math.max(...hexRgb(out.light)) - Math.min(...hexRgb(out.light)) < 60;   // near-white light: the night stays deep down to the land
    take('horizon', () => mixHex(g.sky, out.light, moonlit ? .25 : .55));
    take('far', () => mixHex(g.ground, out.horizon, .5));
    take('near', () => mixHex(g.ground, out.horizon, .15));
    take('ink', () => mixHex(g.ground, '#000000', .45));
    take('line', () => (day ? mixHex(g.ground, '#000000', .35) : mixHex(out.horizon, '#ffffff', .75)));
    const m = (t) => mixHex(out.horizon, out.light, t), d = (t) => mixHex(out.light, out.horizon, t);
    out.bands = [0, 1, 2, 3, 4, 5, 6].map((i) => mixHex(out.sky, out.horizon, i / 6));
    out.rings = [.04, .09, .15, .23, .33, .45].map(m);
    out.discs = [.6, .4, .2, 0].map(d);
    out.halo = d(.35);
    out.clouds = [m(.45), m(.22), m(.7), m(.4)];
    out.mid = mixHex(out.near, out.far, .5);
    out.n1 = out.near; out.n2 = out.mid; out.n3 = out.far;
    [.15, .45, .72, .88].forEach((t, i) => { out['a' + (i + 2)] = mixHex(out.accent, out.ground, t); });
    out.a1 = out.accent;
    out.derived = made;
    return out;
  }
  /* the other theme from this one, when a person gives only one: light colours go paler by day and darker by night */
  function otherTheme(g, toDay) {
    const k = toDay ? { sky: .55, horizon: .6, light: .3, far: .4, near: .3, ground: .35 } : { sky: .5, horizon: .55, light: .1, far: .45, near: .35, ground: .5 };
    const o = {};
    Object.keys(g).forEach((r) => { o[r] = k[r] === undefined ? g[r] : mixHex(g[r], toDay ? '#ffffff' : '#000000', k[r]); });
    return o;
  }
  function checkPalette(spec) {
    const bad = (m) => { throw new Error('palette: ' + m); };
    if (!spec || typeof spec !== 'object' || Array.isArray(spec)) bad('give an object like { night: { sky: "#14284f", ground: "#0d1b35", accent: "#d6352f" }, day: { ... } }');
    Object.keys(spec).forEach((t) => { if (t !== 'night' && t !== 'day') bad('"' + t + '" is not a theme. Use night and day.'); });
    if (!spec.night && !spec.day) bad('give a night set, a day set, or both.');
    const given = {};
    ['night', 'day'].forEach((t) => {
      if (!spec[t]) return;
      if (typeof spec[t] !== 'object' || Array.isArray(spec[t])) bad(t + ' must be an object of named colours.');
      given[t] = {};
      Object.keys(spec[t]).forEach((r) => {
        if (!Object.prototype.hasOwnProperty.call(ROLES, r)) {
          const near = Object.keys(ROLES).find((k) => k === r.toLowerCase() || k.startsWith(r.toLowerCase()) || r.toLowerCase().startsWith(k));
          bad(t + ': "' + r + '" is not a colour name' + (near ? ' (did you mean "' + near + '"?)' : '') + '. The names are: ' + Object.keys(ROLES).join(', ') + '.');
        }
        given[t][r] = normHex(spec[t][r], t + '.' + r);
      });
      const miss = NEEDED.filter((r) => !given[t][r]);
      if (miss.length) bad(t + ' needs ' + miss.join(', ') + ' as well. At least ' + NEEDED.join(', ') + ' must be given.');
    });
    const notes = [];
    const night = given.night || otherTheme(given.day, false), day = given.day || otherTheme(given.night, true);
    if (!given.day) notes.push('day: worked out from your night colours (paler). Give a day set to choose them.');
    if (!given.night) notes.push('night: worked out from your day colours (darker). Give a night set to choose them.');
    const out = { night: fillTheme(night, false), day: fillTheme(day, true) };
    ['night', 'day'].forEach((t) => {
      const o = out[t], g = t === 'night' ? night : day;
      const made = o.derived.filter((r) => !g[r]);
      if (made.length) notes.push(t + ': worked out ' + made.join(', ') + ' from the colours given.');
      if (ratio(o.accent, o.near) < 1.8) notes.push(t + ': accent is close to the near land in lightness; the subject may not stand out.');
      if (ratio(o.ground, o.horizon) < 1.3) notes.push(t + ': the ground is close to the horizon sky in lightness; the land may melt into the sky.');
      if (ratio(o.light, o.horizon) < 1.15) notes.push(t + ': the light is close to the horizon sky; the sun or moon will barely show.');
    });
    out.notes = notes;
    ['night', 'day'].forEach((t) => { delete out[t].derived; Object.freeze(out[t]); });
    return Object.freeze(out);
  }
  /* what K.pal gives when no palette is set: the built-in look, so a scene written with K.pal works without one */
  const BUILTIN = {
    night: { sky: NIGHT[0], horizon: NIGHT[6], light: '#ffb020', far: '#1a2331', near: '#0e131b', mid: '#131a25', ground: '#0b0e13', accent: '#ffb020', ink: '#05070a', line: '#ffffff' },
    day: { sky: DAY_SKY[0], horizon: DAY_SKY[6], light: DAY_SUN[3], far: '#c4ad8b', near: '#a88c6c', mid: '#b79f7f', ground: DAY_PAPER, accent: '#ffb020', ink: INK, line: INK },
  };
  const OWN = Object.create(null), PAGE = { p: null };
  const cur = () => pal() || BUILTIN[isDay() ? 'day' : 'night'];
  /* water from the horizon hy down to h: flat bands that grow toward the viewer, and the light's reflection as stacked bars under x = lx.
     o: bands (13), reach (width of the top bar), bars (9). Colours come from the palette (far, near, ground, light, line). */
  function sea(w, hy, h, lx, u, R, o) {
    o = o || {};
    const P = cur(), n = o.bands || 13, nb = o.bars || 9, reach = o.reach || w * .2;
    /* one slow step from the far water to the near water; every other band a little lighter, so it ripples without striping */
    const top = mix(P.horizon, P.far, .6), low = mix(P.near, P.ground, .35);
    let s = rect(0, hy, w, h - hy, low);
    for (let i = 0; i < n; i += 1) {
      const y0 = hy + (h - hy) * Math.pow(i / n, 1.5), y1 = hy + (h - hy) * Math.pow((i + 1) / n, 1.5);
      const deep = mix(top, low, i / Math.max(1, n - 1));
      s += rect(0, y0, w, y1 - y0 + .5, i % 2 ? mix(deep, P.horizon, .14) : deep);
    }
    for (let i = 0; i < nb; i += 1) {
      const y = hy + 3 * u + (h - hy) * Math.pow(i / nb, 1.45), len = reach * (1 - i * .07);
      s += rect(lx - len / 2 + (R() - .5) * 8 * u, y, len, (1.4 + i * .35) * u, i % 2 ? P.line : P.light, `opacity="${F(.7 - i * .05)}"`);
    }
    return s;
  }
  /* diagonal hairlines over a flat rectangle of land, so a big dark mass has the look's own texture instead of nothing. gap is in pixels. */
  function hatch(x, y, w, h, gap, color, op) {
    let d = '';
    for (let t = gap; t < w + h; t += gap) {
      const sx = t <= h ? x : x + t - h, sy = t <= h ? y + h - t : y + h, run = Math.min(sy - y, x + w - sx);
      d += `M${F(sx)} ${F(sy)}L${F(sx + run)} ${F(sy - run)}`;
    }
    return strokeP(d, color || LINE(), .7, `stroke-opacity="${op || .12}"`);
  }
  const palFor = (figure, opts) => (opts && opts.palette ? checkPalette(opts.palette) : OWN[figure] || PAGE.p);
  /* a scene file adds its plates here: Scenes.register(id, { build(w, h), enter(plate, delay, ctx), palette }) */
  const ENTER = {};
  function register(id, def) {
    if (!/^[a-z][a-z0-9-]*$/.test(id) || id === 'constructor') throw new Error('bad or reserved scene id ' + id);
    if (Object.prototype.hasOwnProperty.call(SCENES, id)) throw new Error('scene id already registered: ' + id);
    SCENES[id] = def.build;
    if (def.enter) ENTER[id] = def.enter;
    if (def.palette) { try { OWN[id] = checkPalette(def.palette); } catch (e) { delete SCENES[id]; throw new Error(id + ': ' + e.message); } }
  }

  function parse(str) {
    const doc = new DOMParser().parseFromString(str, 'image/svg+xml');
    const node = document.importNode(doc.documentElement, true);
    /* a page whose content security policy refuses inline style attributes can still style a shape: write data-css="name:value;name:value" and it is set here */
    const set = (el) => el.dataset.css.split(';').forEach((kv) => { const i = kv.indexOf(':'); if (i > 0) el.style.setProperty(kv.slice(0, i).trim(), kv.slice(i + 1).trim()); });
    if (node.dataset && node.dataset.css) set(node);
    node.querySelectorAll('[data-css]').forEach(set);
    return node;
  }
  /* ---------- day paint: colour map applied to a parsed picture (only when isDay()) ---------- */
  function toHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return [0, 0, l];
    const sat = d / (1 - Math.abs(2 * l - 1));
    const h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, sat, l];
  }
  function fromHsl(h, sat, l) {
    const c = (1 - Math.abs(2 * l - 1)) * sat, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return '#' + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
  }
  /* Piecewise-linear lookup: pts = [[x0, y0], [x1, y1], ...] with x ascending. */
  const curveAt = (pts, x) => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i += 1) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
    return pts[pts.length - 1][1];
  };
  // Night greys and blues (the structure of a scene: ground, hills, banks, shadows) to day lightness. Order is kept (far lightest, near
  // darker, shadow darkest) but the range is wide: a day picture needs deep shadow and a mid-tone ground, not one pale wash.
  const DAY_COOL = [[0, .13], [.03, .24], [.06, .36], [.10, .47], [.15, .58], [.22, .70], [.32, .82], [.45, .90]];
  // Warm browns that were lit ground or dim glow at night: they stay warm and saturated and come up to a sunlit mid-tone.
  const DAY_WARM = [[.04, .42], [.10, .54], [.16, .62], [.24, .70], [.30, .78]];
  // Exact colours whose role is known across scenes (the amber ramp's dark ends are sun halo tones, not shadows).
  const DAY_EXACT = { '#5c3a12': '#f1b958', '#2a1c0c': '#e9d6b6' };
  /* returns { c: colour, ink: true when a light line became ink } or null to leave the colour alone */
  function dayColor(v) {
    let rgb;
    const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(v);
    if (m) rgb = [+m[1], +m[2], +m[3]];
    else if (/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$/i.test(v)) { const key = v.toLowerCase(); if (DAY_NATIVE.has(key) || (ACTIVE && ACTIVE.native.has(key))) return null; if (DAY_EXACT[key]) return { c: DAY_EXACT[key] }; rgb = hexRgb(v); }
    else return null;
    const [h, sat, l] = toHsl(...rgb);
    const warm = h >= 8 && h <= 58 && sat >= .2;
    if (l >= .8 && sat < .5) return { c: INK, ink: true };
    if (warm && l < .3) return { c: fromHsl(h, Math.min(sat, .72) * .95, curveAt(DAY_WARM, l)) };
    if (l < .45 && !(warm && l >= .3)) { const L = curveAt(DAY_COOL, l); return { c: fromHsl(32, L > .75 ? .22 : .3, L) }; }
    if (warm) return null; // the bright ambers are the identity of the page: they stay
    return { c: INK, ink: true };
  }
  function dayify(node, tune, layer) {
    const map = tune && tune.map;
    [node, ...node.querySelectorAll('*')].forEach((el) => {
      ['fill', 'stroke', 'stop-color'].forEach((attr) => {
        const v = el.getAttribute(attr);
        if (!v || v === 'none') return;
        const key = v.trim().toLowerCase();
        // a tune key is a colour ('#0e131b') or a layer-qualified colour ('sky:#0e131b'; the layer is the plate layer's class, e.g. sky, land, sea)
        const to = map && ((layer && map[layer + ':' + key]) || map[key]);
        if (to) { el.setAttribute(attr, to); return; }
        const out = dayColor(v.trim());
        if (!out) return;
        el.setAttribute(attr, out.c);
        // line work that was light on night is ink on paper: a little stronger, so a hairline still reads
        if (out.ink && attr === 'stroke') {
          const o = el.getAttribute('stroke-opacity');
          if (o !== null) el.setAttribute('stroke-opacity', String(Math.min(1, Number(o) * 1.7)));
        }
      });
    });
    return node;
  }
  /* per-scene corrections for day paint, keyed by figure id (filled in below as the pictures are graded) */
  const DAY_TUNE = {
    // wide composition: the night greys and the field all landed within one pale band; stratify them (sky pale, banks and land mid, field ochre, shadows deep)
    // the sea behind the harbour is a flat night-blue rectangle; by day it is pale water, not a brown wall
    harborrings: { map: { 'sky:#0e131b': '#d2c0a0', 'sea:#1a2331': '#c4ad8b', 'sea:#131a25': '#bba484', 'sea:#161e2b': '#c0a988', 'sea:#10161f': '#b79f7f', 'sea:#1d2736': '#a88e6c' } },
    // the water is nine night-blue bands; by day they climb from a warm mid-grey at the horizon to a lighter one in front
    barge: { map: { 'water:#0a0e13': '#aa9270', 'water:#0b0f15': '#ae9674', 'water:#0c1117': '#b29a78', 'water:#0d1219': '#b79f7d', 'water:#0e131b': '#bba381', 'water:#0f151d': '#bfa785', 'water:#10161f': '#c3ab89', 'water:#161e2b': '#c9b190', 'water:#1a2331': '#cfb897' } },
    'hollow-queue': { map: { '#090a0f': '#a58c6c', '#5d4d3c': '#bba487' } },
    facade: { map: { '#06080c': '#6b4f33' } },
    reach: { map: { '#303c4e': '#b99d7d', '#262e3a': '#a88c6c', '#263241': '#9b7f5f', '#333235': '#a88c6c', '#463720': '#a98458', '#584021': '#bb9565', '#13141a': '#5e4630', '#05070a': '#4a3826' } },
  };
  const paintNode = (node, figure, layer) => (isDay() ? dayify(node, DAY_TUNE[figure], layer) : node);

  /* a plate is a stack of HTML layers, each holding one SVG, so any layer can be wiped, lifted or slid */
  function plate(figure, w, h, opts) {
    const before = ACTIVE, p = palFor(figure, opts);
    ACTIVE = activeFor(p);
    try { return plateIn(figure, w, h); } finally { ACTIVE = before; }
  }
  const activeFor = (p) => ({ p, lights: [], native: new Set((p ? Object.values(p.day) : Object.values(BUILTIN.day)).flat()) });
  /* what a scene returns, without making any element: the layers as SVG text, its boxes, and where its sun or moon is. It works in plain Node. */
  function layers(figure, w, h, opts) {
    if (!SCENES[figure]) throw new Error('no scene named ' + figure);
    const before = ACTIVE;
    ACTIVE = activeFor(palFor(figure, opts));
    try { const sc = SCENES[figure](w, h); return { layers: sc.layers, boxes: sc.boxes, lights: ACTIVE.lights }; } finally { ACTIVE = before; }
  }
  function plateIn(figure, w, h) {
    // A page may pass its short art height at every width. When the plate is as wide as the window (760 px or more), it fills the
    // window, so its height becomes at least the window's height; matching that viewBox avoids a slice through both ends of the painting.
    if (w >= 760 && w === root.innerWidth) h = Math.max(h, root.innerHeight);
    // A woodcut id that is not registered is a mistake in the page, not a reason to paint something else.
    if (!SCENES[figure] && /^woodcut/.test(figure)) throw new Error('no scene named ' + figure);
    const sc = (SCENES[figure] || SCENES.dawn)(w, h);
    const box = document.createElement('div');
    box.className = 'plate plate-' + figure;
    box.dataset.figure = figure;
    sc.layers.forEach((l) => {
      const d = document.createElement('div');
      d.className = 'pl pl-' + l.cls.split(' ').join(' pl-');
      d.appendChild(paintNode(parse(wrapSvg(w, h, l.inner)), figure, l.cls.split(' ')[0]));
      box.appendChild(d);
    });
    box.dataset.w = String(Math.round(w));
    box.dataset.h = String(Math.round(h));
    box.__scene = sc;
    // A point of the picture, in the pixels of the box it is shown in. The box can have another shape than the picture was built for; the picture
    // is then scaled to cover it, and a layer turned or opened around an unscaled point would leave its place.
    box.__at = ([x, y]) => {
      const bw = box.clientWidth || w, bh = box.clientHeight || h, k = Math.max(bw / w, bh / h);
      return [(bw - w * k) / 2 + x * k, (bh - h * k) / 2 + y * k];
    };
    return box;
  }

  /* ---------- five small crops (bands): small scenes, each its own sun and ground; a step number shifts which of the five is drawn ---------- */
  function band(variant, w, h, step) {
    const shift = Number(step) || 0;
    const v = (variant + shift) % 5;
    const u = .5, R = rnd(100 + variant * 17 + shift * 71);
    const hy = h * [.62, .5, .66, .58, .7][v];
    const cfg = [
      { sx: w * .2, r: h * .85, ground: 'plain' },
      { sx: w * .82, r: h * .36, ground: 'road' },
      { sx: w * .5, r: h * 1.0, ground: 'board' },
      { sx: w * .64, r: h * .72, ground: 'hills' },
      { sx: w * .3, r: h * .6, ground: 'water' },
    ][v];
    const sy = hy - cfg.r * [.1, .55, .05, .2, .3][v];
    const sun = { x: cfg.sx, y: sy, r: cfg.r };
    let s = skyBands(w, hy * 1.02, [1.4, 1.2, 1, .9, .85, .8, .8]);
    s += stars(R, w, hy, 22, { x: cfg.sx, y: sy, r: cfg.r * 1.8 }, u);
    s += glow(cfg.sx, sy, cfg.r, .8) + sunDiscs(cfg.sx, sy, cfg.r, 1, false);
    const far = ridge(w, hy - 2, 7 + v * 2, 200 + v * 13 + shift * 19, { sharp: .5 });
    s += fillRidge(far, h, C.n3) + rims(far, sun, 1, { reach: cfg.r * 3 });
    if (cfg.ground === 'plain') {
      s += fillRidge(ridge(w, hy + 4, 2, 5), h, C.n1);
      for (let i = 0; i < 26; i += 1) { const y = hy + 8 + (h - hy - 10) * Math.pow(R(), 1.5), x = R() * w, H = 3 + (y - hy) * .32; s += shadow(x, y, H, x - cfg.sx, 4, 2.6, '#05070a', .5) + figLit(x, y, H, -1); }
    } else if (cfg.ground === 'road') {
      s += fillRidge(ridge(w, hy + 6, 4, 8, { slope: .2 }), h, '#111823');
      s += fillP(`M${F(w * .5)} ${F(hy + 3)}L${F(w * .62)} ${F(h)}L${F(w * .18)} ${F(h)}Z`, '#26303e') + fillP(`M${F(w * .5)} ${F(hy + 3)}L${F(w * .62)} ${F(h)}L${F(w * .18)} ${F(h)}Z`, C.a5, 'opacity=".55"');
      s += strokeP(`M${F(w * .5)} ${F(hy + 3)}L${F(w * .4)} ${F(h)}`, C.a1, 1.2, 'stroke-dasharray="5 5"');
      s += circ(w * .6, hy + 12, 3, C.a1) + circ(w * .6, hy + 12, 8, 'none', `stroke="${C.a2}" stroke-width="1"`);
    } else if (cfg.ground === 'board') {
      s += fillRidge(ridge(w, hy + 3, 2, 9), h, C.n1);
      s += fillP(pts([[w * .4, hy - h * .38], [w * .62, hy - h * .44], [w * .62, hy + 4], [w * .4, hy + 8]], true), '#141b27') + strokeP(pts([[w * .4, hy - h * .38], [w * .62, hy - h * .44], [w * .62, hy + 4], [w * .4, hy + 8], [w * .4, hy - h * .38]]), '#fff', 1, 'stroke-opacity=".75"');
      s += fillP(pts([[w * .45, hy - h * .2], [w * .55, hy - h * .22], [w * .55, hy - h * .08], [w * .45, hy - h * .06]], true), C.a1);
      s += fillP(pts([[w * .4, hy + 8], [w * .3, hy + h * .3], [w * .52, hy + h * .3], [w * .62, hy + 4]], true), '#07090d', 'opacity=".8"');
    } else if (cfg.ground === 'hills') {
      const m = ridge(w, hy + 2, 8, 18); const n = ridge(w, hy + 12, 8, 44);
      s += fillRidge(m, h, C.n2) + rims(m, sun, 1, { reach: cfg.r * 3 }) + fillRidge(n, h, C.n1) + rims(n, sun, 1, { reach: cfg.r * 3 });
      s += pylon(w * .8, hy + 3, 22, '#fff', .55) + pylon(w * .9, hy + 3, 15, '#fff', .45);
    } else {
      s += rect(0, hy, w, h - hy, '#10161f');
      for (let i = 0; i < 9; i += 1) { const y = hy + 3 + (h - hy) * Math.pow(i / 9, 1.4), len = cfg.r * (1.3 - i * .1); s += rect(cfg.sx - len / 2, y, len, 1.4 + i * .25, i % 2 ? C.a3 : C.a2, 'opacity=".75"'); }
      s += fillP(pts([[w * .78, hy + 1], [w * .8, hy - 12], [w * .82, hy + 1]], true), '#07090d');
    }
    return s;
  }
  function bandEl(variant, w, h, step) {
    const d = document.createElement('div');
    d.className = 'band-art';
    d.appendChild(paintNode(parse(wrapSvg(w, h, band(variant, w, h, step))), 'band'));
    return d;
  }

  /* ---------- the mosaic picture: 640 x 640, a great sun rising at the centre bottom over three ranges ---------- */
  const PIC = { S: 640, sun: { x: 320, y: 604, r: 140 } };
  const dipFar = { x: 320, w: 160, d: 205 }, dipMid = { x: 320, w: 150, d: 215 }, dipNear = { x: 320, w: 170, d: 260 };
  PIC.far = ridge(640, 430, 42, 61, { sharp: .55, dip: dipFar, step: 4 });
  PIC.mid = ridge(640, 505, 30, 13, { dip: dipMid, step: 4 });
  PIC.near = ridge(640, 590, 26, 77, { dip: dipNear, step: 4 });
  function pictureInner() {
    const S = 640, R = rnd(8), u = 1.35, { x: sx, y: sy, r } = PIC.sun, sun = { x: sx, y: sy, r };
    let s = skyBands(S, 520, [1.7, 1.4, 1.15, 1, .9, .85, .8]);
    s += birds([[130, 180, 1], [160, 160, 0], [492, 200, 1], [518, 178, 0], [560, 230, 0]], u * .8);
    s += glow(sx, sy, r, .86) + stars(R, S, 470, 60, { x: sx, y: sy, r: r * 1.5 }, u) + streaks(R, S, 500, sx, r, u * 1.4, 9, 560) + sunDiscs(sx, sy, r, u);
    // hairline towers on the far range
    let tw = '';
    [[84, 40], [132, 26], [510, 36], [566, 50], [600, 24]].forEach(([x, hh]) => {
      const idx = Math.round((x + 4) / 4); const yb = PIC.far[Math.min(PIC.far.length - 1, idx)][1] + 3;
      tw += pylon(x, yb, hh * 1.7, '#fff', .6);
    });
    s += fillRidge(PIC.far, S, C.n3) + rims(PIC.far, sun, u, { reach: r * 2.4 }) + strata(PIC.far, [8, 17], u * 1.3, .06) + tw;
    s += fillRidge(PIC.mid, S, C.n2) + rims(PIC.mid, sun, u, { reach: r * 2.2 }) + strata(PIC.mid, [10, 22], u * 1.3, .05);
    s += fillRidge(PIC.near, S, C.n1) + rims(PIC.near, sun, u, { reach: r * 2 });
    // tiny figures on the near ridge, on the left
    [[96, 15], [118, 11]].forEach(([x, H]) => {
      const idx = Math.round((x + 4) / 4); const y = PIC.near[idx][1] + 2;
      s += shadow(x, y, H, 1, .25, 2.6, '#05070a', .6) + figLit(x, y, H, -1);
    });
    return s;
  }
  function pictureSvg(cls) {
    const str = `<svg xmlns="${NS}" viewBox="0 0 640 640" preserveAspectRatio="xMidYMid slice" class="${cls || ''}" aria-hidden="true" focusable="false">${pictureInner()}</svg>`;
    return isDay() ? new XMLSerializer().serializeToString(paintNode(parse(str), 'picture')) : str;
  }

  /* ---------- the proof of tile one: what a printer pulls before any ink ---------- */
  /* tile one is column 3, row 7: x 240..320, y 560..640. Everything below is in tile coordinates 0..80. */
  const TILE = { col: 3, row: 7, s: 80 };
  function proofGroup(custom) {
    const id = 'pf' + (++uid);
    const ox = TILE.col * TILE.s, oy = TILE.row * TILE.s;
    const { x: sx, y: sy, r } = PIC.sun;
    const arc = (rr, sign) => {
      const a = []; for (let x = -4; x <= 84; x += 2) { const dx = ox + x - sx; if (Math.abs(dx) <= rr) { const dy = Math.sqrt(rr * rr - dx * dx); a.push([x, sy + sign * dy - oy]); } }
      return a;
    };
    const keep = (a, minY, maxY) => a.filter((p) => p[1] > minY && p[1] < maxY);
    const arcs = [];
    [r * .46, r * .62, r * .78, r].forEach((rr) => { [-1, 1].forEach((sg) => { const a = keep(arc(rr, sg), -6, 86); if (a.length > 1) arcs.push(a); }); });
    const hillPts = (p) => p.filter((q) => q[0] >= ox - 6 && q[0] <= ox + 86).map((q) => [q[0] - ox, q[1] - oy]);
    let far = hillPts(PIC.far), mid = hillPts(PIC.mid), near = hillPts(PIC.near);
    let hatchD = null;
    if (custom) {
      // a small tile of its own for the 40 px emblem: a rising sun (two arcs) between two hill edges
      const half = (R_) => { const a = []; for (let x = 46 - R_; x <= 46 + R_; x += 2) a.push([x, 74 - Math.sqrt(Math.max(0, R_ * R_ - (x - 46) * (x - 46)))]); return a; };
      arcs.length = 0; arcs.push(half(20), half(34));
      far = [[1, 52], [18, 46], [32, 62], [37, 80]]; mid = [[79, 48], [64, 54], [55, 68], [52, 80]]; near = [];
      hatchD = pts(far.concat([[1, 80]]), true) + pts(mid.concat([[79, 80]]), true);
    }
    const poly = (a) => hatchD || pts(a.concat([[a[a.length - 1][0], 84], [a[0][0], 84]]), true);
    let g = '';
    const inset = 1;
    const rr = 3;
    const outline = `M${rr + inset} ${inset}H${80 - rr - inset}Q${80 - inset} ${inset} ${80 - inset} ${rr + inset}V${80 - rr - inset}Q${80 - inset} ${80 - inset} ${80 - rr - inset} ${80 - inset}H${rr + inset}Q${inset} ${80 - inset} ${inset} ${80 - rr - inset}V${rr + inset}Q${inset} ${inset} ${rr + inset} ${inset}Z`;
    // 1 dotted outline (revealed by a drawing mask)
    g += `<mask id="${id}m" maskUnits="userSpaceOnUse" x="-8" y="-8" width="96" height="96"><path class="pf-draw pf-m1" pathLength="1" d="${outline}" fill="none" stroke="#fff" stroke-width="6"/></mask>`;
    g += `<g mask="url(#${id}m)"><path class="pf-dots" d="${outline}" fill="none"/></g>`;
    // 2 solid hairline
    g += `<path class="pf pf-draw pf-l2 pf-line" pathLength="1" d="${outline}" fill="none"/>`;
    // 3 the picture's own lines in this tile
    g += `<clipPath id="${id}c"><rect x="${inset}" y="${inset}" width="${80 - 2 * inset}" height="${80 - 2 * inset}" rx="${rr}"/></clipPath>`;
    g += `<g clip-path="url(#${id}c)">`;
    arcs.slice(0, 6).forEach((a) => { g += `<path class="pf-base" d="${pts(a)}" fill="none"/>`; });
    [far, mid, near].forEach((a) => { if (a.length > 1) g += `<path class="pf-base" d="${pts(a)}" fill="none"/>`; });
    arcs.forEach((a, i) => { g += `<path class="pf pf-draw pf-l3 pf-sun" pathLength="1" data-css="--d:${i * 90}ms" d="${pts(a)}" fill="none"/>`; });
    [far, mid, near].forEach((a, i) => { if (a.length > 1) g += `<path class="pf pf-draw pf-l3 pf-hill" pathLength="1" data-css="--d:${300 + i * 120}ms" d="${pts(a)}" fill="none"/>`; });
    // 4 hatching in the dark areas (under the hills)
    g += `<clipPath id="${id}h"><path d="${mid.length > 1 ? poly(mid) : 'M0 0'}"/></clipPath><g clip-path="url(#${id}h)">`;
    for (let i = -8; i < 14; i += 1) g += `<path class="pf pf-draw pf-l4 pf-hatch" pathLength="1" data-css="--d:${(i + 8) * 14}ms" d="M${i * 7} 84L${i * 7 + 84} 0" fill="none"/>`;
    g += '</g></g>';
    // 5 crop marks at the corners and a small colour bar under the tile
    const m = 7, off = 3;
    const cm = [[0, 0, -1, -1], [80, 0, 1, -1], [0, 80, -1, 1], [80, 80, 1, 1]];
    cm.forEach(([x, y, sx_, sy_], i) => {
      g += `<path class="pf pf-draw pf-l5 pf-crop" pathLength="1" data-css="--d:${i * 60}ms" d="M${x + sx_ * off} ${y + sy_ * (off + m)}V${y + sy_ * off}H${x + sx_ * (off + m)}" fill="none"/>`;
    });
    [C.a4, C.a3, C.a1].forEach((c, i) => {
      g += `<rect class="pf pf-draw pf-l5 pf-bar" pathLength="1" data-css="--d:${240 + i * 80}ms;--f:${c}" x="${F(14 + i * 18)}" y="88" width="12" height="7" rx="1"/>`;
    });
    return g;
  }
  function proofSvg(extraCls) {
    return `<svg xmlns="${NS}" viewBox="-12 -12 104 112" class="proof-svg ${extraCls || ''}" aria-hidden="true" focusable="false"><g>${proofGroup(true)}</g></svg>`;
  }
  /* the overlay for the mosaic: all 64 dotted outlines and the gaps between tiles in the ground colour */
  function gridSvg() {
    const S = 640, t = 80, g = 1, rr = 3;
    let holes = '', dots = '';
    for (let y = 0; y < 8; y += 1) for (let x = 0; x < 8; x += 1) {
      const a = x * t + g, b = y * t + g, c = t - 2 * g;
      const d = `M${a + rr} ${b}H${a + c - rr}Q${a + c} ${b} ${a + c} ${b + rr}V${b + c - rr}Q${a + c} ${b + c} ${a + c - rr} ${b + c}H${a + rr}Q${a} ${b + c} ${a} ${b + c - rr}V${b + rr}Q${a} ${b} ${a + rr} ${b}Z`;
      holes += d; dots += d;
    }
    return `<svg xmlns="${NS}" viewBox="0 0 640 640" class="mz-grid-svg" aria-hidden="true" focusable="false"><path class="mz-gaps" fill-rule="evenodd" d="M0 0H640V640H0Z${holes}"/><path class="mz-dots" d="${dots}" fill="none"/></svg>`;
  }
  /* the whole picture as pale line work only: the sun's rings, the three ridges, the towers */
  function lineworkSvg() {
    const { x: sx, y: sy, r } = PIC.sun;
    let g = '';
    [.46, .62, .78, 1, 1.13].forEach((k) => { g += `<circle cx="${sx}" cy="${sy}" r="${F(r * k)}"/>`; });
    [PIC.far, PIC.mid, PIC.near].forEach((p) => { g += `<path d="${pts(p)}"/>`; });
    [[84, 40], [132, 26], [510, 36], [566, 50], [600, 24]].forEach(([x, hh]) => {
      const idx = Math.round((x + 4) / 4); const yb = PIC.far[Math.min(PIC.far.length - 1, idx)][1] + 3;
      g += pylon(x, yb, hh * 1.7, '#fff', 1);
    });
    return `<svg xmlns="${NS}" viewBox="0 0 640 640" class="mz-line-svg" aria-hidden="true" focusable="false">${g}</svg>`;
  }
  /* proof of tile one placed in mosaic coordinates (overlay) */
  function mosaicProofSvg() {
    return `<svg xmlns="${NS}" viewBox="0 0 640 640" class="mz-proof-svg proof-svg" aria-hidden="true" focusable="false"><g transform="translate(${TILE.col * TILE.s} ${TILE.row * TILE.s})">${proofGroup()}</g></svg>`;
  }

  /* what the scene files may use. Nothing here is read once and kept: isDay() and the day getters look at the page every time. */
  const kit = { mix, get pal() { return cur(); }, sea, hatch, moon, cloud, C, NS, F, rnd, unit, rect, circ, ell, fillP, strokeP, pts, lerp, NIGHT, isDay, INK, DAY_PAPER, get sun() { return isDay() ? DAY_SUN : null; }, dayNative: (c) => { DAY_NATIVE.add(c.toLowerCase()); return c; }, skyBands, glow, sunDiscs, streaks, stars, birds, ridge, fillRidge, rims, strata, pylon, wire, figDark, figLit, shadow, roadModel };
  Object.assign(kit, { farBanks, quietBank });
  root.Scenes = { layers, checkPalette, usePalette: (spec) => { PAGE.p = spec ? checkPalette(spec) : null; return PAGE.p; }, paletteNotes: (id) => (OWN[id] || PAGE.p || { notes: [] }).notes, isDay, dayColor, plate, bandEl, pictureSvg, lineworkSvg, proofSvg, gridSvg, mosaicProofSvg, PIC, TILE, parse, unit, C, kit, register, enterFor: (id) => ENTER[id] || null, ids: () => Object.keys(SCENES) };
})(window);
