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
