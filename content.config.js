import { defineCollection, defineContentConfig } from '@nuxt/content';
import { z } from 'zod';
import { isFullVersion, readTalkFiles } from './modules/talks/files.js';

const rootDir = process.cwd();
// Kept from Nuxt Content, so drafts never reach the browser.
const hiddenTalks = isFullVersion() ? [] : readTalkFiles(rootDir).filter(talk => talk.isDraft).map(talk => `talks/${talk.slug}.md`);
// Matches no file. It keeps the parse cache of the full version apart from the public one.
const cacheMarker = isFullVersion() ? '.cache-full-version' : '.cache-public-version';

export default defineContentConfig({
    collections: {
        pages: defineCollection({
            type: 'page',
            source: '*.md',
        }),
        projects: defineCollection({
            type: 'page',
            source: 'projects/*.md',
            schema: z.object({
                url: z.string().url(),
                label: z.string(),
                year: z.number().int().optional(),
                color: z.string().regex(/^#[0-9a-f]{6}$/),
                stack: z.array(z.string()).optional(),
                screenshot: z.string().optional(),
                isFeatured: z.boolean().default(false),
            }),
        }),
        openSource: defineCollection({
            type: 'page',
            source: 'open-source/*.md',
            schema: z.object({
                name: z.string(),
                url: z.string().url(),
                summary: z.string(),
                role: z.enum(['author', 'contributor']).default('contributor'),
            }),
        }),
        talks: defineCollection({
            type: 'page',
            source: { include: 'talks/*.md', exclude: [...hiddenTalks, cacheMarker] },
            schema: z.object({
                date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
                occasion: z.string(),
                location: z.string().optional(),
                draft: z.boolean().default(false),
            }),
        }),
        vita: defineCollection({
            type: 'data',
            source: 'vita.yaml',
            schema: z.object({
                categories: z.array(z.string()),
                skills: z.array(z.object({
                    title: z.string(),
                    rows: z.array(z.array(z.object({
                        name: z.string(),
                        isFavorite: z.boolean().default(false),
                    }))),
                })),
                entries: z.array(z.object({
                    period: z.string(),
                    description: z.string(),
                    category: z.string(),
                    icon: z.string(),
                    isOnHome: z.boolean().default(false),
                    isOmittedFromPrint: z.boolean().default(false),
                })),
            }),
        }),
    },
});
