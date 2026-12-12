# Benefits and limits

Only measured facts are in the first part, each with its number and where it came from. "Re-measured" means we ran it again on 2026-12-12 with the files in this folder; you can run it again yourself (the command is given). "Recorded" means the number comes from the notes of the original Zero to scale builds and cannot be re-run from this folder. The limits come after, in plain words.

## Who built what (one paragraph)

Five of the six sets of Zero to scale claim scenes (first users, fit, growth, team, scale) were drawn by Claude Sonnet agents working in parallel from written briefs. The sixth set (build), the first engine mock, the opening pictures and the wide-screen compositions were drawn by other coding agents; the sixth set was later repainted by a Claude Sonnet agent. The day paint was made by one Claude Sonnet helper. The author set the look and looked at every picture before it was accepted. The three example scenes in this folder were written for this package by Claude Sonnet.

## What the method gave us

### 1. The same picture every time (re-measured)

`node tools/run-contract-test.js` builds every registered picture and compares the text of the SVG. Today, with the 39 Zero to scale scenes and the 3 examples (42 scenes), it builds 115 pictures: every scene at 390 and 1280 pixels wide (84), the question strips (5 crops at 3 stages and 2 widths: 30) and the square picture (1).
- Built twice in night paint: all 115 equal.
- Switched to day paint and built twice: all 115 equal; switched back to night: equal to the first night build; then day again: equal to the first day build.
- Every one of the 115 differs between night and day.
- No scene throws.
- Result in Chromium and in WebKit: PASS, both.
- The picture text of all 84 scene pictures, in both paints, was also identical between Chromium and WebKit on the same computer (sha-256 of the text matched). That is text, not pixels: nobody here compared pixels across different browsers, versions or computers.
- Recorded: the original project ran the same kind of test over 109 pictures (39 scenes) in Chromium and WebKit, 0 failures.
- Why it works: nothing in the scenes is unseeded (a search of the engine and scene files for `Math.random`, `Date` and the clock finds nothing).

### 2. A second paint from one colour map (changed lines and colours re-measured; the grading is recorded)

Comparing the engine as it was before day paint existed (a copy that is not part of this folder, so you cannot repeat this one) with the engine in this folder, the number of changed lines per file:

| file | changed lines | what changed |
|---|---|---|
| scene.js | 121 | the day constants, the colour map, `isDay()`, per-scene fixes (written once for all scenes) |
| scenes/openings.js | 18 | the opening pictures set their paper and ground colours at the start of every draw |
| scenes/build.js | 2 (one line) | one water band used the page colour as its darkest band |
| scenes/fit.js, growth.js, team.js, scale.js | 0 | none |
| scenes/first-users.js | 0 for paint | (it differs in this folder from the original by one reworded comment and one renamed local variable, unrelated to paint) |

The scene files write 383 distinct hex colours (counted again today with a search of `engine/scenes/`); they became a day paint without redrawing. Five scenes needed hand fixes in the colour map's override table. By eye the day pictures were graded "level" with three "level, minus" (barge, harborrings, beacons). The colour map is a rule of thumb.

### 3. Size: the code against the same pictures as image files (re-measured)

Method: `node tools/measure-weight.js`. For each of the 21 claim scenes at a phone size (390 by 532) and a wide size (1280 by 800), in night and in day paint, it takes a screenshot of the drawn picture (grain included) as PNG and as JPEG at quality 82, device scale 1. Nobody drew image files for these pictures, so the screenshots stand in for them.

| 21 claim scenes, one paint, one size | PNG | JPEG q82 |
|---|---|---|
| phone, night | 5,955,692 B | 954,066 B |
| phone, day | 5,671,107 B | 732,160 B |
| wide, night | 17,811,717 B | 3,790,919 B |
| wide, day | 16,404,552 B | 2,589,082 B |

The engine, all 39 Zero to scale scenes, every size, both paints: 405,912 bytes of source in eight files (124,815 bytes gzipped as one stream, the files joined in sorted order; measured 2026-12-12 on the files as they ship; `node tools/measure-weight.js` prints the same numbers again). The source does not grow with each new size or paint; the image files do. Read that carefully: you ship the source, and the browser draws the picture. The SVG text the engine makes is larger than a JPEG: for the 21 claim scenes at phone size it is 1,455,059 bytes in night paint (270,027 gzipped) and 1,942,872 at wide size (397,433 gzipped). It is made on the visitor's device, and is not downloaded. What was not measured: screens at 2x and 3x, WebP or AVIF, image files after an optimiser.

### 4. Time to draw a picture (re-measured)

