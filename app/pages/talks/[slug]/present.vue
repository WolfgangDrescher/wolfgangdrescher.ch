<script setup>
import { useEventListener, useFullscreen, useIdle, useSwipe } from '@vueuse/core';

definePageMeta({ layout: 'stage' });

const CONTROLS_IDLE_TIME = 2500;
const SWIPE_THRESHOLD = 50;
const INTERACTIVE_ELEMENTS = 'a, button, input, select, textarea';
const MIN_OVERVIEW_COLUMNS = 3;
const MAX_OVERVIEW_COLUMNS = 5;

const { talk, slides } = await useTalkDeck();
const deck = useSlideDeck(() => slides.value.length);

const stage = useTemplateRef('stage');
const overview = useTemplateRef('overview');
const { isFullscreen, toggle: toggleFullscreen } = useFullscreen(stage);
// Only the mouse brings the controls back, not every step.
const { idle: isIdle } = useIdle(CONTROLS_IDLE_TIME, { events: ['mousemove'], initialState: true });
// At most two screens to scroll.
const overviewColumns = computed(() => Math.min(Math.max(Math.ceil(Math.sqrt(slides.value.length / 2)), MIN_OVERVIEW_COLUMNS), MAX_OVERVIEW_COLUMNS));

const isOverviewOpen = ref(false);
const isBlank = ref(false);
const isReady = ref(false);

function focusCurrentThumbnail() {
    overview.value?.querySelector('[aria-current="true"]')?.focus();
}

async function toggleOverview() {
    isOverviewOpen.value = !isOverviewOpen.value;
    await nextTick();
    if (isOverviewOpen.value) focusCurrentThumbnail();
    else stage.value.focus();
}

function openSlide(number) {
    deck.goTo(number);
    toggleOverview();
}

const KEY_ACTIONS = {
    // PageDown and PageUp are what presenter remotes send.
    'ArrowRight': deck.next,
    'ArrowDown': deck.next,
    'PageDown': deck.next,
    ' ': deck.next,
    'Enter': deck.next,
    'ArrowLeft': deck.previous,
    'ArrowUp': deck.previous,
    'PageUp': deck.previous,
    'Backspace': deck.previous,
    'Home': deck.first,
    'End': deck.last,
    'f': toggleFullscreen,
    'o': toggleOverview,
    'ü': toggleOverview,
    // Sent by the dark-screen button of remotes.
    'b': () => (isBlank.value = !isBlank.value),
    '.': () => (isBlank.value = !isBlank.value),
};
const ACTIVATION_KEYS = [' ', 'Enter'];

useEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // The browser leaves fullscreen on Escape itself.
    if (event.key === 'Escape') {
        if (isOverviewOpen.value) toggleOverview();
        return;
    }
    // Space and Enter belong to the focused control.
    if (ACTIVATION_KEYS.includes(event.key) && event.target.closest?.(INTERACTIVE_ELEMENTS)) return;
    const action = event.key === ' ' && event.shiftKey ? deck.previous : KEY_ACTIONS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!action) return;
    event.preventDefault();
    action();
});

useSwipe(stage, {
    threshold: SWIPE_THRESHOLD,
    onSwipeEnd: (event, direction) => {
        if (isOverviewOpen.value) return;
        if (direction === 'left') deck.next();
        if (direction === 'right') deck.previous();
    },
});

watch(deck.current, async () => {
    isBlank.value = false;
    await nextTick();
    if (isOverviewOpen.value) focusCurrentThumbnail();
});

onMounted(() => {
    isReady.value = true;
    stage.value.focus();
});

useHead({
    title: `${talk.value.title} · Präsentation`,
    meta: [{ name: 'robots', content: 'noindex' }],
    // Hides the first slide until the hash is read.
    script: [{ innerHTML: 'document.documentElement.classList.toggle("has-slide-hash", location.hash.length > 1)', tagPosition: 'head' }],
});
</script>

<template>
    <main
        ref="stage"
        tabindex="-1"
        class="deck relative grid size-full place-items-center bg-black outline-none"
        :class="{ 'cursor-none': isIdle && !isOverviewOpen, 'is-ready': isReady }"
        aria-roledescription="Präsentation"
        :aria-label="talk.title"
    >
        <div class="deck-slides" :inert="isOverviewOpen" :class="{ invisible: isBlank }">
            <SlideFrame
                v-for="slide in slides"
                v-show="slide.number === deck.current.value"
                :key="slide.number"
                :slide
                :talk
                :total="slides.length"
            />
        </div>
        <p class="sr-only" aria-live="polite">
            Folie {{ deck.current.value }} von {{ slides.length }}
        </p>
        <nav
            aria-label="Steuerung"
            :inert="isOverviewOpen"
            class="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-zinc-900/85 px-2 py-1 font-mono text-xs text-zinc-200 focus-within:opacity-100 motion-safe:transition-opacity"
            :class="isIdle ? 'opacity-0' : 'opacity-100'"
        >
            <UButton icon="i-lucide-chevron-left" color="neutral" variant="ghost" size="xs" class="rounded-full text-zinc-200 hover:bg-zinc-700" aria-label="Vorherige Folie" :disabled="deck.current.value === 1" @click="deck.previous" />
            <span class="px-1 tabular-nums">{{ deck.current.value }} / {{ slides.length }}</span>
            <UButton icon="i-lucide-chevron-right" color="neutral" variant="ghost" size="xs" class="rounded-full text-zinc-200 hover:bg-zinc-700" aria-label="Nächste Folie" :disabled="deck.current.value === slides.length" @click="deck.next" />
            <UButton icon="i-lucide-layout-grid" color="neutral" variant="ghost" size="xs" class="rounded-full text-zinc-200 hover:bg-zinc-700" aria-label="Übersicht (O)" @click="toggleOverview" />
            <UButton :icon="isFullscreen ? 'i-lucide-minimize' : 'i-lucide-maximize'" color="neutral" variant="ghost" size="xs" class="rounded-full text-zinc-200 hover:bg-zinc-700" :aria-label="isFullscreen ? 'Vollbild verlassen (F)' : 'Vollbild (F)'" @click="toggleFullscreen" />
            <UButton :to="talk.path" icon="i-lucide-x" color="neutral" variant="ghost" size="xs" class="rounded-full text-zinc-200 hover:bg-zinc-700" aria-label="Präsentation schliessen" />
        </nav>
        <div
            v-if="isOverviewOpen"
            ref="overview"
            role="dialog"
            aria-modal="true"
            aria-label="Übersicht aller Folien"
            class="absolute inset-0 overflow-y-auto bg-zinc-950 p-6"
        >
            <ol class="grid gap-5" :style="{ gridTemplateColumns: `repeat(${overviewColumns}, minmax(0, 1fr))` }">
                <li v-for="slide in slides" :key="slide.number">
                    <button
                        type="button"
                        class="block w-full cursor-pointer outline-offset-2 outline-teal-400 focus-visible:outline-2 aria-[current=true]:outline-2"
                        :aria-current="slide.number === deck.current.value"
                        :aria-label="`Folie ${slide.number}`"
                        @click="openSlide(slide.number)"
                    >
                        <SlideFrame :slide :talk :total="slides.length" class="pointer-events-none" />
                    </button>
                </li>
            </ol>
        </div>
    </main>
</template>

<style>
/* Letterboxed to 16:9. */
.deck-slides {
    width: min(100vw, 100dvh * 16 / 9);
}

.has-slide-hash .deck:not(.is-ready) .deck-slides {
    visibility: hidden;
}
</style>
