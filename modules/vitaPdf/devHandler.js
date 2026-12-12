import { renderPdf } from '../pdf/renderPdf.js';

export default defineEventHandler(async (event) => {
    const pdf = await renderPdf(`${getRequestURL(event).origin}/vita/print`);
    setResponseHeader(event, 'Content-Type', 'application/pdf');
    return Buffer.from(pdf);
});
