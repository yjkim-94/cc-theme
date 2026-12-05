# cc-theme

![cc-theme: christmas, lab, aquarium, arcade and starry themes](docs/thumbnail.png)

Animated themes for the Claude Code desktop app: colours, message bubbles and a moving background. Five themes, each with a light and a dark mode.

| Theme | What you get |
|---|---|
| `christmas` | Snow field, snow-laden firs, a string of glass bulbs, falling snow |
| `lab` | Lab bench with glassware, glowing liquids and rising bubbles |
| `aquarium` | Deep sea with jellyfish, manta rays and a whale shark |
| `arcade` | Pixel city at night with lit windows and neon |
| `starry` | Milky Way, twinkling stars and shooting stars |

## Install: paste this to Claude

Open a session in the Claude desktop app (Code tab) and paste one of these:

```
Install the Claude Code plugin at https://github.com/yjkim-94/cc-theme. Read its README and follow the "For AI agents: install steps" section.
```

```
https://github.com/yjkim-94/cc-theme 는 Claude Code 플러그인이야. README의 "For AI agents: install steps"를 읽고 그대로 설치해줘.
```

Claude does the rest. When it is done, start a new session and type `/cc-theme starry` (or another theme).

## For AI agents: install steps

You were asked to install the Claude Code plugin `cc-theme` from https://github.com/yjkim-94/cc-theme. Do every step yourself with your shell tool; do not ask the person to run commands. The steps are the same on macOS, Windows and Linux unless a line says otherwise.

**1. Find the Claude Code command.** Use the first of these that works and call it `CLAUDE` below:

- The environment variable `CLAUDE_CODE_EXECPATH` is set (it is in a desktop app session): it holds the full path of the Claude Code binary this session runs on, so its version is the one that matters. Use it, quoted, because the path contains spaces:
  - macOS / Linux: `"$CLAUDE_CODE_EXECPATH" --version`
  - Windows PowerShell: `& $env:CLAUDE_CODE_EXECPATH --version`
- Otherwise `claude --version` succeeds: use `claude`.
- Neither works: skip to "If you cannot run the command" below.

**2. Check the version.** `CLAUDE --version` must print 2.1.323 or later. If it is older, tell the person to update the Claude desktop app, then stop.

**3. Check git.** Run `git --version`. The install clones this repository over HTTPS. If git is missing, tell the person how to install it (macOS: `xcode-select --install`; Windows: `winget install Git.Git`; Debian/Ubuntu: `sudo apt install git`), then stop.

**4. Install.**

```
CLAUDE plugin install cc-theme --marketplace yjkim-94/cc-theme
```

For example `claude plugin install cc-theme --marketplace yjkim-94/cc-theme`, or `"$CLAUDE_CODE_EXECPATH" plugin install cc-theme --marketplace yjkim-94/cc-theme`. It adds the marketplace and installs at user scope without asking anything. Success ends with:

```
✔ Successfully installed plugin: cc-theme@cc-theme (scope: user)
```

**5. Verify.** Run `CLAUDE plugin list` and check that `cc-theme@cc-theme` shows `Status: ✔ enabled`. The list is long because it includes built-in plugins; look for the `cc-theme@cc-theme` block.

**6. Tell the person what to do next.** You cannot apply a theme for them: `/cc-theme` is a slash command the person types. Say this, in their language:

- The plugin is installed. The session that is open now started before the install, so **start a new session** in the desktop app's Code tab.
- There, type `/cc-theme` to see the themes, or `/cc-theme starry` to apply one (`christmas`, `lab`, `aquarium`, `arcade`, `starry`). `/cc-theme off` goes back to the default look.
- Nothing changes until they pick a theme, and the choice is kept for later sessions.

**If something fails**

- `Plugin "cc-theme" not found in marketplace`: run `CLAUDE plugin marketplace update cc-theme`, then install again.
- The clone fails: check that `git ls-remote https://github.com/yjkim-94/cc-theme` works (network, proxy).
- After the install the person types `/cc-theme` and it is not recognised: they are still in the old session. A new session fixes it.
- `/cc-theme <name>` answers `theme set to <name>, but this app does not draw themes`: the session is not in the desktop app (the terminal and the VS Code extension draw no themes). The choice is saved and shows in the desktop app.
- `/cc-theme <name>` answers `could not apply <name>: ...`: the app is too old. Update the desktop app.

**If you cannot run the command** (no shell tool, or no Claude Code binary found), give the person these clicks instead: in the desktop app, click **+** next to the prompt box, then **Plugins**, **Add marketplace**, enter `yjkim-94/cc-theme`, then **Add plugin** on cc-theme.

**Update or remove**

```
CLAUDE plugin update cc-theme@cc-theme
CLAUDE plugin uninstall cc-theme@cc-theme
```

Before uninstalling, ask the person to type `/cc-theme off` so the default look comes back.

## Install by hand

- Desktop app: **+** next to the prompt box → **Plugins** → **Add marketplace** `yjkim-94/cc-theme` → **Add plugin**.
- Terminal session: `/plugin install cc-theme --marketplace yjkim-94/cc-theme`, answer `y`, then Enter for the user scope.
- Shell: `claude plugin install cc-theme --marketplace yjkim-94/cc-theme`

## Use

```
/cc-theme              list the themes and show the current one
/cc-theme aquarium     apply a theme
/cc-theme off          back to the default look
```

The theme follows the app's light or dark mode.

## Notes

- Themes are drawn in the Claude desktop app's Code tab. Requires Claude Code 2.1.323 or later.
- Built and checked on macOS. Windows and Linux use the same steps but are untested.
- The backgrounds are pure SVG (no images, no network requests). The heaviest theme (`aquarium`) used about 38% of one CPU core in our measurements; the others less.
- No sound.

## License

[PolyForm Noncommercial License 1.0.0](LICENSE.md). You may use, change and share it for noncommercial purposes. Commercial use is not allowed.

Required Notice: Copyright (c) 2026 yjkim-94 (https://github.com/yjkim-94/cc-theme)
