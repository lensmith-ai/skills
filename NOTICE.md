# Notice

Everything in this repository is under the MIT licence in `LICENSE`, copyright 2026 Arya Murthi. That covers the engine, the scene files, the three example scenes, the pictures the code draws, the tools, the grain tile (`engine/grain.png`, made by `tools/make_grain.py`) and the documents.

## What came from where

- `engine/` is the picture engine and the 39 scenes used in the Zero to scale project. The behaviour is unchanged. One word in a comment was reworded and one local variable in `engine/scenes/first-users.js` was renamed (three lines); nothing else changed, and the contract test and the byte-for-byte checks pass.
- `examples/scenes/` holds three scenes written for this repository.
- `tools/make_grain.py` writes `engine/grain.png` byte for byte (28,263 bytes, seed 7).
- `docs/gallery.png` is a screenshot of `examples/index.html`.

## What is not here

No text, recordings, transcripts or data from any show or its episodes are included. The pictures contain no text. The code uses no third-party libraries, fonts, images or network requests; the tools need Node and Playwright only if you run them.
