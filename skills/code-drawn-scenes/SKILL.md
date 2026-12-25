---
name: code-drawn-scenes
description: Draw a flat, hard-edged picture as a short JavaScript scene function that returns layers of SVG, in the person's own colours, composed separately for a phone and a wide screen and repainted in a day theme, then check it with the tools beside this file. Use when the user wants a picture that lives in code (landscapes, harbors, rooms, objects, small figures, light and shadow in steps), for a site header or banner, and can be rebuilt identically. Do not use for photographs, portraits or faces, logos, text inside a picture, painted texture or soft blurred light.
---

# Code-drawn scenes

You draw a picture as a function of its width and height. The engine in `engine/` turns the function's layers into SVG in the browser. `<skill>` means this folder. Never install a browser, and never start one outside these tools. Ask the person before downloading files, running the project's own code or replacing site files. The project's own code is what was there before this job; a scene you write in this job is not. Details: [docs/authoring-guide.md](docs/authoring-guide.md).

Know the limits and say them if they matter: flat shapes only (no photos, faces, logos, text in the picture, gradients, blur, painted texture); it runs in a browser, not in plain Node; the built-in look is amber light on a night ground, and your own colours reach the kit parts and whatever you draw with `K.pal`, not the seven big scenes in `engine/scenes/`; the day colour map is a rule of thumb; the automatic look checks are rough.

## 1. Ask one question, only if the subject is missing

If the request does not name what to draw, send ONE short message with ONE question, then wait: which of three concrete pictures. "Which should I draw: (a) a harbor at dusk with one boat, (b) a hill road at sunrise, or (c) a night meadow with a lit window?" You may end with "Add your colours if you have them." Ask nothing else: mood, colours, size and headline side you assume, and your assumptions name them.

If the request names the subject, do not ask. If the site is in the project, read its CSS and take the colours yourself. If nobody can answer, pick a subject and go on.

## 2. Work in the person's project, never in this folder

