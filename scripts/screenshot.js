import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import puppeteer from 'puppeteer';

// Twice the widest layout width of BrowserFrame (736px, viewport around 796px).
const IMAGE_WIDTH = 1472;
const ASPECT_RATIO = 16 / 10;

const { values: options, positionals: [url, name] } = parseArgs({
    allowPositionals: true,
    options: {
        width: { type: 'string', default: '1280' },
        delay: { type: 'string', default: '0' },
    },
});

const viewportWidth = Number(options.width);
const viewportHeight = viewportWidth / ASPECT_RATIO;

// A fractional viewport height makes the image a pixel too tall or too short.
if (!url || !name || !Number.isInteger(viewportHeight)) {
    console.error('Usage: node scripts/screenshot.js <url> <name> [--width <css px, multiple of 8>] [--delay <ms>]');
    process.exit(1);
}

const file = resolve(import.meta.dirname, `../public/screenshots/${name}.png`);

const browser = await puppeteer.launch();
try {
    const page = await browser.newPage();
    await page.setViewport({
        width: viewportWidth,
        height: viewportHeight,
        deviceScaleFactor: IMAGE_WIDTH / viewportWidth,
    });
    await page.goto(url, { waitUntil: 'networkidle2' });
    await page.evaluate(() => document.fonts.ready);
    await new Promise(resolveDelay => setTimeout(resolveDelay, Number(options.delay)));
    await mkdir(dirname(file), { recursive: true });
    await page.screenshot({ path: file });
    console.log(file);
} finally {
    await browser.close();
}
