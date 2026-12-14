# AGENTS.md

Guidance for coding agents working in this repository. The README describes the
project for humans; this file adds what an agent needs to change it safely.


## Project at a glance

* A personal website: Nuxt 4 with Nuxt UI, Nuxt Content and Tailwind 4,
  generated as static files and copied to the server. Nothing runs on the
  server.
* `app/pages/`: the home page, `/vita`, `/vita/print` and a catch-all for the
  Markdown pages in `content/`.
* `app/components/`: one component per section of the home page
  (`ProjectsSection`, `OpenSourceSection`, `VitaSection`) and the parts they
  share.
* `app/utils/pixelScore.js`: the pixel score, three voices on a grid in which
  a row is a pitch and a column a moment. It composes the notes, runs the
  search for the motif and draws a scene at a given time. `IntroAnimation`,
  `ErrorScore`, `PixelScoreStill` and the preview images all draw with it.
* `app/utils/pixelSound.js`: the sound of the pixel score, one step of a
  scale per row.
* `content/`: projects and open source work as Markdown with front matter, the
  vita as `vita.yaml`. The schemas are in `content.config.js`.
* `modules/vitaPdf/`: renders `/vita/print` to `wolfgang-drescher-vita.pdf`
  during `npm run generate`.
* `scripts/`: screenshots for the project cards.


## Build and check

```sh
npm install
npm run dev
npm run generate
```

* There is no linter and no test suite. Check a change in the running app, at
  the width of a phone and of a desktop, and with reduced motion.
* `npm run generate` needs a Chrome for the PDF. Without the one Puppeteer
  downloads on install, set `PUPPETEER_EXECUTABLE_PATH`.
* The build fails if the vita PDF has more than two pages. A longer entry in
  `content/vita.yaml` or a change to the print components can cause that.
* The fonts are fetched from Google when the app is built or started. Some
  sandboxes block those hosts: then `npm run dev` falls back to system fonts
  and `npm run generate` stops. Say so instead of reporting the build as
  checked.
* A push to `master` deploys the site (`.github/workflows/deploy.yaml`).


## Changes that touch several places

* A change to how `pixelScore.js` composes notes changes every seeded picture:
  the preview images, the letterhead of the vita PDF and the error page.
  Look at all of them.
* A new project: a file in `content/projects/`, its `color`, and for a featured
  project a screenshot from `node scripts/screenshot.js <url> <name>`.
* A vita entry appears on the home page with `isOnHome` and is left out of the
  PDF with `isOmittedFromPrint`.
* The top area of the home page, from the header to the hero, can be dark.
  Style it with the `top-area-dark:` variant of `app/assets/css/main.css`, not
  with `dark:`. The color mode only reaches this area (`nuxt.config.ts`), the
  rest of the site is always light.
* Components that the preview images render import what they use explicitly,
  the auto-imports of Nuxt do not reach them.


## Design

* The site quotes Humdrum: `*>` marks a section, `==` and `*-` end the page.
  The pixel score is the recurring picture, and anything new should come out
  of it rather than next to it.
* Colors: teal for links and accents, the three hit colors of the pixel score
  for the voices, zinc greys for surfaces, and for each project its own color.
* Every animation respects `prefers-reduced-motion` and then shows its settled
  result.
* Text links use the `text-link` utility, headings of a section
  `SectionHeading`.


## Content and language

* The site is in German with Swiss spelling: «ss» instead of «ß», guillemets
  for quotations. Code, comments and commit messages are in English.
* Wrap the prose of every Markdown file (content, README, this file) at 80
  characters. Tables, code blocks and front matter stay unwrapped.


## Code style

* Indent with 4 spaces (`.editorconfig`). JavaScript is ES modules with single
  quotes and semicolons. Vue components use `<script setup>` and plain
  JavaScript.
* Explicit names over comments. A comment is short and says why, not what; two
  lines rather than a paragraph. A function that needs a long comment usually
  needs a different design.
* No comments in Vue `<template>` unless something is truly surprising.
* Numbers that tune an animation or a sound are named constants at the top of
  the file.
* Do not use the em dash (U+2014) in code, comments, content or commit messages.


## Commits

* One subject line in the imperative that says what changes for the user or the
  code, e.g. "Keep header navigation in the top row wherever it fits". No
  prefixes like `feat:`, no trailing period, at most 72 characters.
* Usually no body. Add one only when the reason is not obvious from the subject.
* No fixup commits. Until a commit is merged, correct a mistake in the commit
  it belongs to.
