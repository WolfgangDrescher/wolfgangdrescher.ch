export default defineAppConfig({
    ui: {
        colors: {
            primary: 'teal',
            neutral: 'zinc',
        },
        prose: {
            p: { base: 'my-4 leading-normal' },
            a: { base: 'border-0 font-normal text-primary-700 underline hover:text-primary-800' },
            code: { base: 'rounded-sm border-zinc-300 bg-white px-1 py-0 text-[.8em] font-normal' },
        },
    },
});
