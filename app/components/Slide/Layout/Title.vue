<script setup>
const props = defineProps({
    // Without a slide: the card of the talk.
    slide: { type: Object, default: undefined },
    talk: { type: Object, required: true },
});

const SCORE_COLS = 100;
const LONG_TITLE_LENGTH = 34;

const parts = computed(() => splitHeading(props.slide?.content ?? []));
const title = computed(() => (parts.value.heading ? textOf(parts.value.heading) : props.talk.title));
// Same pattern as on the preview image.
const seed = computed(() => seedFromText(props.talk.title));
const place = computed(() => [props.talk.location, formatTalkDate(props.talk.date)].filter(Boolean).join(', '));
</script>

<template>
    <div class="flex size-full flex-col">
        <img
            v-if="slide?.hasLogo"
            :src="slide.isDark ? '/logos/mhfr-logo-white.svg' : '/logos/mhfr-logo.svg'"
            alt="Hochschule für Musik Freiburg"
            class="absolute top-16 right-24 h-32"
        >
        <div class="flex flex-1 flex-col justify-center gap-9 px-24 pt-12">
            <p class="font-mono text-sm/none text-(--slide-accent)">
                {{ talk.occasion }}
            </p>
            <h1 class="font-sans leading-[0.98] font-extrabold tracking-[-0.015em] text-balance" :class="title.length > LONG_TITLE_LENGTH ? 'text-4xl' : 'text-5xl'">
                {{ title }}
            </h1>
            <div v-if="parts.body.length" class="slide-prose max-w-[75%] text-xl/[1.3] text-(--slide-muted)">
                <SlideNodes :nodes="parts.body" />
            </div>
        </div>
        <div>
            <PixelScoreStill :cols="SCORE_COLS" :seed />
            <p class="flex items-center justify-between px-24 pt-9 pb-12 font-mono text-sm/none text-(--slide-muted)">
                <span class="flex items-center gap-3">
                    <img src="/favicon.svg" alt="" class="size-8">
                    Prof. Wolfgang Drescher
                </span>
                <span>{{ place }}</span>
            </p>
        </div>
    </div>
</template>
