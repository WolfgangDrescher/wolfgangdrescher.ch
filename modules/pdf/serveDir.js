import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const CONTENT_TYPES = {
    '.css': 'text/css',
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
};

// The generated pages load their assets from absolute paths, so file:// does not work.
export function serveDir(dir, { port = 0 } = {}) {
    const server = createServer(async (request, response) => {
        const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        const file = join(dir, normalize(extname(pathname) ? pathname : join(pathname, 'index.html')));
        const info = await stat(file).catch(() => null);
        if (!info?.isFile()) {
            response.writeHead(404).end();
            return;
        }
        response.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream' });
        createReadStream(file).pipe(response);
    });
    return new Promise(resolveListening => server.listen(port, () => resolveListening(server)));
}

export function countPdfPages(pdf) {
    return pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length;
}
