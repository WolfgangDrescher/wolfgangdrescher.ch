const SITE_DESCRIPTION = 'Professor für Musiktheorie an der Hochschule für Musik Freiburg. Digitale Werkzeuge, mit denen sich Noten durchsuchen, analysieren und erforschen lassen.';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: { enabled: true },
    modules: ['@nuxt/ui', '@nuxt/content', '@nuxt/image', 'nuxt-og-image'],
    site: {
        url: 'https://wolfgangdrescher.ch',
    },
    ogImage: {
        zeroRuntime: true,
        defaults: { height: 630 },
    },
    css: ['~/assets/css/main.css'],
    // The color mode only reaches the top area of the home page, the rest of the site stays light.
    colorMode: {
        preference: 'light',
        fallback: 'light',
        storageKey: 'top-area-theme',
        dataValue: 'top-area',
        classPrefix: 'top-area-',
    },
    content: {
        experimental: {
            sqliteConnector: 'native',
        },
    },
    icon: {
        clientBundle: {
            scan: true,
        },
    },
    fonts: {
        families: [
            { name: 'Alegreya', weights: [400, 500], styles: ['normal', 'italic'], global: true },
            { name: 'Alegreya Sans', weights: [500, 700, 800], styles: ['normal'], global: true },
            { name: 'IBM Plex Mono', weights: [400, 500], styles: ['normal'], global: true },
        ],
    },
    app: {
        head: {
            htmlAttrs: { lang: 'de' },
            title: 'Wolfgang Drescher · Musiktheorie und digitale Notenanalyse',
            meta: [
                { name: 'description', content: SITE_DESCRIPTION },
                { property: 'og:description', content: SITE_DESCRIPTION },
                { property: 'og:type', content: 'website' },
            ],
            link: [
                { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
            ],
        },
    },
});
