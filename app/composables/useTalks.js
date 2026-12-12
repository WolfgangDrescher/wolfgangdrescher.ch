const LIST_FIELDS = ['path', 'title', 'description', 'date', 'occasion', 'location', 'draft'];

// Shared key: header, home page and overview fetch once.
export function useTalks() {
    return useAsyncData('talks', () => queryCollection('talks').select(...LIST_FIELDS).order('date', 'DESC').all());
}

export async function useTalkDeck() {
    const { slug } = useRoute().params;
    const { data: talk } = await useAsyncData(`talk-${slug}`, () => queryCollection('talks').path(`/talks/${slug}`).first());

    if (!talk.value) {
        throw createError({ statusCode: 404, statusMessage: 'Vortrag nicht gefunden', fatal: true });
    }

    const slides = computed(() => splitSlides(talk.value.body));

    const abstract = computed(() => talkAbstract(talk.value.body));

    return { talk, slides, abstract, slug };
}
