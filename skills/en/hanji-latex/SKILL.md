---
name: hanji-latex
description: "Use when writing up an analysis of an AI agent's context (system prompts, instruction files, skills, memory, tool results, transcripts) as a PDF report or slide deck with the Hanji LaTeX article class and Beamer theme (latex-hanji): installing the class, theme and fonts, building from LaTeX, Markdown or Org with hanji-export, choosing the blocks for prompt excerpts, transcript turns, tool calls, before-and-after rewrites, callouts and measurement tables, choosing light, dark or print mode, saving charts so they take the page colour, and acting on hanji-export's warning about characters the fonts cannot print (emoji such as a check mark, or hanja in Pretendard text), which print as boxes while the build still succeeds."
license: CC-BY-4.0
---

# Writing up an AI agent analysis as a LaTeX report and slides with Hanji

## Questions to ask

Ask these before you start a write-up with Hanji, and again before you share the PDF.

1. **Which way do I write, LaTeX, Markdown or Org, and what must be installed first?** All three end in the same PDF through one command. Each needs XeLaTeX and three fonts. Markdown also needs pandoc, and Org needs Emacs.
2. **Which block fits what I am quoting, a prompt, a transcript turn, a rewrite or a measurement?** Each has its own block, so a reader can tell a quoted prompt from the agent's reply and from your own text.
3. **Which mode do I build, light, dark or print, and what keeps the text readable in it?** The three modes share one set of colour names. The tests check each text colour against the background it sits on.
4. **What does a build that finishes without an error not tell me?** It does not tell you that every character printed. A character the fonts lack still builds, as a box, and only a warning from `hanji-export` says so.

## Guide

An analysis of an AI agent's context asks how its system prompt, instruction files, skills, memory and tool results are put together, and what changes when one of them is rewritten. A write-up of such an analysis quotes things that ordinary report templates handle badly: long prompts, the turns of a session between a user, the agent and its tools, a rule before and after a rewrite, and tables of measurements. latex-hanji is a XeLaTeX article class and a Beamer theme built around those quotations, in the colours of the Hanji colorscheme. It has three modes: light (warm paper), dark (espresso) and print (white paper, readable in black and white).

![A report page in light mode: the end of a prompt excerpt, a user turn, an assistant turn, a tool call and its result, a finding, and a before-and-after rewrite](/guides/hanji-latex/article-page.png)

### Step 1: install the fonts, then link the class and theme

You need XeLaTeX (the repository was tested with TeX Live 2026) and three fonts, all under the SIL Open Font License and not included in the repository:

- Noto Serif CJK KR for body text and headings;
- Pretendard for prompt excerpts, callouts, user turns and margin notes;
- Iosevka SS14 for code, tool turns and the numbers in tables.

For Markdown you also need pandoc 3, and for Org, Emacs with Org. Then link the class and theme into your personal TeX tree:

```sh
git clone https://github.com/iParkHanji/latex-hanji.git
cd latex-hanji
./install.sh
kpsewhich hanji-article.cls beamerthemehanji.sty
```

`install.sh` makes links, not copies, so pulling the repository updates the installed files. It also links `hanji-export` into `.local/bin` in your home folder. `kpsewhich` prints a path for each file when TeX can find both.

### Step 2: write in the format you already use, and build with one command

- **LaTeX:** `\documentclass[light]{hanji-article}` for a report, or `\usetheme[light]{hanji}` in a Beamer deck.
- **Markdown:** fenced divs and spans, such as `::: prompt` and `[text]{.added}`.
- **Org:** `#+latex_class: hanji-article` (or `hanji-beamer`) and special blocks such as `#+begin_prompt`; the repository's `emacs/hanji-ox.el` defines the classes.

`hanji-export` builds a PDF from any of the three:

```sh
hanji-export report.org
hanji-export notes.md --mode dark
hanji-export talk.md --beamer --output slides.pdf
```

The PDF is written next to the input unless `--output` names another place. `hanji-export` builds in a temporary folder and keeps only the PDF; the LaTeX log is deleted with the folder. When LaTeX stops on an error, `hanji-export` prints the error and exits with a failure. A character missing from the fonts does not stop LaTeX: `hanji-export` writes the PDF, exits as usual, and prints a warning naming each such character and its font.

### Step 3: put each thing you quote in its own block

