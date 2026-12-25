# Contributing

One person maintains this, on a best-effort basis.

- **A bug or a question:** open an issue on this repository. Say which skill, what you asked or ran, what you expected, what you saw, your operating system and the commit. For a drawing, attach the scene file and a screenshot you may publish.
- **A security problem:** not in an issue; see [SECURITY.md](SECURITY.md).
- **A change:** for anything larger than a small fix, open an issue first. Keep a pull request to one skill and one thing, and say how you checked it.

For Code-drawn scenes, run these in `skills/code-drawn-scenes` before and after. Neither starts a browser:

```sh
node tools/test-safety.js
node tools/test-tools.js --no-browser
```

The second lists the cases it did not run.
