<script setup>
import Closing from './Layout/Closing.vue';
import Default from './Layout/Default.vue';
import Title from './Layout/Title.vue';

const props = defineProps({
    slide: { type: Object, required: true },
    talk: { type: Object, required: true },
    total: { type: Number, required: true },
});

// Keyed by the names used in :slide{…}.
const LAYOUT_COMPONENTS = { closing: Closing, default: Default, title: Title };

const layout = computed(() => LAYOUT_COMPONENTS[props.slide.layout]);
// The slide that opens a section already shows its name.
const footerLabel = computed(() => (props.slide.isSection ? '' : props.slide.section ?? props.talk.title));
</script>

<template>
    <SlideStage :data-slide="slide.number" :data-layout="slide.layout" :is-dark="slide.isDark">
        <template v-if="slide.background">
            <img :src="slide.background" alt="" class="absolute inset-0 -z-10 size-full object-cover">
            <div class="absolute inset-0 -z-10 bg-(--slide-paper) opacity-80" />
        </template>
        <SlideFray v-if="slide.isFrayed" />
        <component :is="layout" :slide :talk />
        <SlideChrome v-if="slide.layout === 'default'" :label="footerLabel" :number="slide.number" :total />
    </SlideStage>
</template>
