// Position in a talk, kept in the URL hash: "#3", later "#3.2" for steps within a slide.
export function useSlideDeck(slideCount) {
    const route = useRoute();
    const router = useRouter();
    const position = ref({ slide: 1, step: 0 });

    const clamp = slide => Math.min(Math.max(Math.trunc(slide) || 1, 1), toValue(slideCount));

    function positionFromHash(hash) {
        const [slide, step] = hash.replace('#', '').split('.').map(Number);
        return { slide: clamp(slide), step: step || 0 };
    }

    function goTo(slide) {
        position.value = { slide: clamp(slide), step: 0 };
        // Replaced, so the back button leaves the talk.
        router.replace({ hash: `#${position.value.slide}` });
    }

    // The server never sees the hash.
    onMounted(() => {
        position.value = positionFromHash(route.hash);
    });
    watch(() => route.hash, (hash) => {
        position.value = positionFromHash(hash);
    });

    const current = computed(() => position.value.slide);

    return {
        current,
        goTo,
        next: () => goTo(current.value + 1),
        previous: () => goTo(current.value - 1),
        first: () => goTo(1),
        last: () => goTo(toValue(slideCount)),
    };
}
