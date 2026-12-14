import { defineCollection, defineContentConfig } from '@nuxt/content';
import { z } from 'zod';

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
                // Overrides the GitHub numbers on the card.
                stats: z.array(z.enum(['commits', 'pullRequests', 'version', 'stars'])).optional(),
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
