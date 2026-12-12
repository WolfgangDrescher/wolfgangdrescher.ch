import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { addPrerenderRoutes, addServerHandler, createResolver, defineNuxtModule, useLogger } from 'nuxt/kit';
import { renderPdf } from '../pdf/renderPdf.js';
import { countPdfPages, serveDir } from '../pdf/serveDir.js';
import { findSetextTrap, publicTalkBody } from './body.js';
import { FULL_VERSION_DIR, TALKS_ROUTE, isFullVersion, publishedTalkFiles, readTalkFiles } from './files.js';
import { assertNothingPrivate } from './leakCheck.js';

const SLIDE_ASPECT_RATIO = 16 / 9;
const ASPECT_RATIO_TOLERANCE = 0.01;

const logger = useLogger('talks');

function pageAspectRatios(pdf) {
    return [...pdf.toString('latin1').matchAll(/\/MediaBox\s*\[\s*[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)\s*\]/g)]
        .map(([, width, height]) => width / height);
}

async function writeTalkPdf(origin, publicDir, slug) {
    let slideCount;
    const pdf = Buffer.from(await renderPdf(`${origin}${TALKS_ROUTE}/${slug}/print`, {
        inspect: async (page) => {
            slideCount = await page.evaluate(() => document.querySelectorAll('[data-slide]').length);
        },
    }));
    const pageCount = countPdfPages(pdf);
    if (!slideCount || pageCount !== slideCount) {
        throw new Error(`The PDF of the talk "${slug}" has ${pageCount} pages for ${slideCount} slides.`);
    }
    if (pageAspectRatios(pdf).some(ratio => Math.abs(ratio - SLIDE_ASPECT_RATIO) > ASPECT_RATIO_TOLERANCE)) {
        throw new Error(`The PDF of the talk "${slug}" is not 16:9 on every page.`);
    }
    await mkdir(join(publicDir, TALKS_ROUTE), { recursive: true });
    await writeFile(join(publicDir, TALKS_ROUTE, `${slug}.pdf`), pdf);
}

async function writeTalkPdfs(publicDir, talks) {
    const server = await serveDir(publicDir);
    try {
        for (const talk of talks) {
            await writeTalkPdf(`http://localhost:${server.address().port}`, publicDir, talk.slug);
        }
    } finally {
        server.close();
    }
}

export default defineNuxtModule({
    meta: { name: 'talks' },
    async setup(options, nuxt) {
        const { rootDir } = nuxt.options;
        const talks = publishedTalkFiles(rootDir);
        const brokenFiles = [];

        nuxt.options.runtimeConfig.public.isFullTalkVersion = isFullVersion();

        nuxt.hook('content:file:afterParse', ({ file, content, collection }) => {
            if (collection.name !== 'talks') return;
            const trappedLine = findSetextTrap(file.body);
            if (trappedLine) {
                const message = `${file.path}: "---" directly below «${trappedLine}» makes a heading, not a new slide. Put an empty line between them.`;
                brokenFiles.push(message);
                // Thrown too, so the file is not cached as parsed.
                throw new Error(message);
            }
            // The toc would keep headings of private slides.
            delete content.body.toc;
            if (!isFullVersion()) content.body.value = publicTalkBody(content.body.value);
        });

        if (nuxt.options.dev) {
            const { resolve } = createResolver(import.meta.url);
            addServerHandler({ middleware: true, handler: resolve('./devHandler.js') });
            return;
        }

        // Apart from dist, so it cannot be deployed by accident.
        if (isFullVersion()) {
            nuxt.options.nitro.output = { ...nuxt.options.nitro.output, publicDir: join(rootDir, FULL_VERSION_DIR) };
        }

        if (talks.length) {
            // Print pages are never linked, the others only from the header.
            addPrerenderRoutes([
                TALKS_ROUTE,
                ...talks.flatMap(({ slug }) => ['', '/present', '/print'].map(page => `${TALKS_ROUTE}/${slug}${page}`)),
            ]);
        }

        nuxt.hook('nitro:init', (nitro) => {
            nitro.hooks.hook('compiled', async () => {
                const { publicDir } = nitro.options.output;
                if (brokenFiles.length) throw new Error(brokenFiles.join('\n'));
                await writeTalkPdfs(publicDir, talks);
                if (isFullVersion()) {
                    logger.warn(`Full version with drafts and private content in ${FULL_VERSION_DIR}/. Do not deploy it.`);
                    return;
                }
                // public/ is copied whole, drafts included.
                for (const draft of readTalkFiles(rootDir).filter(talk => talk.isDraft)) {
                    await rm(join(publicDir, TALKS_ROUTE, draft.slug), { recursive: true, force: true });
                }
                const needleCount = assertNothingPrivate(rootDir, publicDir);
                logger.success(`Public build checked against ${needleCount} private fragments.`);
            });
        });
    },
});
