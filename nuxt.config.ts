// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: { enabled: true },
    modules: ['@nuxt/ui', '@nuxt/content'],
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
});
