---
name: code-drawn-scenes
description: Teaches an AI assistant to draw flat, hard-edged pictures as short programs (SVG built from numbers) in layers, for a phone and for a wide screen, with a second "day" paint, and to check them (rebuild twice and compare, switch paint and back, look at real renders, measure text over a picture). Use when the user wants pictures that live in code, can be tested like code, and can be repainted in a second theme. Do not use for photos, portraits, logos, or soft painted art.
---

# Code-drawn scenes

This skill shows you how to draw pictures the way the Zero to scale project drew its 39: each picture is a small function that returns layers of SVG shapes, and a tiny engine puts them on the page. There are no per-scene raster images: every picture is drawn by the code when the page asks (the print grain is one small PNG tile, and `docs/gallery.png` is a screenshot). This file is written to be read top to bottom. If your tool has no skill loader, just read it as instructions.

Everything below is true of the engine in this folder (`engine/`). Where a step uses a file, the path is from the root of this folder. If you got only this one file and not the folder, get the folder first (see README.md); the steps need the engine, the tools and the examples.

## 1. When to use this, and when not to

Use it when:
- the pictures are flat scenes with hard edges: landscapes, rooms, objects, small figures, light and shadow in steps;
- you want the same picture every time for the same width and height, so you can test it;
- you want a second colour scheme (day and night) without drawing again;
- the pictures must be small and live on a web page with no image host.

Do not use it for photographs, portraits or faces, logos, painted textures, or soft blurred light. The look has no text, no gradients (only hard steps), no blur and no faces. If the user wants those, say so and use another tool. This method also needs a browser: the engine builds its pictures with `document` and `DOMParser`, so a scene cannot run in plain Node.

Say this to the user before you start: the engine in this folder has ONE look (amber light on a night ground, with a paper-colour day paint). A different look means new colours and new scenes. Section 10 says how.

## 2. Start from words and a reference, never from code

Before you write any code, write down the picture in five or six sentences: what is in it, where the light comes from, what the eye should find first, what is in front and what is far. Ask the user for a reference: a sketch, a photo of a similar scene, or one of the pictures in `examples/`. If nobody is there to ask, take the closest example scene as the reference and say so in your summary. Look at the reference. Then look at `examples/index.html` (open it from any static server) to see what the finished look is.

Decide these before the first line of code:
- the horizon height and where the sun (the light source) sits, as fractions of the picture;
- the layers, back to front (sky, sun, far hills, near hills, objects, figures);
- one thing that is the subject, and where the quiet area is, so text can sit there later.

## 3. The scene function

A scene is a function of the width `w` and the height `h`, in pixels. It returns an object with a list of layers, back to front:

```js
Scenes.register('my-scene', {
  build(w, h) {
    const K = Scenes.kit, C = K.C;
    const u = K.unit(w, h);                        // a size scale: 1 at 390 by 490, never below 0.34 or above 1.5
    return { layers: [
      { cls: 'sky', inner: K.skyBands(w, h * .6, [1, 1, 1, 1, 1, 1, 1]) },      // seven numbers: the weight of each band
      { cls: 'sun', inner: K.sunDiscs(w * .5, h * .5, 60 * u, u) },
    ] };
  }
});
```

- `Scenes.register(id, { build })` adds a scene. The id must be lower case letters, digits and hyphens, starting with a letter. Registering the same id twice throws.
- `inner` is a string of SVG elements (no `<svg>` wrapper). The engine wraps every layer in its own `<svg viewBox="0 0 w h">` inside a `div`, so any layer can be moved or hidden alone. `cls` becomes the layer's class name (`pl-sky`).
- Draw in the picture's own pixel space: x from 0 to `w`, y from 0 to `h`.
- Colours go in `fill=` and `stroke=` attributes, written as hex (`#ffb020`). Do not put colours in `style=` or in CSS: the day paint (section 7) only sees those attributes.
- Use `K.rnd(seed)` for anything random. It gives the same numbers every time for the same seed. Never use `Math.random`, `Date` or the clock: the test in section 9 would fail.
- Put a scene file in its own `.js` file that calls `Scenes.register`. Load it after `engine/scene.js`.

## 4. The kit of shared parts

`Scenes.kit` holds the parts every scene uses. Use them before you write shapes by hand. Each returns a string of SVG, except where noted.

Shapes (the last argument `ex` is an optional string of extra attributes, such as `'opacity=".5"'`):
- `rect(x, y, w, h, fill, ex)`, `circ(x, y, r, fill, ex)`, `ell(x, y, rx, ry, fill, ex)`
- `fillP(d, fill, ex)` a filled path, `strokeP(d, stroke, strokeWidth, ex)` a line
- `pts([[x, y], ...], close)` makes the path text `d` from points; `lerp(a, b, t)`; `F(n)` rounds to one decimal

