const SITE_NAME = 'Wolfgang Drescher';
const NAME_WITH_TITLE = `Prof. ${SITE_NAME}`;
const SITE_SUBJECT = 'Musiktheorie und digitale Notenanalyse';

// Sets the title and the preview image that messengers show for a shared link.
export function usePageMeta({ title, subtitle, description, seedText, hasPortrait = false } = {}) {
    const route = useRoute();
    const fullTitle = `${title ?? SITE_NAME} · ${title ? SITE_NAME : SITE_SUBJECT}`;

    useSeoMeta({ title: fullTitle, ogTitle: fullTitle });
    if (description) useSeoMeta({ description, ogDescription: description });
    defineOgImage('Page', {
        title: title ?? NAME_WITH_TITLE,
        subtitle: subtitle ?? (title ? NAME_WITH_TITLE : SITE_SUBJECT),
        seed: seedFromText(seedText ?? route.path),
        hasPortrait,
    });
}
