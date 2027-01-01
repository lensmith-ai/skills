# Lensmith skills

<picture> <source media="(prefers-reduced-motion: reduce)" srcset="skills/code-drawn-scenes/docs/four-ways.png"> <img src="docs/forest.gif" width="720" alt="A sentence is typed: Draw me a pine forest at dawn with a small cabin. The forest appears. Then one setting changes at a time: more mist, the cabin moves left, the trees turn to autumn colors, and night falls."> </picture>

```sh
git clone https://github.com/lensmith-ai/skills && python3 skills/start.py
```

On Windows (Command Prompt):

```
git clone https://github.com/lensmith-ai/skills && py skills\start.py
```

You need Git and Python 3.10 or newer, and nothing else. It opens the gallery of the code-drawn scenes skill. It serves only 127.0.0.1 on a free port, prints the address and opens your browser. Ctrl+C stops it.

Skills that teach an AI coding assistant to make things that look right, for people who care how the result looks.

A skill is a folder with a `SKILL.md` file your assistant reads, and the tools and examples it needs. Each folder works by itself.

| Skill | What it does |
|---|---|
| [Code-drawn scenes](skills/code-drawn-scenes/) | Draws flat, hard-edged pictures as small JavaScript functions. You can edit one part, keep the history in Git, and get a night and a day version from the same drawing. |

You write a sentence and get a picture made of code. Then a small edit changes one part and leaves the rest alone. This is the scene: [forest.js](docs/forest.js). Its first drawing took several rounds. The edits are small because the scene has a setting for each of them. The movement between the settings was made for this clip.

## See the examples first
You need Git, Python 3 and a web browser. Nothing is installed.

```sh
git clone https://github.com/lensmith-ai/skills
cd skills/skills/code-drawn-scenes
python3 -m http.server 8000 --bind 127.0.0.1   # leave this running
```

Open http://127.0.0.1:8000/examples/index.html for the gallery.

## Use one
You need Git. Each skill lists anything else it needs in its own README.

If you cloned it above, skip this step and go back to the folder where you ran `git clone`.

```sh
git clone https://github.com/lensmith-ai/skills
```

This makes a folder named `skills`. Then either:
- **Point your assistant at the file.** Start your assistant inside that folder (`cd skills`) and ask: "Read `skills/code-drawn-scenes/SKILL.md` and follow it."
- **Install it for Claude Code.** Stay in the folder where you ran `git clone`, and copy the whole skill, not only the file. If you already have `~/.claude/skills/code-drawn-scenes`, this overwrites files in it, so save your own changes first:

```sh
mkdir -p ~/.claude/skills && cp -r skills/skills/code-drawn-scenes ~/.claude/skills/
```

## Credit and licence
MIT, see [LICENSE](LICENSE). A skill that includes anything made by someone else says so in its own `NOTICE.md`.

Bugs, questions and contributions: [CONTRIBUTING.md](CONTRIBUTING.md). Security problems: [SECURITY.md](SECURITY.md).
