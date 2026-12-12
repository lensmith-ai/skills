/* Woodcut scenes: one cut lamp on a paper landscape, drawn at nine sizes, from one large lamp to a row of eight small ones.
   Each scene id is 'woodcut' plus a name: bridge, folio, bench, fork, lock, terrace, court, valley, harbor.
   The harbor scene exists once for each number of lit lamps (woodcutharborlit1 to woodcutharborlit8). */
(() => {
  'use strict';
  const { register, kit: K } = window.Scenes;
  const { C, F, rect, circ, ell, fillP, strokeP, pts } = K;
  // paper (the line colour) and dark (the ground the sky is cut into) follow the paint. They are set at the start of every build(), never once at load.
  let paper = '#edc996';
  const stone = '#292731';
  const near = '#15171e';
  const gold = '#ffc454';
  let dark = '#101218';
  const setPaint = () => {
    if (K.isDay()) { paper = K.dayNative('#4d3519'); dark = K.dayNative('#f6efdf'); } else { paper = '#edc996'; dark = '#101218'; }
  };

  function lamp(x, y, s, sketch = false) {
    const top = fillP('M-17 -30L0 -40L17 -30L0 -20Z', gold);
    const faces = fillP('M-17 -30L0 -20V8L-17 -2Z', C.a3)
      + fillP('M0 -20L17 -30V-2L0 8Z', C.a2);
    const join = strokeP('M-17 -30L0 -20L17 -30M0 -20V8M-14 -18L-4 -12M5 -12L14 -17', '#fce3b3', .9, 'opacity=".84"');
    const sketchInk = strokeP('M-17 -30L0 -40L17 -30V-2L0 8L-17 -2ZM-12 -5L-4 -18M-10 -1L-3 -13M5 1L13 -12', paper, 1.05);
    return `<g class="lit-widget" transform="translate(${F(x)} ${F(y)}) scale(${F(s * 10) / 10})">`
      + fillP('M-18 1L0 10L47 18L55 14L17 -3Z', '#08090c', 'opacity=".64"')
      + (sketch ? fillP('M-17 -30L0 -40L17 -30V-2L0 8L-17 -2Z', C.a4) + sketchInk + top : faces + top)
      + join + '</g>';
  }

  // One lamp stands on the end slab for each place in the row. A lit lamp is painted light with hard edges and no halo.
  const LAMP_PLACES = 8;
  function slabLamp(x, y, u, lit) {
    let g = `<g class="lamp-post${lit ? ' lamp-lit' : ''}" transform="translate(${F(x)} ${F(y)}) scale(${F(u * 100) / 100})">`;
    g += ell(0, 1, 15, 4, '#0c0b10');
    if (lit) g += ell(0, 2, 38, 10, '#7a4d16') + ell(0, 2, 27, 7, C.a3) + ell(0, 2, 16, 4.2, C.a2) + ell(0, 2, 7, 2, '#ffd58a');
    g += rect(-1.3, -36, 2.6, 36, lit ? '#3a2b1c' : '#1c2130');
    g += fillP('M-6.5 -38L0 -47L6.5 -38V-29L0 -24L-6.5 -29Z', lit ? gold : '#2d3345');
    g += strokeP('M-6.5 -38L0 -47L6.5 -38V-29L0 -24L-6.5 -29ZM0 -47V-24M-6.5 -38H6.5', lit ? '#fff0cf' : paper, .8, lit ? '' : 'opacity=".5"');
    return g + '</g>';
  }

  function woodSun(x, y, r) {
    const D = K.sun || [C.a4, C.a3, C.a2, C.a1];
    let s = circ(x, y, r, D[0]) + circ(x, y, r * .86, D[1])
      + circ(x, y, r * .72, D[2]) + circ(x, y, r * .54, D[3]);
    for (const [dy, thick] of [[-.57, .026], [-.37, .016], [-.13, .02], [.32, .045], [.44, .024], [.66, .036], [.75, .016]]) {
      const span = r * Math.sqrt(1 - dy * dy);
      s += rect(x - span - .5, y + r * dy, span * 2 + 1, r * thick, dark, 'opacity=".57"');
    }
    return s;
  }

  const designs = {
    bridge: { horizon: .76, sun: [-.11, -.19, .56], seed: 33, shape: 'bridge', size: 1.75, layout: [1, 1] },
    folio: { horizon: .73, sun: [.25, -.23, .36], seed: 23, shape: 'folio', size: 2.1, layout: [1, 1] },
    bench: { horizon: .74, sun: [-.24, -.22, .40], seed: 18, shape: 'bench', size: 1.62, layout: [2, 1] },
    fork: { horizon: .7, sun: [.28, -.27, .34], seed: 197, shape: 'fork', size: 1.02, layout: [2, 2] },
    lock: { horizon: .76, sun: [-.25, -.26, .44], seed: 142, shape: 'lock', size: .76, layout: [4, 2] },
    terrace: { horizon: .7, sun: [.26, -.22, .33], seed: 87, shape: 'terrace', size: .64, layout: [4, 4] },
    court: { horizon: .66, sun: [-.24, -.23, .38], seed: 61, shape: 'court', size: .52, layout: [8, 4] },
    valley: { horizon: .59, sun: [.24, -.22, .37], seed: 10, shape: 'valley', size: .42, layout: [8, 8] },
    harbor: { horizon: .6, sun: [-.37, -.28, .44], seed: 43, shape: 'harbor', size: .38, layout: [8, 8], lamps: true },
  };

  function scenery(shape, w, h, x, y, u) {
    const P = (points, close = false) => pts(points.map(([a, b]) => [x + a * u, y + b * u]), close);
    const line = (points, opacity = .48) => strokeP(P(points), paper, .9, `opacity="${opacity}"`);
    const plane = (points, color) => fillP(P(points, true), color);
    if (shape === 'folio' || shape === 'bench') {
      const face = [[-190, 24], [-70, -47], [145, -32], [198, 13], [42, 98]];
      let s = plane(face, shape === 'folio' ? '#45352a' : '#473121')
        + plane([[-190, 24], [42, 98], [198, 13], [198, 32], [42, 118], [-190, 43]], '#252027') + line(face.concat([face[0]]), .77);
      if (shape === 'folio') {
        const grid = [[-115, 25], [-19, -29], [102, -10], [125, 14], [34, 65]];
        s += plane(grid, '#624b33') + line(grid.concat([grid[0]]), .84);
        s += ell(x, y - 3 * u, 83 * u, 31 * u, 'none', `stroke="${paper}" stroke-width="1" stroke-dasharray="3 5" opacity=".75"`);
        for (let i = -4; i <= 4; i += 1) s += line([[-84 + i * 13, 31 + i * 3], [18 + i * 13, -22 + i * 3]], .32);
        s += line([[-151, 20], [-112, -.6], [-107, 2], [-146, 24], [-151, 20]], .9);
      } else {
        for (let i = 0; i < 10; i += 1) s += line([[-170 + i * 9, 20 + i * 7], [110 + i * 8, -34 + i * 6]], .26);
        s += line([[-130, 51], [-121, 96], [-99, 103], [-106, 57]], .6)
          + line([[132, 53], [134, 103], [157, 86], [157, 40]], .6);
        s += plane([[-147, 13], [-107, -9], [-111, -14], [-155, 12]], C.a2);
      }
      return s;
    }
    if (shape === 'fork' || shape === 'lock') {
      const track = shape === 'fork'
        ? [[-228, 118], [-96, 26], [-36, 0], [-106, -64], [-78, -70], [0, -17], [139, -67], [166, -57], [29, 1], [89, 27], [232, 116], [192, 136], [0, 24], [-182, 147]]
        : [[-250, 97], [-100, -32], [98, -40], [240, 31], [169, 96], [114, 55], [31, 9], [-49, 21], [-154, 120]];
      let s = plane(track, shape === 'lock' ? '#7b5b39' : '#3e3026') + line(track.concat([track[0]]), shape === 'lock' ? .85 : .48);
      for (let i = -4; i <= 4; i += 1) s += line([[-155 + i * 23, 88], [-46 + i * 22, 18], [92 + i * 11, -7]], .23);
      if (shape === 'lock') s += plane([[-112, 54], [55, 22], [139, 68], [-48, 121]], '#445770')
        + line([[-112, 54], [55, 22], [139, 68], [-48, 121]], 1)
        + line([[-82, 75], [56, 45], [108, 73]], .38);
      return s;
    }
    let s = '';
    if (shape === 'court') s += plane([[-185, 27], [-65, -55], [136, -40], [205, 79], [-115, 109]], '#433021');
    if (shape === 'terrace') {
      const lower = [[-228, 44], [-92, -64], [150, -50], [232, 58], [-124, 118]];
      const upper = [[-160, 38], [-78, -42], [124, -32], [190, 50], [-98, 96]];
      s += plane([[-124, 118], [232, 58], [232, 80], [-124, 140], [-228, 66], [-228, 44]], '#221c2b')
        + plane(lower, '#443122') + line(lower.concat([lower[0]]), .75)
        + plane(upper, '#58402a') + line(upper.concat([upper[0]]), .85)
        + plane([[-98, 96], [190, 50], [190, 62], [-98, 108]], '#2b2330');
      for (let i = -4; i <= 4; i += 1) s += line([[-120 + i * 26, 86 + i], [-26 + i * 26, -38 + i]], .2);
    }
    if (shape === 'bridge' || shape === 'valley') {
      s += fillP(`M${F(x - 43 * u)} ${F(y - 57 * u)} Q${F(x + 174 * u)} ${F(y + 29 * u)} ${F(x - 28 * u)} ${F(y + 82 * u)} Q${F(x - 270 * u)} ${F(y + 150 * u)} ${F(x + 78 * u)} ${h}H${F(x + 180 * u)}Q${F(x - 87 * u)} ${F(y + 163 * u)} ${F(x + 34 * u)} ${F(y + 89 * u)}Q${F(x + 240 * u)} ${F(y + 18 * u)} ${F(x - 28 * u)} ${F(y - 59 * u)}Z`, '#423326');
    }
    for (let i = 0; i < 13; i += 1) {
      const d = i * 12 - 75;
      s += strokeP(`M0 ${F(y + (d + 24) * u)}Q${F(x - 110 * u)} ${F(y + (d - 13) * u)} ${F(x + 39 * u)} ${F(y + d * u)}T${w} ${F(y + (d - 50) * u)}`, i % 3 ? paper : C.a2, i % 3 ? .8 : 1.3, `opacity="${i % 3 ? .21 : .53}"`);
    }
    if (shape === 'court') s += line([[-171, 32], [-67, -40], [128, -28], [188, 73], [-109, 95], [-171, 32]], .8)
      + plane([[-12, -44], [5, -43], [81, 78], [61, 88]], '#20262e');
    if (shape === 'bridge') {
      s += plane([[-260, 112], [-132, 56], [125, -35], [185, -44], [126, -29], [-128, 64], [-260, 121]], '#493725');
      s += line([[-260, 110], [-132, 56], [125, -35], [185, -44]], .95);
      s += line([[-130, 86], [-130, -27], [-121, -31], [-121, 81]], .92) + line([[104, -11], [104, -81], [111, -84], [111, -14]], .82);
      s += strokeP(`M${F(x - 130 * u)} ${F(y - 27 * u)}Q${F(x - 44 * u)} ${F(y + 43 * u)} ${F(x + 104 * u)} ${F(y - 81 * u)}`, paper, 1.1, 'opacity=".8"');
      for (let i = 0; i < 7; i += 1) s += line([[-104 + i * 28, 49 - i * 10], [-104 + i * 28, -14 - i * i * 1.2]], .61);
    }
    if (shape === 'harbor') {
      const slab = [[-250, 112], [-171, -4], [-79, -72], [93, -68], [204, 31], [241, 115]];
      s += plane([[-250, 112], [241, 115], [241, 135], [-250, 132]], '#221c2b')
        + plane(slab, '#4d3524') + line(slab.concat([slab[0]]), .8)
        + plane([[-226, 106], [-158, 4], [-72, -56], [88, -53], [186, 33], [219, 106]], '#5a4029')
        + line([[-226, 106], [-158, 4], [-72, -56], [88, -53], [186, 33], [219, 106], [-226, 106]], .5);
      for (let i = -3; i <= 3; i += 1) s += line([[i * 62 - 8, 106], [i * 52, -50]], .22);
      for (let i = 0; i < 4; i += 1) {
        const a = -129 + 64 * i;
        s += plane([[a, -52], [a + 40, -52], [a + 76, 68], [a + 21, 80]], '#5b422d')
          + line([[a, -52], [a + 40, -52], [a + 76, 68], [a + 21, 80]], .65);
      }
    }
    return s;
  }

  function build(id, cfg, w, h) {
    setPaint();
    const wide = w >= 760;
    // Two compositions, not two crops of a square: leave the copy side of the panorama quiet.
    let u, y, grow = 0;
    if (wide) {
      u = Math.min(w * .00148, h * .00205);
      y = h * .60;
    } else {
      // A phone: the painting is built for the height it is given. Its sun, widgets and ground fill that height.
      const [cols, rows] = cfg.layout;
      const space = cols === 8 ? 34 : cols === 4 ? 61 : 112;
      const half = (cols - 1) / 2 * space + (rows - 1) / 2 * 14 + 30 * cfg.size + 12;
      const top = cfg.sun[1] * 345 - cfg.sun[2] * 250, bottom = 132;
      const room = h - 64 - 58;
      u = Math.max(.4, Math.min(w * .0038, w * .47 / half, room / (bottom - top)));
      y = h - 58 - bottom * u;
      grow = Math.max(0, room - (bottom - top) * u); // spare height goes to the sun, which climbs and swells
    }
    const x = w * (wide ? .704 : .49);
    const high = wide ? h * cfg.horizon : y - 19 * u;
    const [dx, dy, sr] = cfg.sun, sky = { x: x + dx * 230 * u, y: y + dy * 345 * u - grow * .5, r: sr * 250 * u + grow * .3 };
    const R = K.rnd(cfg.seed);
    const ridge = (offset, amp, seed) => K.ridge(w, high + offset * u, amp * u, seed, { step: Math.max(5, w / 130), sharp: .49 });
    const far = ridge(-32, 36, cfg.seed), middle = ridge(-1, 28, cfg.seed + 14), front = ridge(39, 22, cfg.seed + 42);
    let ink = rect(0, 0, w, h, dark) + K.skyBands(w, high + 42 * u, [1.25, 1.2, 1, 1, .8, .8, .85]);
    ink += K.stars(R, w, high, wide ? 68 : 27, sky, 1) + woodSun(sky.x, sky.y, sky.r);
    ink += K.streaks(R, w, high, sky.x, sky.r, u, id === 'bridge' ? 16 : 9, 360 * u);
    ink += K.birds([[sky.x + 1.15 * sky.r, sky.y - .37 * sky.r, 1], [sky.x + 1.43 * sky.r, sky.y - .48 * sky.r, 0]], u, paper);
    const fills = [stone, '#202431', near];
    [far, middle, front].forEach((p, i) => {
      ink += K.fillRidge(p, h, fills[i]) + K.rims(p, sky, u, { reach: sky.r * 4 }) + K.strata(p, [5, 12, 23], u, .13 - .023 * i);
    });
    ink += scenery(cfg.shape, w, h, x, y, u);
    const [cols, rows] = cfg.layout;
    const space = cols === 8 ? 34 : cols === 4 ? 61 : 112;
    for (let row = 0; row < rows; row += 1) {
      const deep = row - (rows - 1) / 2;
      for (let col = 0; col < cols; col += 1) {
        const across = col - (cols - 1) / 2;
        const slip = rows === 2 ? 29 : rows === 8 ? 6 : 13;
        const split = cfg.shape === 'court' ? Math.sign(across) * 11 : cfg.shape === 'harbor' ? Math.sign(across) * 8 : 0;
        const cx = x + u * (across * space * (1 + deep * .026) + deep * slip + split);
        const cy = y + u * (deep * (rows === 8 ? 16 : rows === 2 ? 43 : 33) + across * (cfg.shape === 'lock' ? -5 : 2));
        ink += lamp(cx, cy, cfg.size * u * (1 + deep * .08), id === 'folio');
      }
    }
    if (cfg.lamps) {
      const place = (i) => [x + u * (i - (LAMP_PLACES - 1) / 2) * 52, y + u * (97 + i * .4)];
      for (let i = 0; i < LAMP_PLACES; i += 1) { const [lx, ly] = place(i); ink += slabLamp(lx, ly, u * 1.05, i < (cfg.lit || 0)); }
    }
    if (id === 'bridge' || id === 'harbor') {
      const inset = wide ? 30 * u : 12, bottom = y + (id === 'harbor' ? 79 : 110) * u;
      const corners = [[inset, inset, 1, 1], [w - inset, inset, -1, 1], [inset, bottom, 1, -1], [w - inset, bottom, -1, -1]];
      corners.forEach(([a, b, sx, sy]) => { ink += strokeP(`M${F(a)} ${F(b + 13 * sy)}V${F(b)}H${F(a + 13 * sx)}`, paper, 1, 'opacity=".66"'); });
      if (id === 'harbor') ink += rect(inset + 9, bottom - 17, 32, 7, 'none', `stroke="${paper}" opacity=".45"`);
    }
    return { layers: [{ cls: 'opening-ink', inner: ink }], kind: 'opening' };
  }

  Object.entries(designs).forEach(([id, cfg]) => register(`woodcut${id}`, { build: (w, h) => build(id, cfg, w, h) }));
  // The harbor scene once per number of lit lamps (the page asks for the count it needs).
  for (let n = 1; n <= LAMP_PLACES; n += 1) register(`woodcutharborlit${n}`, { build: (w, h) => build('harbor', Object.assign({}, designs.harbor, { lit: n }), w, h) });
})();
