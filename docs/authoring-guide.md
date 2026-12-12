# Authoring guide: drawing a scene in code

This is the longer how-to behind `SKILL.md`. It follows one scene from a blank file to a finished one, then lists the mistakes we made. Read `SKILL.md` first; it has the short rules.

Every command below is run from the root of this folder. Serve the folder on this computer only with `python3 -m http.server 8000 --bind 127.0.0.1` (any static server works, bound to 127.0.0.1 for a local preview) and open `http://127.0.0.1:8000/...`.

## What a scene is, in one minute

A scene is a function of a width and a height. It returns layers, back to front. Each layer is a string of SVG shapes made from numbers. The engine (`engine/scene.js`) wraps each layer in its own SVG, stacks them, and, if the page asks for day paint, turns every colour into its day colour. A picture is never stored: it is drawn when the page asks, at the size the page asks for.

Three things follow, and the rest of this guide is about them:
1. The scene must be a pure function. Same width and height in, same text out.
2. Because the size is an input, the scene decides how to look at each size.
3. Because the paint is read at every draw, the same scene can be drawn in two paints.

## One scene, from a blank file

We will draw "two peaks": a figure on a ridge, two hill lines, a low sun. It takes about 40 lines.

### Step 1. Write the picture in words, and name the reference

> A small figure stands on a near ridge and looks at a low sun that sits behind a far ridge. The light comes from the sun: every hill edge that faces it has a thin rim. The far ridge is lighter than the near one. On a phone the sun is centred and small. On a wide screen it is larger and sits to the right, and the left is left quiet.

Reference: `examples/scenes/furrows.js` (one sun, two hill lines). The finished look to match: open `examples/index.html`.

### Step 2. Start with the smallest scene that draws

Make `two-peaks.js`. It must call `Scenes.register`. Draw only the sky:

```js
Scenes.register('two-peaks', {
  build(w, h) {
    const K = Scenes.kit;
    return { layers: [{ cls: 'sky', inner: K.skyBands(w, h * .5, [1.6, 1.3, 1.1, .95, .85, .8, .75]) }] };
  }
});
```

Add a script tag for it to `examples/preview.html` (below the other scene files) and open `examples/preview.html?id=two-peaks&w=390&h=520`. You should see seven bands of dark blue grey and nothing below the horizon. If you see another picture, your id is not registered (the engine draws a scene called `dawn` for an unknown id): check the script tag and the id.

### Step 3. Add the layers, one at a time, looking after each

Add the sun layer (`glow`, `streaks`, `sunDiscs`), then the far ridge (`ridge`, `fillRidge`, `rims`, `strata`), then the near ridge and the figure. Look at the picture after each layer. If a layer looks wrong, fix it before you add the next. Two facts that cost us time:
- `ridge()` returns points, not a string. Points are `step` apart (default 5) and start at `x = -5`, so the height of the ridge at `x` is `ridge[Math.round(x / 5 + 1)][1]`.
- `rims()` needs the sun as an object: `{ x, y, r }`. It lights every edge that faces that point.

### Step 4. Make the wide composition on purpose

Add one test, `const wide = w > h * 1.15`, and use it for the few numbers that must change: where the sun is, how big it is, the horizon height, where the figure stands. Open `examples/preview.html?id=two-peaks&w=960&h=540`. Ask whether it looks composed. A wide picture is a different picture.

### Step 5. The finished file

<!-- worked-scene:start -->
```js
(function () {
  'use strict';
  const K = Scenes.kit, C = K.C;
  const { fillP, pts, unit, rnd, skyBands, stars, glow, sunDiscs, streaks, ridge, fillRidge, rims, strata, figLit, shadow } = K;

  function build(w, h) {
    const wide = w > h * 1.15;                                     // two compositions
    const u = unit(w, h), R = rnd(9);                              // seeded: same picture for the same w and h
    const hy = h * (wide ? .56 : .5);                              // horizon
    const sr = Math.min(w, h) * (wide ? .2 : .14);
    const sx = w * (wide ? .72 : .5), sy = hy - sr * .2;
    const sun = { x: sx, y: sy, r: sr };
    const far = ridge(w, hy, 40 * u, 4, { sharp: .6 });             // two ridge lines, the far one lighter
    const near = ridge(w, hy + 50 * u, 30 * u, 11, {});
    const L = [];

    L.push({ cls: 'sky', inner: skyBands(w, hy * 1.02, [1.6, 1.3, 1.1, .95, .85, .8, .75]) + stars(R, w, hy, 40, { x: sx, y: sy, r: sr * 2 }, u) });
    L.push({ cls: 'sun', inner: glow(sx, sy, sr, .85) + streaks(R, w, hy, sx, sr, u, 5, w * .6) + sunDiscs(sx, sy, sr, u) });
    L.push({ cls: 'far', inner: fillRidge(far, h, C.n3) + rims(far, sun, u, { reach: sr * 4 }) + strata(far, [8, 16], u, .07) });

    const fx = w * (wide ? .3 : .26), fy = near[Math.round(fx / 5 + 1)][1] + 2 * u;     // ridge points are 5 px apart and start at x = -5
    L.push({ cls: 'near', inner: fillRidge(near, h, C.n1) + rims(near, sun, u, { reach: sr * 3 })
      + shadow(fx, fy, 22 * u, -1, .3, 2.6, '#05070a', .5) + figLit(fx, fy, 22 * u, -1) });

    return { layers: L };
  }

  Scenes.register('two-peaks', { build });
})();
```
<!-- worked-scene:end -->