Light and sky:
- `skyBands(w, horizonY, weights)` seven hard bands, from the top to the horizon (`weights` is seven numbers)
- `stars(R, w, horizonY, count, avoid, u)` stars and small crosses scattered across the whole width in the top three quarters above the horizon; `avoid` is one circle `{x, y, r}` to keep clear, or `null`; there is no way to keep a whole side free of stars except to draw something over them or to use fewer; draws nothing by day
- `birds(list, u)` where `list` is `[[x, y, size], ...]`, size 0 or 1
- `glow(cx, cy, r, squash, from)` six flat rings around a point, from the largest (3.3 times `r`) to the smallest (1.25 times `r`); `squash` flattens them (1 is round, .85 is a little flat); `from` skips that many of the largest rings (default 0). The rings are always amber (brown-orange at night, pale gold by day), so for a cool moon draw your own with `circ`; `sunDiscs(cx, cy, r, u, rings)` four stepped discs
- `streaks(R, w, horizonY, sx, sr, u, count, spread)` long flat clouds lit from below

Land:
- `ridge(w, baseY, amplitude, seed, options)` returns a list of points (not a string) along a hill line. Options: `sharp` 0 to 1 (more pointed), `rough`, `slope` (tilts the line), `step` (distance between points, default 5; points start at `x = -step`), `dip` (a notch).
- `fillRidge(points, bottomY, fill)` fills below a ridge
- `rims(points, sun, u, { reach })` a thin line of light on every edge of a ridge line that faces the sun; `sun` is `{x, y, r}`. It works only on a list of ridge points. For any other lit edge (a tree, a roof) draw a thin `strokeP(d, C.a2, 1)` yourself.
- `strata(points, [offsets], u, opacity)` hairlines under a ridge

Things and figures: `pylon(x, baseY, height, stroke, opacity)`, `wire(x1, y1, x2, y2, sag, stroke, opacity)`, `figLit(x, y, height, sunSide)` a small amber figure (sunSide is -1 or 1), `figDark(x, y, height)`, `shadow(x, y, height, dx, dy, length, color, opacity)` a long thin shadow.

Colour tokens: `K.C` holds named colours: `n1`, `n2`, `n3` (night greys, `n3` the lightest), `a1` to `a5` (ambers, `a1` the brightest), and `ground`. Use these names, not new hex values, when you can.

Beyond the kit: any SVG path text works in `fillP` and `strokeP`, arcs (`A`) included, and the last argument can carry a `transform`. A crescent moon, for example:

```js
const x = 100, y = 100, r = 60;   // outer arc, then a narrower arc back; rotated 25 degrees
const crescent = K.fillP(`M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}A${r * .62} ${r} 0 0 1 ${x} ${y - r}Z`, '#e8ecf2', `transform="rotate(25 ${x} ${y})"`);
```

(By day this pale fill would turn to ink; see section 7.) Whatever you draw by hand, keep to the rules in section 9 step 1.

`examples/scenes/headland.js` uses most of these parts in 75 lines. Read it.

## 5. Compose for a phone and for a wide screen

A phone picture is tall. A wide picture is a different composition, not the first one stretched. The engine gives your scene the real `w` and `h`, and your scene decides:

```js
const wide = w > h * 1.15;                      // the test the examples use
const sx = w * (wide ? .76 : .55);              // the sun: large and at the right on a wide screen, small and centred on a phone
```

Plan both before you draw. On a wide screen leave the side where text will go quiet (darker, fewer shapes). Look at `examples/scenes/furrows.js`: it draws the same field twice in two different ways. Draw the phone size first and finish it, then the wide size. To keep a side quiet for text, make that side darker and plainer, with fewer shapes; a hard shade step (a flat rectangle with low opacity, as `furrows.js` does) works, but start at opacity .06 to .1 and look at it in day paint, where shade steps turn into heavy tan panels.

Test at two sizes at least: 390 by 520 and 960 by 540 (the gallery uses these).

## 6. Colour as named tokens

Keep the colours of one picture to a few: the night greys `n1` to `n3`, the ambers, black for shadows (`#05070a`), white for hairlines (`#fff`, drawn faint). White strokes and fills are right for the night paint; the day paint turns them to ink. Two traps: a dark subject (a tree, a hut) drawn in `C.n1` all but vanishes against the night sky, so use `C.n3` or lighter greys with a faint white hairline along its edge; and anything below the horizon must be painted all the way down to `h`, because whatever you leave unpainted shows the plate colour (dark by night, paper by day) as a pale strip. Light comes from one place; every edge that faces it gets a rim. Shadows run away from it.

