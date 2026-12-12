import { renderPdf } from '../pdf/renderPdf.js';

const PDF_PATH = /^(\/talks\/[\w-]+)\.pdf$/;

// Middleware, so the pages below /talks stay reachable.
export default defineEventHandler(async (event) => {
    const { origin, pathname } = getRequestURL(event);
    const [, talkPath] = PDF_PATH.exec(pathname) ?? [];
    if (!talkPath) return;
    const pdf = await renderPdf(`${origin}${talkPath}/print`);
    setResponseHeader(event, 'Content-Type', 'application/pdf');
    return Buffer.from(pdf);
});
