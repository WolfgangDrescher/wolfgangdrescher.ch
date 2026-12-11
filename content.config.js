import { defineCollection, defineContentConfig } from '@nuxt/content';
import { z } from 'zod';

export default defineContentConfig({
    collections: {
        projects: defineCollection({
            type: 'page',
            source: 'projects/*.md',
            schema: z.object({
                url: z.string().url(),
                label: z.string(),
                year: z.number().int().optional(),
                color: z.string().regex(/^#[0-9a-f]{6}$/),
                stack: z.array(z.string()).optional(),
                isFeatured: z.boolean().default(false),
            }),
        }),
    },
});
