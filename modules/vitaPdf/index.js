import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { addPrerenderRoutes, addServerHandler, createResolver, defineNuxtModule } from 'nuxt/kit';
import { renderPdf } from '../pdf/renderPdf.js';
import { countPdfPages, serveDir } from '../pdf/serveDir.js';

const PRINT_ROUTE = '/vita/print';
const PDF_ROUTE = '/wolfgang-drescher-vita.pdf';
const MAX_PAGES = 2;

async function writePdf(publicDir) {
    const server = await serveDir(publicDir);
    try {
        const pdf = Buffer.from(await renderPdf(`http://localhost:${server.address().port}${PRINT_ROUTE}`));
        const pageCount = countPdfPages(pdf);
        if (pageCount > MAX_PAGES) {
            throw new Error(`The vita PDF has ${pageCount} pages, but at most ${MAX_PAGES} are allowed.`);
        }
        await writeFile(join(publicDir, PDF_ROUTE), pdf);
    } finally {
        server.close();
    }
}

export default defineNuxtModule({
    meta: { name: 'vita-pdf' },
    setup(options, nuxt) {
        if (nuxt.options.dev) {
            const { resolve } = createResolver(import.meta.url);
            addServerHandler({ route: PDF_ROUTE, handler: resolve('./devHandler.js') });
            return;
        }
        // No page links to the print page, so the crawler would not find it.
        addPrerenderRoutes(PRINT_ROUTE);
        nuxt.hook('nitro:init', (nitro) => {
            nitro.hooks.hook('compiled', () => writePdf(nitro.options.output.publicDir));
        });
    },
});
