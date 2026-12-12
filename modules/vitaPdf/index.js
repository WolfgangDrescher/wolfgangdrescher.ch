import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { addPrerenderRoutes, addServerHandler, createResolver, defineNuxtModule } from 'nuxt/kit';
import { renderPdf } from './renderPdf.js';

const PRINT_ROUTE = '/vita/print';
const PDF_ROUTE = '/wolfgang-drescher-vita.pdf';
const MAX_PAGES = 2;
const CONTENT_TYPES = {
    '.css': 'text/css',
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
};

// The generated pages load their assets from absolute paths, so file:// does not work.
function servePublicDir(publicDir) {
    const server = createServer(async (request, response) => {
        const { pathname } = new URL(request.url, 'http://localhost');
        const file = join(publicDir, extname(pathname) ? pathname : join(pathname, 'index.html'));
        try {
            const body = await readFile(file);
            response.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream' });
            response.end(body);
        } catch {
            response.writeHead(404).end();
        }
    });
    return new Promise(resolveListening => server.listen(0, () => resolveListening(server)));
}

async function writePdf(publicDir) {
    const server = await servePublicDir(publicDir);
    try {
        const pdf = Buffer.from(await renderPdf(`http://localhost:${server.address().port}${PRINT_ROUTE}`));
        const pageCount = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length;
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