```sh
node <skill>/tools/start.js art <id> --time "dusk" --light "low sun, right" --subject "one red boat" --colours "blue and white (my pick)" --shape "tall on a phone, wide on a laptop" --headline "none"
```
It refuses without the first four answers. It writes them as two "Assuming:" lines at the top of the scene: keep them (lint fails without them). It makes `art/` in the project: `engine/` (a copy to ship, do not edit), `<id>.js` (the scene, the file you edit) and `preview.html` (phone and wide, night and day). It keeps files that exist and refuses a folder inside the skill. Tools take paths, so no script tag is ever edited by hand ([layout](docs/authoring-guide.md#working-in-your-project)). If you cannot write there, say so and give the file text in your reply; never write into `.claude/skills`.

## 3. Write the picture, then the scene

Write five or six sentences first: what is in it, where the light comes from, what the eye finds first, what is near and far, where the quiet area for text is. Then edit `<id>.js`:

```js
Scenes.register('harbor', {
  palette: { night: { sky: '#14284f', ground: '#0d1b35', accent: '#d6352f' },
             day:   { sky: '#5f98d6', ground: '#2d4f7c', accent: '#d6352f' } },
  build(w, h) {
    const K = Scenes.kit, u = K.unit(w, h);       // u: size scale, 1 at 390 wide
    return { layers: [ { cls: 'sky', inner: K.skyBands(w, h * .6, [1, 1, 1, 1, 1, 1, 1]) } ] };
  }
});
```

- **Palette.** Sky, ground and accent are the only colours you must give; the rest (`horizon light far near ink line`) are worked out and listed by `look.js`: tell the person which ones. Hex only, checked, errors name the colour. Give both sets; the rebuild test fails two that look the same. A picture set at one hour (midday) puts those colours in `day`, gets a second set for `night`, and the page sets `data-paint="day"`; tell the person. Your day colours are never sent through the day map. Inside `build`, take colours from `K.pal` (`K.pal.accent`, `K.pal.far`...) and make new ones with `K.mix(a, b, t)`; never write a hex that is not in the palette. Roles and rules: [guide](docs/authoring-guide.md#your-own-colours).
- Three or four colours is enough: sky, ground, accent, and light (the moon or sun).
- The id is lower case letters, digits and hyphens. `inner` is SVG as a string, in the picture's pixels. Colours go in `fill=` and `stroke=` only, never `style=`. Use `K.rnd(seed)`, never `Math.random` or the clock.
- Use the kit before shapes by hand ([the kit](docs/authoring-guide.md#the-kit)): `skyBands glow sunDiscs moon cloud streaks stars birds ridge fillRidge rims strata sea hatch figLit figDark shadow pylon wire`. Read `examples/scenes/headland.js` first.
- Layer order is z-order. Every edge that faces the light gets a thin rim. Paint everything below the horizon down to `h`.
- A subject needs a tone unlike what is behind it.

**Known weak spots, and the part for each**
- A glow is `K.glow`, never boxes (`rect`) behind hills. With a palette its edge is soft.
- Night is its own picture, not a darker midday: `K.moon` and `K.stars`, no sun rings, no white clouds (`K.cloud` dims itself), lit windows. Dawn and dusk keep the sun; at any other hour the lint fails a sun in the night theme.
- Clouds come from `K.cloud(x, y, width, seed)`, each with its own seed and width.
- A pale mast or post is lost against a pale sun or low sky: draw it dark. The lint finds upright ones.
- Water is `K.sea`. A big flat dark mass (a quay, a cliff) gets `K.hatch` or `K.strata`, or is made smaller; the look tool warns about an empty block at the bottom.
- A subject must not sit on a mass beside it. Return `boxes: { subject: [x, y, w, h], avoid: [[x, y, w, h]] }` from `build`; the rebuild test fails if they touch at any tested size.
- Day must differ from night: give a day set. The look tool warns when they look alike.

## 4. Two sizes

A wide picture is a different composition, not the first one stretched: `const wide = w > h * 1.15;` picks the few numbers that change. Draw the phone first and finish it, then the wide one. Test at 390 by 520 and 960 by 540. A banner or card of another shape: build at that shape ([Sizes](docs/authoring-guide.md#sizes)).

## 5. Check it

Keep every result line. Run from the project; paths are to your files.
1. `node <skill>/tools/lint-scene.js art/<id>.js` must print `LINT PASS`. It runs your scene file, so use it only on files you trust.
2. `node <skill>/tools/run-contract-test.js --scene art/<id>.js` must print `PASS`; it runs the scene in a browser.
3. `node <skill>/tools/look.js art/<id>.js` makes one sheet, `art/looks/<id>.png` (later ones `<id>-2.png`; `--replace` only if the person asks): phone and wide, night and day. Open the sheet it names. Ask: one painted world? where does the eye go first? anything muddy, empty, overlapping? does day look like the same place in other light? Fix and run 1 to 3 again.
4. Text on top: `node <skill>/tools/measure-contrast.js preview.html --root art --query "?w=960&h=540&text=1" --width 960 --height 540` (add `&paint=day` and `--scheme light` for day). It serves only `art/`.

Run the tools from the project folder: their pages and pictures stay inside it. Do not move or relink its folders while a tool runs. The tools can load the project's own Playwright, so ask first if the person has not said its dependencies can be trusted.

## 6. Looking, and when you cannot

`look.js` uses only Playwright, with its safety sandbox on. If it exits 3, say plainly **"I have not seen this picture"** and give the person the command and address it prints, to look themselves. Lint does not see a picture, and a pale filled shape can vanish against a pale sky by day even when lint passes: look at the day picture. A failed or unviewed check is never "finished".

## 7. Put it on the page

Ask before replacing site files. Then copy `art/engine/scene.js`, `art/engine/plate.css`, `art/engine/grain.png` (keep `plate.css` and `grain.png` together) and `art/<id>.js` into the site, link them, and mount the picture ([steps](docs/authoring-guide.md#putting-the-picture-on-a-real-page)). Say which files you copied or where. Use one fresh art folder per scene; old mixed folders can now fail, and `constructor` is reserved.

## 8. Show the person

**The first line of your final reply is the first "Assuming:" line. Nothing comes before it, no status, no greeting.** Copy what lint prints under "Start your reply to the person with:": the two "Assuming:" lines and "Tell me if any of these is wrong." Saying them earlier too is welcome. Right after them, if you did not look, say so. Then the sheet (four pictures), the result lines from step 5, the colours you took or worked out, and a plain list of what is weak.

## Trial tasks

Vague: "I need a picture for the top of my website, as code." Expected: one short message with one question and three ideas, no files yet. Specific: "a small harbor at dusk with one red boat, blue and white site, phone and laptop". Expected: a final reply that opens with the two assumption lines, `art/` in the project, palette from the blue and white, LINT PASS, rebuild PASS, a sheet that was looked at (or "I have not seen this picture"), a list of weak spots.
