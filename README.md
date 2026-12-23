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

This makes a folder named `skills`. Then either:
- **Point your assistant at the file.** Start your assistant inside that folder (`cd skills`) and ask: "Read `skills/code-drawn-scenes/SKILL.md` and follow it."
- **Install it for Claude Code.** Stay in the folder where you ran `git clone`, and copy the whole skill, not only the file:

```sh
mkdir -p ~/.claude/skills && cp -r skills/skills/code-drawn-scenes ~/.claude/skills/
```

## Credit and licence
MIT, see [LICENSE](LICENSE). A skill that includes anything made by someone else says so in its own `NOTICE.md`.

Bugs, questions and contributions: open an issue on this repository. Security problem: do not put the details in an issue. Use **Report a vulnerability** in the repository's Security tab; if that button is not there, open an issue that only asks how to reach me.
