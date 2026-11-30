---
name: hanji-colorscheme
description: "Use when installing, switching or changing the Hanji colorscheme (warm paper and espresso themes) in a terminal, shell prompt, command-line tool, editor, coding agent, app or chart library: finding the theme file and README for each tool, confirming that the tool loaded the theme, switching between light and dark, changing a colour in the shared palette rather than in generated files, reading the WCAG contrast report, regenerating and testing, and finding the copies of a colour that the generators do not rewrite."
license: CC-BY-4.0
---

# Setting up the Hanji colorscheme across your tools

## Questions to ask

Ask these before you install Hanji in a tool, and again before you change one of its colours.

1. **Which file do I install for my tool, and how do I switch between light and dark?** Each tool has its own folder and README. Switching works differently in each tool.
2. **Does the text stay readable on warm paper and on espresso, and what exactly was checked?** A contrast check covers the pairs it lists and nothing else.
3. **How do I change one colour and regenerate every theme without breaking the others?** Change the palette, not the generated files, and find the places that keep their own copy of a colour.
4. **What does a passing check not tell me?** It does not show that every application draws the theme as you expect.

## Guide

Hanji is a colorscheme in two themes: light is warm paper (`#F3EDDF`) with dark ink, and dark is espresso (`#1E1C1A`) with warm light ink. Every theme file comes from one palette, `hanji-palette/src/hanji_palette/palette_data.py`, through one generator per tool. This site uses the same two backgrounds.

### Step 1: find your tool's folder and its README

Each tool has a folder named `<tool>-hanji` with a README. The README lists the files, the install steps, how to switch between light and dark, what was checked and with which version, and which files are generated.

| Area | Folders |
|---|---|
| Terminals | `ghostty-hanji`, `cmux-hanji`, `kitty-hanji`, `wezterm-hanji` |
| Shell and prompt | `fish-hanji`, `starship-hanji`, `tmux-hanji`, `herdr-hanji` |
| Command-line tools | `bat-hanji`, `delta-hanji`, `fzf-hanji`, `lazygit-hanji`, `lsd-hanji`, `yazi-hanji`, `vhs-hanji` |
| Editors | `emacs-hanji`, `engrave-faces`, `nvim-hanji` |
| Coding agents | `claude-code-hanji`, `cc-statusline-hanji`, `pi-hanji` |
| Apps and web | `chrome-hanji`, `css-hanji`, `raycast-hanji`, `slack-hanji` |
| Charts and documents | `gghanji`, `mplstyle-hanji`, `latex-hanji` |

Installing means following the README: for most tools you copy a theme file into the tool's own configuration, and for gghanji and the Matplotlib style you install a package. The repository's own commands never install anything.

### Step 2: install one theme and confirm that the tool loaded it

Follow the README's install steps, then repeat its own check on your machine. For example, bat lists its themes only after its cache is rebuilt:

```sh
bat cache --build
bat --list-themes | grep hanji
```

Ghostty checks its configuration with `ghostty +validate-config`, and in Neovim `:echo g:colors_name` prints `hanji` once the theme is loaded. If the check fails, the tool has not loaded the theme; look first at where you copied the file.

### Step 3: switch between light and dark

Each tool switches in its own way, and the README gives the exact setting. Three examples:

- Ghostty follows the system appearance with `theme = light:hanji-light,dark:hanji-dark`.
- bat takes a light and a dark theme through `BAT_THEME_LIGHT` and `BAT_THEME_DARK`.
- Neovim takes the variant from the `theme` option of `require("hanji").setup()`. Setting `background` does not switch it.

### Step 4: change a colour in the palette, not in a generated file

Edit `palette_data.py`, then run from the repository root:

```sh
bash manage.sh generate
```

The script runs the contrast check first and writes the theme files only if it passes. Then read the diff, run the tests (`uv run pytest -q` in `hanji-palette`), and search the checkout for the old value. Some places keep their own copy of a colour: the Engrave Faces presets, gghanji's `R/palettes.R`, and tests that pin a value. The tests fail until those copies match the palette again.

### Step 5: read the contrast report

`validate` checks each text role (keyword, string, comment, error, the heading levels and the rest) against the main background of each theme. It uses WCAG's contrast ratio and fails any pair below 4.5:1, the Level AA minimum for normal text [1]. Pairs at 7:1 or more also meet the Level AAA minimum [1], and the report marks them. It holds headings to the same 4.5:1, although WCAG allows less for large text [1].

## Checks

Run these after you install Hanji or change a colour:

- The tool lists or loads the theme, by the check in its README, in both light and dark.
- `validate` ends with 0 failures for both themes and exits without an error.
- `git diff --stat` after `generate` lists only the files you meant to change, and no generated file was edited by hand.
- `uv run pytest -q` passes. A failure that names a copy of a colour or a pinned value was fixed at its source, not by loosening the test.
- A search of the checkout for the old hex value finds only copies you chose to keep.
- You looked at what the contrast report does not cover in the tools you use: selection, search highlights, popups, diff backgrounds and status lines.

## Limits

Keep these limits in mind when you rely on this guide:

- `validate` checks text colours against each theme's main background only. It does not check selections, popups or other surfaces, nor WCAG's separate criterion for the contrast of non-text elements [1].
- A contrast ratio says nothing about the font, its size, the display or the light in the room.
- The Python tests check the generated files, and load some of them into the real tool where it is installed (lsd, tmux, Neovim, and the Claude Code status line with jq); otherwise they skip. They do not show that each application draws the theme as intended.
- Each README names the version of the tool that was checked. Other versions were not tested.
- The repository ships no screenshots, so this page shows none.