Same run: 42 draws at each size (21 scenes in two paints), one sample each, headless Chromium on a server (not a phone): median 6.0 ms at the phone size and 7.9 ms at the wide size; slowest 16.4 ms and 40.1 ms (the final run, 2026-12-12; two earlier runs the same day gave phone medians of 6.0 and 5.7 ms and wide medians of 7.2 and 6.7 ms: expect that much spread, and a slow outlier now and then). Not measured on a phone. Recorded in the original project: the 95th percentile frame time during the arrival animation was 16.8 ms against a budget of 24 ms (the original builds also tested frames under a 4 times CPU slowdown; the arrival animation is skipped on wide screens because it did not hold that budget there).

### 5. Text contrast measured on the real pixels (recorded; a smaller tool of the same kind is in the package)

In the original app, the contrast of text against the pixels behind it was measured for 1,699 pieces of text on 51 screens at three sizes: lowest 5.23 to 1 after fixes; the first run, before the fixes, had 9 pieces under the 4.5 to 1 limit and the lowest was 3.14 to 1. `tools/measure-contrast.js` uses the same idea (the text colour composited over the screenshot pixels behind each text box, at the 3rd-percentile pixel: 3 percent of the sampled pixels have a lower ratio than the one reported) but it was written again for this package and is smaller. It works on any page in this folder, for the DOM text boxes inside the window size you give it, 600 ms after load, reading every second pixel. It does not read any text inside images, canvas, video, SVG, form fields or `::before` and `::after` text, and prints a NOT MEASURED line when the page has one of those or has text outside the window. It refuses (FAIL) text in a colour space other than rgb, text filled by a background (`background-clip: text`), and parents with a filter or blend mode; a plain rgb or rgba text-fill override is measured. Always manual, never detected: text that appears later (a menu, an animation, a state after a click), what its hidden text colour does to anything drawn in `currentColor` (icons, borders), opacity on a group and occlusion beyond what the screenshot shows, other window sizes, hover and focus states. It fails when it measures nothing, when the page does not load or reports an error, and when `--min` is not a number above 0 and not above 21. A PASS says only that every measured text box reached the ratio at its 3rd-percentile pixel. `tools/test-tools.js` tests these behaviours.

### 6. Time and tokens: recorded, not re-measured

These come from the records kept at the time. They give hours and token counts. No money figure was recorded, and none is computed here.
- The first five sets of claim scenes (three pictures each): five builders in parallel, 48, 58, 61, 67 and 75 minutes of wall time. Output tokens: 167,376; 267,511; 234,194; 272,829; 227,322 (1,169,232 in all). Two sets (growth and team) had a second round after review.
- Elapsed from the start of those five runs to the end of the last laptop-composition round, with reviews and rounds by other agents in between: about 4 hours 54 minutes.
- The day paint: a first try on two screens took a helper 17.5 minutes (289,065 tokens). The day paint for the whole app, all 39 scenes, with a theme switch and 232 checks, took one helper 102.7 minutes (165 tool calls, 433,106 tokens, as the tool recorded them). The helper had predicted 2.5 to 4 hours.
- What the records show is demonstrated reuse: the second paint did not mean new pictures. No matched redraw of the 39 scenes was timed, so no time or cost gain is claimed.

## Limits, in plain words

- It has one look. The engine draws amber light on a night ground, with a paper-colour day paint, hard edges, no text, no faces. A different look needs new colours and new scenes (see `docs/authoring-guide.md`, "Changing the look").
- Every scene is hand-built. Each of the six scene files (about three scenes each) is 50 to 59 thousand bytes of coordinates. The engine does not compose a picture for you, and each wide composition was drawn on purpose.
- No record shows this method is faster or cheaper than making the same pictures with an image model. The records show hours of builder time for the first set of pictures. A different job in the same project (eight landing-background images from an image model) took 14.8 to 67.4 seconds per image, about 5.5 to 6.5 MB each as PNG; that is a different job and not a comparison. The fair summary: a generated image is fast to get; a code-drawn set cost hours; what code gave back was the checks above, the second paint and the small source.
- A contrast measurement over pixels and a screenshot comparison work on any picture, not only these, within the limits stated in section 5. The checks that need code are the rebuild test (same text every time), the two-line diff when the paint changes, and the small source.
- It runs only in a browser. The engine needs `document` and `DOMParser`, and the scenes are not exported for Node.
- It is for flat scenes. It does not do photographs, portraits, faces, logos, soft light, text inside a picture, or painted texture.
- The day colour map is a rule of thumb. A scene with an unusual colour can come out wrong (a pale filled moon becomes black). Look at every day picture.
- Not tested: a real phone, Safari on a device, forced-colour modes, print, contrast of shapes and icons (only text), text inside images or canvas, text below the fold or shown later, the arrival animation frame by frame in day paint.
- Pictures are marked as decoration for screen readers. A text description of each picture is not part of the engine.
- The rebuild test compares each browser with itself and, in the one extra check above, Chromium with WebKit as text. Identical pixels across machines, browser versions or operating systems have not been shown.
