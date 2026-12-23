# Authoring guide

The reference behind [SKILL.md](../SKILL.md): how a scene works, the kit, colour and the day theme, sizes, mounting, and what each check proves. **Every command, path and new file in this guide belongs in the skill folder: the one that holds `SKILL.md`** (in a clone of the skills repository, `skills/code-drawn-scenes/`). Go there first. Serve it with `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/...`.

Contents: [What a scene is](#what-a-scene-is) · [Worked example](#worked-example-two-peaks) · [The kit](#the-kit) · [Sizes](#sizes) · [Colour and the day theme](#colour-and-the-day-theme) · [Mounting a scene](#mounting-a-scene) · [Your own helpers](#your-own-helpers) · [Checks and their scope](#checks-and-their-scope) · [Pitfalls](#pitfalls) · [Changing the look](#changing-the-look)

## What a scene is

A scene is a function of a width and a height. It returns layers, back to front. Each layer is a string of SVG shapes made from numbers. The engine (`engine/scene.js`) wraps each layer in its own SVG, stacks the layers, and, when the page asks for the day theme, turns every colour into its day colour. A picture is never stored: it is drawn when the page asks, at the size the page asks for. Three things follow:

1. A scene must be a pure function: the same width, height and theme give the same text from the same engine.
2. The size is an input, so the scene decides how to look at each size.
3. The theme is read at every draw, so one scene can be drawn in two themes.

## Worked example: two peaks

A figure on a ridge, two hill lines and a low sun, about 40 lines.

**1. Write the picture in words.** "A small figure stands on a near ridge and looks at a low sun that sits behind a far ridge. The light comes from the sun: every hill edge that faces it has a thin rim. The far ridge is lighter than the near one. On a phone the sun is centred and small. On a wide screen it is larger and sits to the right, and the left is left quiet." The closest example is `examples/scenes/furrows.js` (one sun, two hill lines).

**2. Start with the smallest scene that draws.** Save `two-peaks.js` in the skill folder, beside `SKILL.md`:

```js
Scenes.register('two-peaks', {
  build(w, h) {
    const K = Scenes.kit;
    return { layers: [{ cls: 'sky', inner: K.skyBands(w, h * .5, [1.6, 1.3, 1.1, .95, .85, .8, .75]) }] };
  }
});
```

Add `<script src="../two-peaks.js"></script>` below the other scene files in `examples/preview.html` and open `http://127.0.0.1:8000/examples/preview.html?id=two-peaks&w=390&h=520`. You see seven bands of dark blue-grey and nothing below the horizon. If you see another picture, the id is not registered (the engine draws a scene called `dawn` for an unknown id): check the script tag and the id.

**3. Add the layers one at a time and look after each:** the sun (`glow`, `streaks`, `sunDiscs`), the far ridge (`ridge`, `fillRidge`, `rims`, `strata`), then the near ridge and the figure. `ridge()` returns points, not a string; they are `step` apart (default 5) and start at `x = -5`, so the height of the ridge at `x` is `ridge[Math.round(x / 5 + 1)][1]`. `rims()` needs the sun as `{ x, y, r }`.

**4. Compose the wide picture on purpose.** One test, `const wide = w > h * 1.15`, picks the few numbers that change: where the sun is and how big, the horizon, where the figure stands. Open `...&w=960&h=540` and ask whether it looks composed. A wide picture is a different picture.

**5. The finished file:**

```js
(function () {
  'use strict';
  const K = Scenes.kit, C = K.C;
  const { unit, rnd, skyBands, stars, glow, sunDiscs, streaks, ridge, fillRidge, rims, strata, figLit, shadow } = K;

  function build(w, h) {
    const wide = w > h * 1.15;                                     // two compositions
    const u = unit(w, h), R = rnd(9);                              // seeded: the same picture for the same w and h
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

**6. Check it** as in [Checks and their scope](#checks-and-their-scope): `LINT PASS`, the rebuild test with one more scene, then four renders (phone and wide, night and day). By day, check that the near ridge is still darker than the far one, that the figure reads, and that nothing turned black.

## The kit

`Scenes.kit` holds the parts every scene uses. Each returns a string of SVG unless noted. The last argument `ex` is an optional string of extra attributes, such as `'opacity=".5"'`.

| Group | Parts |
|---|---|
| Shapes | `rect(x, y, w, h, fill, ex)`, `circ(x, y, r, fill, ex)`, `ell(x, y, rx, ry, fill, ex)`, `fillP(d, fill, ex)` a filled path, `strokeP(d, stroke, strokeWidth, ex)` a line, `pts([[x, y], ...], close)` makes path text `d` from points, `lerp(a, b, t)`, `F(n)` rounds to one decimal |
| Size and chance | `unit(w, h)` a size scale: 1 when the picture is 390 wide and at least 490 tall (the smaller of the two ratios decides), never below 0.34 or above 1.5; `rnd(seed)` a seeded random function |
| Sky and light | `skyBands(w, horizonY, weights)` seven hard bands from the top to the horizon (`weights` is seven numbers); `stars(R, w, horizonY, count, avoid, u)` stars and small crosses over the top three quarters above the horizon (`avoid` is one circle `{x, y, r}` to keep clear, or `null`; it draws nothing by day but uses the same random numbers in both themes, so the layout does not change); `birds(list, u)` with `[[x, y, size], ...]`, size 0 or 1; `glow(cx, cy, r, squash, from)` six flat rings around a point; `sunDiscs(cx, cy, r, u, rings)` four stepped discs; `streaks(R, w, horizonY, sx, sr, u, count, spread)` long flat clouds lit from below |
| Land | `ridge(w, baseY, amplitude, seed, options)` returns a list of points (not a string); options `sharp` 0 to 1, `rough`, `slope`, `step` (default 5; points start at `x = -step`), `dip`; `fillRidge(points, bottomY, fill)`; `rims(points, sun, u, { reach })` a thin line of light on every edge that faces the sun (ridge points only); `strata(points, [offsets], u, opacity)` hairlines under a ridge; `farBanks(w, h, y, seed, colors)` broad cuts for the far side of a landscape; `quietBank`, `roadModel` are used by the larger scenes: read `engine/scene.js` |
| Things and figures | `pylon(x, baseY, height, stroke, opacity)`, `wire(x1, y1, x2, y2, sag, stroke, opacity)`, `figLit(x, y, height, sunSide)` a small amber figure (`sunSide` is -1 or 1), `figDark(x, y, height)`, `shadow(x, y, height, dx, dy, length, color, opacity)` |
| Colour | `C` named colours: `n1`, `n2`, `n3` (night greys, `n3` the lightest), `a1` to `a5` (ambers, `a1` the brightest), `ground`; `isDay()` true when the day theme is on; `dayNative('#hex')` keeps a colour out of the day map (see below) and returns it; `NIGHT`, `INK`, `DAY_PAPER` the engine's palette constants |

`glow` rings are always amber (brown-orange at night, pale gold by day), so for a cool moon draw your own with `circ`. Beyond the kit, any SVG path text works in `fillP` and `strokeP`, arcs (`A`) included, and the last argument can carry a `transform`:

```js
const x = 100, y = 100, r = 60;   // outer arc, then a narrower arc back; rotated 25 degrees
const crescent = K.fillP(`M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}A${r * .62} ${r} 0 0 1 ${x} ${y - r}Z`, '#e8ecf2', `transform="rotate(25 ${x} ${y})"`);
```

By day this pale fill turns to ink unless you give it a day colour wrapped in `dayNative` (see the day theme below). `examples/scenes/headland.js` uses most of these parts in 75 lines.

## Sizes

- **Test at two sizes at least:** 390 by 520 and 960 by 540. The contract test builds at 390 by 532 and 1280 by 800.
- **Phone and wide are two compositions.** The scene gets the real `w` and `h`. The examples use `const wide = w > h * 1.15`. Draw the phone size first and finish it, then the wide size. To keep a side quiet for text, make it darker and plainer with fewer shapes; a flat rectangle at opacity .06 to .1 works, but look at it in the day theme, where shade steps turn into heavy tan panels.
- **Build at the size you show.** The plate is built with `preserveAspectRatio="xMidYMid slice"`. If the box has another shape than the size the scene was built at, the edges are cut. A box 136 by 194 is not a 390 by 520 picture: build at 136 by 194, or at a size with the same ratio (390 by 556).
- **Small pictures.** At a card 286 px wide, a plate built at 960 is shown at 0.3 of its size. Hairlines and strokes of a few pixels vanish; large masses survive. Check the picture at the size it will be shown. A stroke 6 px wide at 960 is under 2 px wide at 286; thinner ones disappear.
- **Fewer parts read better small.** Count the drawn shapes of a picture in the browser console with `document.querySelectorAll('.plate path, .plate rect, .plate circle, .plate ellipse').length`; the sky bands, glow rings and sun discs from the kit are part of that count.
- **Full-window plates.** When the width is 760 or more and equals the window's inner width, `Scenes.plate` makes the plate at least as tall as the window. When you capture a picture, make the browser window the same size as the box, or no taller.

## Colour and the day theme

Keep the colours of one picture to a few: the night greys `n1` to `n3`, the ambers, black for shadows (`#05070a`), white for hairlines (`#fff`, drawn faint). Light comes from one place; every edge that faces it gets a rim; shadows run away from it. Two traps at night: a dark subject drawn in `C.n1` all but vanishes against the sky, so use `C.n3` or lighter with a faint white hairline along its edge; and anything below the horizon must be painted all the way down to `h`, or the plate colour shows as a pale strip.

**One accent.** The look is one amber accent on greys. Each extra hue needs its own day colour (below) and moves the picture away from that single-accent look, so start with one subject and one colour and add a hue only when the picture needs it.

**The day theme.** The page chooses the theme: it is on when `<html>` has `data-paint="day"`. The engine reads that at every draw and keeps nothing from the other theme. To switch, set or remove the attribute and build the picture again. Colours go in `fill=`, `stroke=` and `stop-color=` attributes as hex or `rgb()`, never in `style=` or CSS: the day map reads only those attributes.

In the day theme the sky bands, glow rings and sun discs use their own day colours. Every other colour passes through the colour map. By lightness and hue, the map does this:

| Colour in the scene | Becomes by day |
|---|---|
| Pale, not very saturated (lightness .8 or more, saturation under .5): white, pale grey, pale blue | ink (a near-black brown): hairlines and pale fills turn dark |
| Warm (hue 8 to 58, saturation .2 or more) and dark (lightness under .3) | the same hue, lifted to a sunlit mid-tone |
| Warm and lighter (the bright ambers) | unchanged |
| Cool (blue, green, violet, grey) and dark (lightness under .45) | a warm taupe, lighter for lighter inputs; the hue is lost |
| Cool and mid or light (lightness .45 or more, not pale) | ink |

So only warm colours survive the map; saturated cool colours do not: a light blue becomes black, a dark blue becomes taupe, and a grey with no clear hue follows the cool rows. A scene with cool hues needs a day colour of its own for each, and the map is a rule of thumb: look at every day picture. There are two fixes.

1. **Inside the scene.** Ask `Scenes.kit.isDay()`, write your own colours for the day and wrap each in `Scenes.kit.dayNative('#hex')`, which tells the map to leave that colour alone. The protection is kept for the rest of the page's life and applies to every scene, so choose colours no other scene uses. `examples/scenes/moon-lake.js` does this.
2. **For a whole scene, in the engine.** Open `engine/scene.js`, find `const DAY_TUNE = {` and add an entry keyed by the scene id: `'my-scene': { map: { '#0e131b': '#c9b392', 'sea:#1a2331': '#bfa785' } }`. A key is a lower-case hex colour, or a layer class, a colon and a hex colour (`sea:#1a2331`) to change that colour only in the layer whose first class name is `sea`. The new value is used as written. The engine has five such entries as models.

Colours that must match something outside the repository (a site's brand colours) are copied by hand as hex values; nothing in the engine checks them. Give each its own day colour with `dayNative`.

## Mounting a scene

```html
<link rel="stylesheet" href="engine/plate.css">
<div id="box" style="position:relative;width:390px;height:520px"></div>
<script src="engine/scene.js"></script>
<script src="engine/scenes/raft.js"></script>   <!-- the larger example scenes; leave out any you do not need -->
<script src="my-scene.js"></script>
<script>document.getElementById('box').appendChild(Scenes.plate('my-scene', 390, 520));</script>
```

`Scenes.plate(id, w, h)` returns a `div.plate`. The box must be `position: relative` and have a size, and the plate fills it. To switch the theme:

```js
document.documentElement.setAttribute('data-paint', 'day');   // or removeAttribute('data-paint') for night
box.replaceChildren(Scenes.plate('my-scene', 390, 520));      // build it again; a picture already on the page keeps its old colours
```

An id that is not registered draws the engine's `dawn` scene (an id that starts with `woodcut` throws instead). `Scenes.ids()` lists the registered ids and `Scenes.isDay()` says which theme is on. A scene may also register an `enter(plate, delay, ctx)` function for an arrival animation; the examples do not use it. The grain is not drawn in SVG: it is a 160 by 160 PNG tile (`engine/grain.png`) laid over every plate by `engine/plate.css`; `python3 tools/make_grain.py out.png` writes the same file byte for byte.

**A still picture of a scene** (for a card or a slide): `examples/preview.html` shows one scene at an exact size in `#box`, so a screenshot of `#box` is the picture. With Playwright installed, save this as `capture.cjs` in the skill folder and run `node capture.cjs` while the server from the README is running:

```js
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 });
    await page.goto('http://127.0.0.1:8000/examples/preview.html?id=furrows&w=960&h=540&paint=day');
    await page.locator('#box').screenshot({ path: 'furrows-wide-day.png' });
  } finally {
    await browser.close();
  }
})();
```

It writes `furrows-wide-day.png`. For your own scene, load its file in `examples/preview.html` as above and change the id.

**Judging a picture beside another.** Open the reference and your scene at the same size and theme, for example `preview.html?id=furrows&w=390&h=520` and `preview.html?id=my-scene&w=390&h=520`, in two windows side by side. Ask of each: is it one painted world, where does the eye go first, is anything muddy, pale or empty, does the day picture still look like the same place.

## Your own helpers

The kit has no helpers for a rope, a ring, a hoop, a rectangle with a lit edge or a strip in perspective, and `rims()` works only on ridge points. Write them as small functions that return SVG strings, and hand-draw a thin `strokeP(d, C.a2, 1)` on every edge that faces the sun. Several scenes can share one helper file: put it in its own `.js` file that attaches to `window` (or `Scenes.kit`), load it before the scenes that use it, and add its script tag in the same order to `examples/preview.html` and `tools/contract-test.html`. `tools/lint-scene.js` treats every file as a scene file, so a helper file is linted by the same rules.

## Checks and their scope

Run them in this order and keep the result lines.

1. **Lint.** `node tools/lint-scene.js path/to/scene.js` needs only Node. It reads the source for a fixed list of patterns: text, images, filters, gradients, element ids, unseeded random, inline styles. It must print `LINT PASS`. It does not run the scene.
2. **Rebuild test.** Add your script tag to `tools/contract-test.html` above `contract-test.js` and open `http://127.0.0.1:8000/tools/contract-test.html`, or run `node tools/run-contract-test.js` (it needs Playwright: `npm i playwright && npx playwright install chromium`; if Playwright is installed elsewhere set `NODE_PATH` to that `node_modules`; options `--browser webkit` and `--port 4244`). The page lists every registered scene at 390 by 532 and 1280 by 800, plus five small crops at three steps and one square picture. It builds each picture twice, switches to the day theme and back, and compares the picture markup as text. It prints `PASS` with the counts or `FAIL` with the first difference. `FAIL ... night built twice` means something in a scene is random or reads the clock; `FAIL ... night, day, night again` means something was kept from the other theme. Your scene should raise the scene count by one. It also runs every scene's entry animation in five box shapes and checks that each pivot and clip edge stays on its point of the picture; `FAIL entry of ...` names the one that moved. In your own `enter`, turn picture points into box pixels with `plate.__at([x, y])`. It does not compare pixels, other browsers with each other, or other machines.
3. **Look.** Open `examples/preview.html?id=my-scene&w=390&h=520` and `&w=960&h=540`, each also with `&paint=day`, and look at all four. Re-run steps 1 and 2 after every change. A page can pass every check and still show a weak picture.
4. **Text over a picture.** If text will sit on the picture, measure it: `node tools/measure-contrast.js examples/preview.html --query "?id=my-scene&w=960&h=540&text=1" --width 960 --height 540`, and for the day theme add `&paint=day` inside the quotes and `--scheme light` outside. Aim for 4.5 to 1 or better.
5. **Tool self-test.** `node tools/test-tools.js` tests the two browser tools themselves. `examples/text-demo.html` shows a contrast pass and a fail.

### Measuring text contrast

The method. For one page in this folder, at one window size, 600 ms after load, the tool takes every text node with a visible box inside the window. For each box it takes the text colour (with the opacity of the element and its parents multiplied in), makes all text transparent, takes a screenshot, reads every second pixel inside the box and works out the contrast ratio of the text colour over each pixel. It reports the ratio at the 3rd percentile: 3 percent of the sampled pixels have a lower ratio, so a few bright pixels under a word (a star) do not fail it.

What a PASS says: every measured viewport text box reached the ratio at its 3rd-percentile pixel. It says nothing about text size, hover and focus states, other window sizes, or anything in this list:
- Reported as `NOT MEASURED`: a canvas, an image, a video, a form field, SVG text, `::before` and `::after` text, text outside the window.
- Refused (`CONTRAST FAIL`): a text colour that is not rgb or rgba (lab, oklch), text filled by a background (`background-clip: text`), a parent with a filter or blend mode. A plain rgb `-webkit-text-fill-color` is measured.
- Never detected, check by hand: text that appears later (a menu, an animation, a state after a click), anything drawn in `currentColor` (icons, borders, which change in the tool's screenshot), opacity on a group, text covered by another element, other window sizes, hover and focus.
- It fails when it measures nothing, when the page does not load or reports an error, and when `--min` is not a number above 0 and not above 21.

## Pitfalls

- **Reading the theme once.** A theme read into a constant when the file loads works on a page that loads in day and fails when a visitor switches, because pictures built after the switch keep the old colours. Call `isDay()` at every draw, inside `build`, never at the top of the file. The rebuild test catches this ("night, day, night again").
- **A colour map that makes a wide picture pale.** If every night grey, blue and brown lands in one narrow band of lightness, every contrast check passes and the picture looks washed out, with no dark ground and no shadow depth. Look at every size, not only the numbers.
- **Contrast that passes while the picture is weak, and the reverse.** Text over a picture can pass while the day picture is muddy. Measure the pixels, and also look.

## Changing the look

The look lives in several places in `engine/scene.js`, which have to be edited together; editing `C` alone does not change the whole look, because `skyBands`, `glow` and `sunDiscs` draw from `NIGHT`, `NIGHT_RING` and the day constants, not from `C`:
- the night palette: the object `C` (greys `n1` to `n3`, ambers `a1` to `a5`) and the arrays `NIGHT` (sky bands) and `NIGHT_RING` (glow rings);
- the day palette: `DAY_PAPER`, `DAY_SKY`, `DAY_RING`, `DAY_SUN`, `DAY_CLOUD`, `INK`, and the two lightness curves `DAY_COOL` and `DAY_WARM` of the colour map;
- the per-scene day fixes: the object `DAY_TUNE`;
- the grain: `engine/grain.png` (made by `tools/make_grain.py`) and the rules in `engine/plate.css`.

The sky, glow and sun discs cannot be recoloured for one scene: a scene chooses their size and position only, and the night glow rings are a dark brown mass behind any subject. The scenes in `engine/scenes/` write about 380 colours as hex values of their own, which none of these constants reach, so a new look means new scenes that take their colours from the constants, and a look at every picture in both themes.

A scene with many hundreds of elements is more work to draw and to serialise: test on slow phones if you target them.