## 7. A second paint (day)

The page chooses the paint. Day paint is on when the `<html>` element has `data-paint="day"`; with the attribute absent the pictures are in night paint. The engine reads that attribute every time it builds a picture. It keeps nothing from the other paint. So to switch, set or remove the attribute and build the picture again.

How the day paint is made: in day paint the sky bands, the glow rings and the sun discs use their own day colours, and every other colour in your scene goes through a colour map when the picture is made: night greys and blues become warm taupe (the far ground lightest), warm dark browns become pale sunlit tints, white and pale line work becomes ink, and the bright ambers stay. The map reads only `fill`, `stroke` and `stop-color` attributes written as hex or `rgb()`.

The map gets some things wrong. The common case is a pale FILLED shape, such as a moon: the map turns it black. There are two ways to fix a case:
1. Inside the scene: ask `Scenes.kit.isDay()` and write your own colours for the day, and wrap each one in `Scenes.kit.dayNative('#hex')`, which tells the map to leave that colour alone. The protection is kept for the rest of the page's life and applies to every scene, so pick colours that no other scene uses. `examples/scenes/moon-lake.js` does this.
2. For a whole scene, in the engine file: open `engine/scene.js`, find `const DAY_TUNE = {` and add an entry keyed by the scene id: `'my-scene': { map: { '#0e131b': '#c9b392', 'sea:#1a2331': '#bfa785' } }`. A key is a hex colour (lower case), or a layer class, a colon and a hex colour (`sea:#1a2331`) to change that colour only in the layer whose first class name is `sea`. The new value is used as written. The engine has five such entries as models.

Always look at the day picture. The map is a rule of thumb, not a guarantee. In the Zero to scale set, five scenes needed hand fixes and three day pictures are still weaker than the rest.

## 8. The grain, and how the page mounts a picture

The print grain is not drawn in SVG. It is a 160 by 160 PNG tile (`engine/grain.png`) laid over every plate by CSS in `engine/plate.css`. `tools/make_grain.py` writes that same file byte for byte (`python3 tools/make_grain.py out.png`).

To put a picture on a page:

```html
<link rel="stylesheet" href="engine/plate.css">
<div id="box" style="position:relative;width:390px;height:520px"></div>
<script src="engine/scene.js"></script>
<script src="engine/scenes/build.js"></script>   <!-- the Zero to scale scene files; leave out any you do not need -->
<script src="my-scene.js"></script>
<script>document.getElementById('box').appendChild(Scenes.plate('my-scene', 390, 520));</script>
```

