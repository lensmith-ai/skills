# Lensmith skills

For people who build with AI coding assistants and care how the result looks.

A skill is a folder with a `SKILL.md` file your assistant reads, and the tools and examples it needs. Each folder works by itself.

| Skill | What it does |
|---|---|
| [Code-drawn scenes](skills/code-drawn-scenes/) | Draws flat, hard-edged pictures as small JavaScript functions. You can edit one part, keep the history in Git, and get a night and a day version from the same drawing. |

![The same scene, a ploughed field running to a low sun, at a wide size and a phone size, in the night theme (top) and the day theme (bottom)](skills/code-drawn-scenes/docs/four-ways.png)

## Use one
You need Git. Each skill lists anything else it needs in its own README.

```sh
git clone https://github.com/lensmith-ai/skills
```

Then either:
- **Point your assistant at the file.** Ask: "Read `skills/code-drawn-scenes/SKILL.md` in the folder I cloned and follow it."
- **Install it for Claude Code.** Copy the whole folder, not only the file:

```sh
mkdir -p ~/.claude/skills && cp -r skills/skills/code-drawn-scenes ~/.claude/skills/
```

## Credit and licence
MIT, see [LICENSE](LICENSE). A skill that includes anything made by someone else says so in its own `NOTICE.md`.

Bugs, questions, contributions and security reports: open an issue on this repository.