### Step 6. Check it

```
node tools/lint-scene.js two-peaks.js
```
Add `<script src="../two-peaks.js"></script>` (adjust the path) to `tools/contract-test.html` above `contract-test.js`, then open that page or run `node tools/run-contract-test.js`. The line should say PASS and the scene count should be one higher than before.

Then take the four renders (phone and wide, night and day) from `examples/preview.html` and look at them. In day paint the sky and sun use their own day colours and the hills go through the colour map. Check that the near ridge is still darker than the far one, that the figure still reads, and that nothing turned black. If a colour is wrong, use one of the two fixes in section 7 of `SKILL.md`.

## The three mistakes we made

1. A paint read once at load instead of at every draw. The first day paint stored `data-paint` in a constant when the file loaded. It worked in a test page that loaded already in day paint, and failed when a visitor switched paint, because pictures built after the switch kept the old colours and the scene files had copies of the constant. The fix was to call a function (`isDay()`) at every draw and to read it inside each scene's `build`, never at the top of the file. The rebuild test in `tools/contract-test.js` catches this: the line "night, day, night again" fails.
2. A colour map that made a wide picture pale. The first map put every night grey, blue and brown into one narrow band of lightness. Every contrast check passed, and the wide picture of a crowd on a field looked washed out, with no dark ground and no shadow depth. The fix was a wider two-part lightness curve, and for the worst scene a hand map. Lesson: the numbers said fine and the picture was weak. Look at every size.
3. Text contrast that passed while the picture was weak (and the reverse). Text over the picture was measured against the real pixels and the lowest ratio was fine, while some day pictures were still muddy. The first measurement also found nine pieces of text under the limit, all of them where text sat over the painting (a masthead, chart numbers). Measure the pixels, and also look.

Smaller ones: two builders wrote to one scratch file; a water layer used the page colour as its darkest band, which by day became paper-coloured stripes (the fix was to name the dark colour directly); a test that was wrong in one browser only turned out to be the test, not the engine.

## Changing the look

The look lives in several places in `engine/scene.js`, which have to be edited together (editing `C` alone does not change the whole look: `skyBands`, `glow` and `sunDiscs` draw from `NIGHT`, `NIGHT_RING` and the day constants):
- the night palette: the object `C` (greys `n1` to `n3`, ambers `a1` to `a5`) and the arrays `NIGHT` (sky bands) and `NIGHT_RING` (glow rings);
- the day palette: `DAY_PAPER`, `DAY_SKY`, `DAY_RING`, `DAY_SUN`, `DAY_CLOUD`, `INK`, and the two lightness curves `DAY_COOL` and `DAY_WARM` of the colour map;
- the per-scene day fixes: the object `DAY_TUNE`;
- the grain: `engine/grain.png` (made by `tools/make_grain.py`) and the rules in `engine/plate.css`.
The Zero to scale scene files write about 380 colours as hex values of their own. They do not follow any of these constants. A new look means editing the palette constants above together, writing new scenes that take their colours from them, and looking at every picture in both paints; the old scenes would need their own edits.

## A note on speed and size

A scene draws in a few milliseconds (median 5.7 ms at a phone size and 6.7 ms at a wide size in a headless browser on a server; see `docs/benefits-and-limits.md`). A scene that makes many hundreds of elements, as the larger Zero to scale scenes do, is more work to draw and to serialise; keep the element count in mind if you target slow phones, and test there.
