<script setup>
definePageMeta({ layout: 'slides-print' });

const { talk, slides } = await useTalkDeck();

useHead({
    title: `${talk.value.title} · Folien`,
    meta: [{ name: 'robots', content: 'noindex' }],
});
</script>

<template>
    <div>
        <SlideFrame
            v-for="slide in slides"
            :key="slide.number"
            :slide
            :talk
            :total="slides.length"
            class="slide-page"
        />
    </div>
</template>
