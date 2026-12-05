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

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install cc-theme --marketplace yjkim-94/cc-theme
```

Answer `y` to add the marketplace, then pick a scope (user scope keeps it for every session).

From a shell:

```
claude plugin install cc-theme --marketplace yjkim-94/cc-theme
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `yjkim-94/cc-theme`, then Add plugin.

## Use

```
/cc-theme              list the themes
/cc-theme aquarium     apply a theme
/cc-theme off          back to the default look
```

Nothing changes when you install it: a theme appears only after you pick one, and your choice is kept across sessions. The theme follows the app's light or dark mode.

## Notes

- Built and checked on the desktop app. The mobile app has not been verified.
- The backgrounds are pure SVG (no images, no network requests). The heaviest theme (`aquarium`) used about 38% of one CPU core in our measurements; the others less.
- No sound.

## License

[PolyForm Noncommercial License 1.0.0](LICENSE.md). You may use, change and share it for noncommercial purposes. Commercial use is not allowed.

Required Notice: Copyright (c) 2026 yjkim-94 (https://github.com/yjkim-94/cc-theme)
