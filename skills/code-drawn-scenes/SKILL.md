---
name: code-drawn-scenes
description: Draw a flat, hard-edged picture as a short JavaScript scene function that returns layers of SVG, composed separately for a phone and a wide screen and repainted in a day theme, then check it with the tools beside this file. Use when the user wants a picture that lives in code (landscapes, rooms, objects, small figures, light and shadow in steps) and can be rebuilt identically. Do not use for photographs, portraits or faces, logos, text inside a picture, painted texture or soft blurred light.
---

# Code-drawn scenes

You draw a picture as a function of its width and height. The engine in `engine/` turns the function's layers into SVG in the browser. Paths are from the folder that holds this file; if you only have this file, get the whole folder first (README.md), because the steps use its engine, tools and examples. Reference for every step: [docs/authoring-guide.md](docs/authoring-guide.md).

## 1. Decide whether to use it

Use it for flat scenes with hard edges, a second colour theme without redrawing, and pictures that must be small and live on a page. Stop and say so if the user wants photographs, faces, logos, text in the picture, gradients, blur or painted texture: the look has none of these. It runs in a browser only (the engine needs `document` and `DOMParser`), not in plain Node.

Tell the user before you start: the engine has one look, amber light on a night ground with a paper-colour day theme. Another look means new palette constants and new scenes ([Changing the look](docs/authoring-guide.md#changing-the-look)).

## 2. Write the picture in words first

Before any code, write five or six sentences: what is in it, where the light comes from, what the eye finds first, what is near and what is far. Ask for a reference (a sketch, a photo, or one of the pictures in `examples/`). If nobody can answer, take the closest example scene as the reference and say so in your summary. Open `examples/index.html` through a static server to see the finished look. Decide before the first line: the horizon height and the sun's place as fractions of the picture; the layers, back to front; the one subject; where the quiet area is, for text later.

## 3. Write the scene

Save it as its own `.js` file; load it after `engine/scene.js`. The contract:

```js
Scenes.register('my-scene', {
  build(w, h) {
    const K = Scenes.kit;
    const u = K.unit(w, h);                        // size scale: 1 at 390 wide and 490 or more tall, between 0.34 and 1.5
    return { layers: [
      { cls: 'sky', inner: K.skyBands(w, h * .6, [1, 1, 1, 1, 1, 1, 1]) },   // seven numbers: the weight of each band
      { cls: 'sun', inner: K.sunDiscs(w * .5, h * .5, 60 * u, u) },
    ] };
  }
});
```

- The id is lower case letters, digits and hyphens, starting with a letter; registering one twice throws.
- `inner` is SVG elements as a string, with no `<svg>` wrapper. Draw in the picture's own pixels: x from 0 to `w`, y from 0 to `h`. `cls` names the layer (`pl-sky`).
- Colours go in `fill=` and `stroke=` attributes as hex (`#ffb020`). Never use `style=` or CSS for colour: the day theme reads only those attributes. Use the names in `K.C` (`n1` to `n3` greys, `a1` to `a5` ambers) when you can.
- Use `K.rnd(seed)` for anything random. Never use `Math.random`, `Date` or the clock: the rebuild test fails.
- Use the kit before writing shapes by hand: [the kit](docs/authoring-guide.md#the-kit). Anything it lacks (a rope, a ring, a lit edge on a box) you write as your own helper function ([Your own helpers](docs/authoring-guide.md#your-own-helpers)).
- `K.ridge()` returns a list of points, not a string; they are `step` apart (default 5) and start at `x = -step`, so the height of a ridge at `x` is `p[Math.round(x / step + 1)][1]` (`examples/scenes/headland.js` wraps this in `at`).
- A subject needs a tone that differs from what is behind it: a dark subject in `C.n1` vanishes against the night sky, and a subject in the same grey as the ridge behind it vanishes by day and by night. Give it a lighter or darker value, a lit side and a faint white hairline.
- Layer order is the only z-order: a thing that must cross another needs its own later layer.
- Every edge that faces the light gets a thin rim; shadows run away from it. Paint everything below the horizon down to `h`.

Read `examples/scenes/headland.js` (75 lines, uses most of the kit) before you write your own.

## 4. Compose for two sizes

A wide picture is a different composition, not the first one stretched. The scene gets the real `w` and `h` and decides: `const wide = w > h * 1.15;` then use it for the few numbers that change (sun size and place, horizon, where the subject stands). Draw the phone size first and finish it, then the wide size. Test at 390 by 520 and 960 by 540. If the picture will be shown in a box of another shape or much smaller, build at that box's size and look at it at that size ([Sizes](docs/authoring-guide.md#sizes)). `examples/scenes/furrows.js` draws one field two ways.

## 5. Add the scene to the pages and look

Add a script tag for your file below the other scene files in `examples/preview.html` and in `tools/contract-test.html` (the second one above `contract-test.js`). A helper file goes before the scenes that use it. Serve the repository (`python3 -m http.server 8000 --bind 127.0.0.1`) and open `http://127.0.0.1:8000/examples/preview.html?id=my-scene&w=390&h=520`. An unknown id draws the scene `dawn`: if you see a different picture, check the id and the script tag.

## 6. The day theme

Add `&paint=day` to the address. The engine sends every colour of your scene through a colour map: pale colours become ink, dark cool colours become taupe, and cool colours of middle lightness become ink, so a light or saturated blue turns black; only warm colours survive. A scene with cool hues needs day colours of its own, each wrapped in `Scenes.kit.dayNative('#hex')` after an `isDay()` test, or an entry in `DAY_TUNE` in `engine/scene.js` ([Colour and the day theme](docs/authoring-guide.md#colour-and-the-day-theme)). Always look at the day picture: the map is a rule of thumb.

## 7. Check it

Run in this order and keep the result lines:

1. `node tools/lint-scene.js path/to/my-scene.js` must print `LINT PASS`. It reads the source for text, images, filters, gradients, element ids, unseeded random and inline styles; it does not run the scene.
2. The rebuild test: open `http://127.0.0.1:8000/tools/contract-test.html`, or run `node tools/run-contract-test.js` (needs Playwright; set `NODE_PATH` to the `node_modules` that has it). It must print `PASS` with a scene count one higher than before. It builds each picture twice at two sizes, switches theme and back, and compares the picture markup. It does not prove the pixels match in other browsers or that a picture looks good.
3. Look at four renders: phone and wide, night and day. Ask: is it one painted world, where does the eye go first, is anything muddy, pale or empty, does the wide picture look composed and not stretched, does the day picture look like the same place. Re-run 1 and 2 after every change.
4. If text will sit on the picture: `node tools/measure-contrast.js examples/preview.html --query "?id=my-scene&w=960&h=540&text=1" --width 960 --height 540` (for day add `&paint=day` in the quotes and `--scheme light` outside). A PASS says only that every measured viewport text box reached the ratio at its 3rd-percentile sampled pixel; canvas, images, SVG text, text that appears later, hover and focus are not measured ([method and scope](docs/authoring-guide.md#measuring-text-contrast)).

If a check fails, fix the scene and run it again. Do not skip a check or describe a failing picture as finished.

## 8. Show the human

Show pictures, not a list of checks: the scene at phone and wide size, night and day (four pictures, side by side), next to the reference at the same size; the result lines from steps 1 and 2 (and 4 if there is text); and a plain list of what is weak.

## Trial task

To test this file, ask for: "Draw a scene called `windmill`: a windmill on a near ridge with a low sun behind a far ridge, for 390 by 520 and 960 by 540, in night and day theme."
Expected: a `windmill.js` that prints `LINT PASS`, raises the scene count of the rebuild test by one, and renders at two sizes in two themes, plus a plain list of what is weak.
A person judges by eye: the windmill reads at every size, the near ridge is darker than the far one, nothing turned black by day, and the wide picture is composed, not stretched.