`Scenes.plate(id, w, h)` returns a `div.plate`; the box must be `position: relative` and have a size, and the plate fills it. Build at the size you show it. (One exception to know about: when the width is 760 or more and equals the window's inner width, the engine makes the plate at least as tall as the window, because a full-window picture should fill the window.) To switch the paint:

```js
document.documentElement.setAttribute('data-paint', 'day');   // or removeAttribute('data-paint') for night
box.replaceChildren(Scenes.plate('my-scene', 390, 520));      // build it again; a picture already on the page keeps its old colours
```

If you ask for an id that is not registered, the engine draws its own scene called `dawn` instead (an id that starts with `opening` throws an error). Check the id if a picture is not the one you expect. Other entry points: `Scenes.ids()` lists the registered ids; `Scenes.isDay()` says which paint is on. Scenes may also register an `enter(plate, delay, ctx)` function for an arrival animation; the examples do not use it.

## 9. How to check your work

Do all of these, in this order. Paste the result lines for the human.

1. Read the source against the rules: `node tools/lint-scene.js path/to/my-scene.js`. It looks for text, images, filters, gradients, element ids, unseeded random and inline styles. It must say `LINT PASS`.
2. Rebuild test. Add a script tag for your scene file to `tools/contract-test.html`, above `contract-test.js`. Open the page (`python3 -m http.server 8000 --bind 127.0.0.1` from this folder, then `http://127.0.0.1:8000/tools/contract-test.html`; it also opens straight from the file system), or run `node tools/run-contract-test.js` if Playwright is installed (`--browser webkit` for WebKit, `--port 4244` to choose the port). The script tag paths are relative to the page, so for a scene file in the root of this folder write `<script src="../my-scene.js"></script>` in `tools/contract-test.html` and in `examples/preview.html`. The count it prints is every registered scene (the 39 Zero to scale scenes, the 3 examples, and yours) at two sizes, plus 30 strips and 1 square picture; your scene should raise the scene count by one. It builds every picture twice, then switches to day paint and back, and compares the text of the pictures. It prints one line: `PASS` with the counts, or `FAIL` with the first difference. A FAIL on "night built twice" means something in your scene is random or reads the clock. A FAIL on "night, day, night again" means something was kept from the other paint.
3. Look at real renders. Open `examples/preview.html?id=my-scene&w=390&h=520` and again with `&w=960&h=540`, and with `&paint=day` for each (add your script tag to `preview.html` first). Take a screenshot of each of the four. Look at every one yourself. Re-run steps 1 and 2 after every change to the scene. Ask: is it one painted world; where does the eye go first; is anything muddy, pale or empty; does the wide picture look composed, not stretched; does the day picture still look like the same place?
4. If text will sit on the picture, measure it. Night, a line of test text over the left side of your scene (the page lays it there for `text=1`):

   ```
   node tools/measure-contrast.js examples/preview.html --query "?id=my-scene&w=960&h=540&text=1" --width 960 --height 540
   ```

   Day (the paint goes inside the quotes, the scheme outside):

   ```
   node tools/measure-contrast.js examples/preview.html --query "?id=my-scene&w=960&h=540&text=1&paint=day" --width 960 --height 540 --scheme light
   ```

   For your own page: `node tools/measure-contrast.js your-page.html --query "?paint=day" --scheme light` (the page must be a file in this folder). What it measures: the text boxes in the window you give it, 600 ms after the page loads; it hides the text colour, takes a screenshot, reads every second pixel behind each box, and prints the contrast ratio at the 3rd-percentile pixel (3 percent of the sampled pixels are lower than that number). Aim for 4.5 to 1 or better. PASS says only that every measured box reached the ratio. What it cannot see: it prints a NOT MEASURED line when the page has a canvas, an image, a video, a form field, SVG text, `::before` or `::after` text, or text outside the window (it reads none of that text; check it by eye). Always manual, never detected: text shown later (a menu, an animation, a click); anything drawn in `currentColor` (the tool hides the text colour, so icons and borders change in its screenshot); opacity on a group and overlapping elements; other window sizes; hover and focus. It refuses (FAIL) when it measured no text at all, when the page did not load or reported an error or a failed file, when `--min` is not a number from above 0 to 21, and when text uses a colour or fill it cannot read (lab, oklch, a background-clip text gradient, a filter or blend mode on a parent); a plain rgb text-fill override is measured. A page can pass this and still have a weak picture, so step 3 is not optional. (`examples/text-demo.html` shows a pass and a fail. If no text will sit on the picture, say so and skip this step. `node tools/test-tools.js` tests the tools themselves.)

## 10. What to show the human before you call it done

Show pictures, not a list of checks:
- your scene at the phone size and the wide size, in night and in day: four pictures, side by side;
- next to the reference, or next to the closest example scene, at the same size;
- the result lines from steps 1 and 2, and from step 4 if there is text;
- a plain list of what is weak. If a picture is weak, say so and do not describe it as finished.

If the user wants a different look (other colours, other light), tell them what that costs. The look lives in the palette constants of `engine/scene.js`, which are several, not one: `C` (greys and ambers), `NIGHT` (the sky bands) and `NIGHT_RING` (the glow rings), the day constants (`DAY_PAPER`, `DAY_SKY`, `DAY_RING`, `DAY_SUN`, `DAY_CLOUD`, `INK`), and, further down the file, the colour map (`DAY_COOL`, `DAY_WARM`, `DAY_EXACT`) and `DAY_TUNE`. `skyBands`, `glow` and `sunDiscs` draw from `NIGHT`, `NIGHT_RING` and the day constants, not from `C`, so editing `C` alone does not change the whole look, even for new scenes. The 39 Zero to scale scenes also write about 380 hex colours of their own, which none of these constants reach. A new look means editing all of the palette constants together, writing new scenes from them, and checking every picture in both paints.

## 11. What this method does not do

- It does not make photographs, portraits, faces, text in a picture, soft light or painted texture.
- It does not compose for you. Each scene is hand-built, and each wide composition was drawn on purpose.
- It has one look. The colour map for day paint is a rule of thumb; some scenes need hand fixes.
- It runs only in a browser.
- The checks in section 9 tell you the picture is rebuilt the same way and, for the viewport text boxes the contrast tool could measure, that each reached the ratio at its 3rd-percentile sampled pixel. They do not tell you the picture is good, and the contrast tool does not see what its step lists as not measured. Looking is the check for that.
- Nothing here shows it is faster or cheaper than making the same pictures with an image model. `docs/benefits-and-limits.md` has the numbers we measured and the ones we could not.

More detail, one worked scene from a blank file, and the mistakes we made: `docs/authoring-guide.md`.
