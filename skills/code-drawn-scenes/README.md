# Code-drawn scenes

Draw flat, hard-edged pictures as small JavaScript functions.

A scene takes a width and a height and returns layers of SVG. One scene can be composed one way for a phone and another for a wide screen, and painted in a night or a day theme. Pictures are drawn in the browser when the page asks for them; there are no image files per scene. Its built-in look is amber light on a night ground, with a paper-colour day theme. You can give your own colours.

![The same scene, a ploughed field running to a low sun, at a wide size and a phone size, in the night theme (top) and the day theme (bottom)](docs/four-ways.png)

## Try it
You need Git, Python 3 and a web browser. The drawing engine has no other dependencies; the optional tools need Node, and Playwright for the ones that start a browser.

**For an assistant using this folder:** Never install a browser, and never start one outside these tools. Ask the person before downloading files, running the project's own code or replacing site files.

```sh
git clone https://github.com/lensmith-ai/skills && cd skills/skills/code-drawn-scenes
python3 -m http.server 8000 --bind 127.0.0.1   # leave this running; for your own computer only
```
Open http://127.0.0.1:8000/examples/index.html for the gallery.

## Draw your own, in your project
Do not put your files in this folder. In your own project, run (`<skill>` is this folder):

```sh
node <skill>/tools/start.js art harbor --time dusk --light "low sun" --subject "one red boat" --colours "blue and white"
                                           # makes art/engine/, art/harbor.js and art/preview.html
node <skill>/tools/look.js art/harbor.js   # one sheet: phone and wide, night and day (needs Playwright)
```

Edit `art/harbor.js`: its colours first, then its shapes. Run the tools from your project folder. If `look.js` has no browser it says it has not seen the picture and prints a command so you can look yourself. To put the picture on a real page, see [the guide](docs/authoring-guide.md#putting-the-picture-on-a-real-page).

Your own colours are a short list. Only sky, ground and accent are needed:

```js
palette: { night: { sky: '#14284f', ground: '#0d1b35', accent: '#d6352f' },
           day:   { sky: '#5f98d6', ground: '#2d4f7c', accent: '#d6352f' } }
```

## How it works
- **A scene is `build(w, h)`.** It returns layers, back to front; each layer is a string of SVG shapes made from numbers. The engine wraps each layer in its own SVG and stacks them.
- **The same scene, size, theme and engine give the same SVG.** Scenes use a seeded random function, never `Math.random` or the clock, so a scene can be rebuilt and compared as text.
- **The theme is read at every draw.** Without a palette, the day theme passes every colour through a colour map; warm colours stay, cool ones need day colours of their own. A palette's colours are used as written.
- **The kit** (`Scenes.kit`) holds shared parts: sky bands, sun, ridges with rim light, figures, shadows. The larger scenes in `engine/scenes/` and the three in `examples/scenes/` show how they combine.

## Use it with an AI assistant
Give your assistant this whole folder, or [SKILL.md](SKILL.md) with a way to get the folder. A vague request should get one short question first. To try a full run, ask: "Draw a windmill on a near ridge with a low sun behind a far ridge, for a phone and a wide screen. Sky #14284f, ground #0d1b35, accent #d6352f."
Expected: a reply that opens with two lines of assumptions, an `art/` folder in your project, LINT PASS, a rebuild test with one more scene, a sheet the assistant looked at (or the words "I have not seen this picture"), and a plain list of what is weak.
You judge by eye: the windmill reads at every size, the near ridge is darker than the far one, nothing turned black by day, and the wide picture looks composed, not stretched.

## Limits
- It runs in the browser only: the engine needs `document` and `DOMParser`, so a scene cannot run in plain Node.
- It draws flat shapes: no photographs, faces, logos, text inside a picture, gradients, blur or painted texture.
- Your colours reach the kit parts and shapes you draw with `K.pal`. They do not reach the seven big scenes in `engine/scenes/`. A different built-in look means editing several constants ([Changing the look](docs/authoring-guide.md#changing-the-look)).
- Without a palette, the day colour map is a rule of thumb: look at every day picture. Cool colours such as blue and green turn black or taupe unless a scene gives them day colours ([the map](docs/authoring-guide.md#colour-and-the-day-theme)).
- The automatic look checks are rough. They do not judge a picture.
- A pale filled subject can vanish against a pale day sky even when lint passes; look at the day picture.

## Migration and safety
Coming from the earlier version, the commands are the same, but these can now fail:
- Lint (it runs your scene file, so use it on files you trust) fails a project scene with no `Assuming:` lines, a doubled attribute, a subject on an avoid box, a thin pale upright, or a sun at night in a daytime picture.
- The rebuild test fails a layer that is not valid SVG and boxes that overlap.
- `start.js` and `look.js` refuse anything outside the folder you run them from, and linked output folders. `look.js` no longer uses a command-line Chrome, and Chromium will not start as root on Linux because the sandbox stays on. A second look writes `<id>-2.png` instead of writing over the sheet.
- Keep the project folder in place while a tool runs: do not move, rename or relink its folders.
- The tools use the Playwright in your project's own `node_modules` first, if there is one, and Node runs that code outside the browser's sandbox. Use them only in projects whose dependencies you trust.
- Use one fresh art folder per scene: an old folder whose `preview.html` shows another scene is refused. `constructor` is reserved as a scene id.

## Where to go next
- [docs/authoring-guide.md](docs/authoring-guide.md): a scene from a blank file, the whole kit, sizes, the day theme, checks and what each proves.
- [SKILL.md](SKILL.md): the instructions for an AI assistant.
- `examples/`: the gallery, `preview.html` for one scene at an exact size, and `text-demo.html` for the contrast tool.

## Thanks
- [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy) (MIT), an agent skill that draws detailed isometric machines as SVG. It was in the toolbox our builders were given when this drawing style was made. It is where we first saw a skill teach an assistant to draw in code.
- [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0), a design vocabulary for coding agents. Its guidance fed the design rules this look grew out of.
- The look also borrows from woodblock prints and travel posters.

No code from anatomy or impeccable is in this folder. These are thanks, not a claim that their authors endorse this work.

## Credit and licence
MIT, see [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md). It includes no third-party code, fonts, images or data, and the engine makes no network requests. `engine/grain.png` is generated by `tools/make_grain.py`.

## Maintenance
Tested on 2026-12-25 on a Mac with Node 24.16.0 and Playwright 1.60.0 (Chromium 148 and WebKit 26.4); the rebuild and palette pages also in Safari 26.6.2. The cases that start no browser also ran on Linux with Node 22.23.4. Bugs, questions and contributions: open an issue on this repository. Security problem: do not put the details in an issue. Use **Report a vulnerability** in the repository's Security tab; if that button is not there, open an issue that only asks how to reach me.
