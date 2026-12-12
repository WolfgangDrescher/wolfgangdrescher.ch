import puppeteer from 'puppeteer';

// inspect(page) runs before the PDF is made.
export async function renderPdf(url, { inspect } = {}) {
    const browser = await puppeteer.launch();
    try {
        const page = await browser.newPage();
        await page.emulateMediaType('print');
        const response = await page.goto(url, { waitUntil: 'load' });
        if (!response.ok()) {
            throw new Error(`${url} answered with status ${response.status()}.`);
        }
        await page.evaluate(() => document.fonts.ready);
        if (inspect) await inspect(page);
        return await page.pdf({ preferCSSPageSize: true });
    } finally {
        await browser.close();
    }
}