| What you quote | LaTeX | Markdown |
|---|---|---|
| A prompt or instruction file | `prompt[label]` | `::: {.prompt label="STYLE.md"}` |
| A user or assistant turn | `userturn`, `assistantturn` | `::: userturn`, `::: assistantturn` |
| A tool call and its result | `toolcall`, `toolresult[badge={…}]` | `::: toolcall`, `::: toolresult`, with the command in a fenced code block inside |
| A rewrite | `comparison` with `before[label]` and `after[label]`; `\removed{…}`, `\added{…}` | `::: comparison` with `::: before` and `::: after`; `[text]{.removed}`, `[text]{.added}` |
| A finding, a caveat or a note on method | `finding[title]`, `caveat[title]`, `method[title]` | `::: finding`, with `title="…"` |
| A measurement | column type `N` for numbers, `\sparkbar{value}{max}` for a small bar in a cell, `hanjitable{caption}{label}` | a pipe table |

In Org the same names are special blocks: `#+begin_prompt`, `#+begin_userturn`, `#+begin_comparison` and so on. A prompt block may run across pages, so a long prompt is quoted whole instead of shrunk into a small code box. Tool turns are kept verbatim, so on a slide they need a `[fragile]` frame. The Beamer theme adds slide types for an agenda, a section's claim, a slide with a takeaway, a single highlighted sentence, a chart and a closing slide: `\agendaframe`, `\sectionthesis{…}`, `withtakeaway{…}`, `\highlightframe{…}{…}`, `\chartframe{…}{…}{…}` and `\closingframe{…}`.

![A chart slide in light mode: three lines of clean diffs by turn, with a boxed takeaway in the corner](/guides/hanji-latex/chart-slide.png)

### Step 4: choose the mode, and draw charts for it

Set the mode in the file (`[dark]` as the class or theme option, `mode: dark` in Markdown metadata, or in Org `#+latex_class_options: [dark]` for a report and `#+beamer_theme: hanji [dark]` for slides), or pass `--mode`, which overrides the file. Print mode uses white paper and near-black inks and greys, and it brackets the diff marks, so a removal and an addition still read apart on a black-and-white printer.

Charts drawn in the document with pgfplots take the palette's chart colours for the mode. A chart made elsewhere and included as an image keeps its own colours: draw it with dark ink for light and print documents and light ink for dark ones, and save it with a transparent background so it takes the page colour. A chart saved on opaque white shows as a white box on the paper page. gghanji (R) and hanji-mplstyle (Python), from the [Hanji colorscheme](https://ie-on-ai.github.io/en/guides/hanji-colorscheme/), save transparent charts by default.

### Step 5: know what the tests check

`bash tests/run.sh` compiles every fixture and sample in every mode and checks:

- that every declared pair of text colour and background reaches 4.5:1, the WCAG Level AA minimum for normal text [1], in every mode;
- the page geometry, and that nothing runs off the page;
- missing glyphs;
- that dark mode never falls back to black ink;
- the Markdown and Org paths.

The templates name colours by role (`hanjiInk`, `hanjiAccent` and the rest), never by value, and a lint test enforces it. All of these tests run on the repository's own samples and fixtures. None of them reads your document.

## Checks

Run these before you share a report or a deck:

- `kpsewhich` finds both `hanji-article.cls` and `beamerthemehanji.sty`.
- The PDF builds in each mode you will share, and you looked at every page in each.
- `hanji-export` printed no warning about missing characters in any mode you will share.
- The details on page one (author, version, licence, metrics) say what you mean. Page one names a licence only when you set `\license{…}`.
- Every number that did not come from a real run is labelled illustrative on the page, as the repository's samples do.
- Each included chart is saved on a transparent background, with ink that suits the mode.
- If you changed the class, the theme or the templates, `bash tests/run.sh` passes.

## Limits

Keep these limits in mind when you rely on this guide:

- The contrast test checks the pairs of text colour and background it declares, against WCAG's minimum for normal text [1]. It does not check images or charts you include, nor WCAG's separate criterion for the contrast of non-text elements [1].
- The tests run on the repository's samples and fixtures, not on your document. `hanji-export` reports a LaTeX error and warns about a missing character, but a missing character does not change its exit status, and it does not report a line that runs past the margin (an overfull box).
- Pretendard has no hanja. Neither Noto Serif CJK KR nor Pretendard has emoji such as the check mark.
- The output is PDF only.
- The repository was tested with TeX Live 2026. Other versions were not tested. The fonts are not included.
- The sample article and deck in the repository, and the page images here, use illustrative numbers. They show the layout, not a result.
