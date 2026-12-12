# Code-drawn scenes

A skill file and a small engine that teach your AI assistant to draw flat, hard-edged pictures as short programs, check them by rebuilding them and by measuring the real pixels, and repaint them in a second theme, the way the pictures in Zero to scale were drawn.
Give your assistant `SKILL.md` alone (`curl -O https://raw.githubusercontent.com/lensmith-ai/code-drawn-scenes/main/SKILL.md`) or the whole repository (clone it from the repository page), then run `python3 -m http.server 8000 --bind 127.0.0.1` here and open `http://127.0.0.1:8000/examples/index.html` to see the gallery below.
It has one look (amber light on a night ground, with a paper-colour day paint) and runs only in a browser, and `docs/benefits-and-limits.md` lists what we measured and what we could not.

![The example gallery at wide size, night paint](docs/gallery.png)
