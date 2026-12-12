# wolfgangdrescher.ch

```cpp
#include <music/theory>
#include <web/development>

class WolfgangDrescher : public MusicTheorist, public Developer {
public:
    Tools build() {
        return notes | search | analyze | explore;
    }
};
```

Personal website, built with [Nuxt](https://nuxt.com),
[Nuxt UI](https://ui.nuxt.com) and [Nuxt Content](https://content.nuxt.com).

```bash
npm install
npm run dev
```

Screenshots for the project cards, sized for the browser frame, are written to
`public/screenshots/<name>.png`:

```bash
node scripts/screenshot.js https://example.org example
```

`scripts/screenshots.sh` rebuilds all of them.

`/vita/print` is the vita laid out for A4. `npm run generate` renders it to
`dist/wolfgang-drescher-vita.pdf` with Puppeteer and fails if the PDF has more
than two pages. Without the Chrome that Puppeteer downloads on install, set
`PUPPETEER_EXECUTABLE_PATH` to a local Chrome.

## Talks

One Markdown file per talk in `content/talks/`. It becomes a page to read
(`/talks/<name>`), a presentation (`/talks/<name>/present`) and a
PDF (`/talks/<name>.pdf`, one 16:9 page per slide).

```md
---
title: Muster im Choralsatz
description: One sentence for the card and for search engines.
date: 2027-03-14
occasion: Jahrestagung
location: Freiburg im Breisgau
draft: true
---

::abstract
Shown above the slides on the page to read, never on a slide.
::

---

# Muster im Choralsatz

---

# A statement

---

## A heading

- and a list

::notes
Text shown next to the slide on the page to read.
::
```

Slides are separated by `---` with an empty line above and below. The build
fails if a `---` sits directly under a line of text, because Markdown reads
that as a heading.

A line `:slide{…}` sets up one slide:

| Option | Effect |
| --- | --- |
| `title` | title slide, the first slide has it by itself |
| `logo` | logo of the university on a title slide |
| `closing` | last slide with the address of the talk, headed `</talk>` unless it has a heading |
| `section` | opens a section, its heading stands in the footer of the slides that follow |
| `top`, `middle`, `bottom` | vertical position, `middle` by itself if the slide opens with `#` |
| `left`, `center`, `right` | text alignment |
| `dark` | inverted colours |
| `frayed` | frayed pixels in the top right corner, as on the preview image; `title` and `closing` always have them |
| `background="…"` | image behind the slide |

Three components, everything else is Markdown:

| Component | Shows |
| --- | --- |
| `::image{src="…" alt="…" caption="…" fit="cover"}` | an image, a Markdown image is its short form |
| `::columns{ratio="2:1"}` with `#left` and `#right` | two columns with any content |
| `:placeholder{label="…" ratio="4:3"}` | a grey box for an image that is still missing |

A component inside another one takes one more colon.

In the presentation: arrows, space, Page Up and Page Down move, `F` toggles
fullscreen, `O` the overview, `B` a dark screen. The slide number is in the
URL.

### Public and private

| Marked as | Public build (`npm run generate`) | Full version |
| --- | --- | --- |
| `draft: true` | talk is missing altogether | included |
| `::private … ::` around content, notes or whole slides | removed | included |

`npm run dev` shows the full version. The public build ends with a check that
searches the output for the private texts and fails on a match.

This repository is public: everything committed can be read on GitHub and
stays in its history, whatever the build leaves out. Text in `::private` is
only kept off the website.

### At the lectern, without a network

```bash
npm run generate:talk
```

```bash
npm run preview:talk
```

The first command needs a connection once, for the fonts. It writes the full
version to `dist-talks/`, which is never deployed. The second serves it at
`http://localhost:3000/talks`.
