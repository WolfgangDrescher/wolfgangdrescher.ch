// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: { enabled: true },
    modules: ['@nuxt/ui', '@nuxt/content', '@nuxt/image'],
    css: ['~/assets/css/main.css'],
    ui: {
        colorMode: false,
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
            { name: 'Alegreya', weights: [400, 500], styles: ['normal', 'italic'] },
            { name: 'Alegreya Sans', weights: [500, 700, 800], styles: ['normal'] },
            { name: 'IBM Plex Mono', weights: [400, 500], styles: ['normal'] },
        ],
    },
    app: {
        head: {
            htmlAttrs: { lang: 'de' },
            title: 'Wolfgang Drescher · Musiktheorie und digitale Notenanalyse',
            meta: [
                { name: 'description', content: 'Professor für Musiktheorie an der Hochschule für Musik Freiburg. Digitale Werkzeuge, mit denen sich Noten durchsuchen, analysieren und erforschen lassen.' },
            ],
            link: [
                { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
            ],
        },
    },
});
