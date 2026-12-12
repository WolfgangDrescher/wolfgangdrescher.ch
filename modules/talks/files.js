import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const TALKS_ROUTE = '/talks';
export const TALKS_CONTENT_DIR = 'content/talks';
export const FULL_VERSION_DIR = 'dist-talks';

// With drafts and private parts: for dev and the lectern.
export function isFullVersion() {
    return process.env.NODE_ENV === 'development' || process.env.TALKS_PRIVATE === 'true';
}

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n?/;

export function withoutFrontmatter(raw) {
    return raw.replace(FRONTMATTER, '');
}

function frontmatterValue(raw, key) {
    const [, frontmatter = ''] = FRONTMATTER.exec(raw) ?? [];
    const [, value] = new RegExp(`^${key}:\\s*(.*?)\\s*$`, 'm').exec(frontmatter) ?? [];
    return value?.replace(/^(['"])(.*)\1$/, '$2');
}

// From disk: drafts must be known before Nuxt Content runs.
export function readTalkFiles(rootDir) {
    const dir = join(rootDir, TALKS_CONTENT_DIR);
    if (!existsSync(dir)) return [];
    return readdirSync(dir).filter(name => name.endsWith('.md')).map((name) => {
        const slug = name.slice(0, -'.md'.length);
        const raw = readFileSync(join(dir, name), 'utf8');
        return { slug, raw, title: frontmatterValue(raw, 'title') ?? slug, isDraft: frontmatterValue(raw, 'draft') === 'true' };
    });
}

export function publishedTalkFiles(rootDir) {
    return readTalkFiles(rootDir).filter(talk => isFullVersion() || !talk.isDraft);
}
