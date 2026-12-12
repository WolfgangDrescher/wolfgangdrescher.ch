import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, extname, join, relative } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { TALKS_ROUTE, readTalkFiles } from './files.js';

const TEXT_EXTENSIONS = ['.html', '.js', '.json', '.txt', '.css', '.xml', '.svg', '.md'];
const SQL_DUMP = 'sql_dump.txt';
// Shorter fragments match harmless text.
const MIN_NEEDLE_LENGTH = 12;
const PRIVATE_BLOCK = /^::private[^\n]*\n([\s\S]*?)^::[ \t]*$/gm;

function listFiles(dir) {
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        return entry.isDirectory() ? listFiles(join(dir, entry.name)) : [join(dir, entry.name)];
    });
}

// Rendering drops Markdown syntax, so only plain runs can be searched.
function plainFragments(markdown) {
    return markdown
        .split(/[\n*_`[\]()<>{}|#"'!\\]+/)
        .map(fragment => fragment.trim())
        .filter(fragment => fragment.length >= MIN_NEEDLE_LENGTH);
}

function privateNeedles(rootDir) {
    const talks = readTalkFiles(rootDir);
    const privateBlocks = talks
        .filter(talk => !talk.isDraft)
        .flatMap(talk => [...talk.raw.matchAll(PRIVATE_BLOCK)].map(match => match[1]));
    const drafts = talks.filter(talk => talk.isDraft);
    return [...new Set([
        ...privateBlocks.flatMap(plainFragments),
        // Not the text: a draft may quote what is public elsewhere.
        ...drafts.flatMap(talk => [`${TALKS_ROUTE}/${talk.slug}`, ...plainFragments(talk.title)]),
    ])];
}

function searchableText(file) {
    if (basename(file) === SQL_DUMP) {
        return gunzipSync(Buffer.from(readFileSync(file, 'utf8'), 'base64')).toString('utf8');
    }
    return TEXT_EXTENSIONS.includes(extname(file)) ? readFileSync(file, 'utf8') : '';
}

// Fails if anything private reached the public output.
export function assertNothingPrivate(rootDir, publicDir) {
    const needles = privateNeedles(rootDir);
    const leaks = listFiles(publicDir).flatMap((file) => {
        const name = `/${relative(publicDir, file)}`;
        const text = searchableText(file);
        return needles
            .filter(needle => name.includes(needle) || text.includes(needle))
            .map(needle => `${name}: «${needle}»`);
    });
    if (leaks.length) {
        throw new Error(`The public build contains private talk content:\n${leaks.join('\n')}`);
    }
    return needles.length;
}
