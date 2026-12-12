import { resolve } from 'node:path';
import { serveDir } from '../modules/pdf/serveDir.js';

// Serves a generated site, e.g. the full talks version offline.
const [dir = 'dist', port = 3000] = process.argv.slice(2);

await serveDir(resolve(dir), { port: Number(port) });
console.log(`${dir} → http://localhost:${port}/talks`);
