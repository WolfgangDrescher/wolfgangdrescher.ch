<script setup>
defineProps({
    slide: { type: Object, required: true },
    talk: { type: Object, required: true },
});

const VALIGN_CLASSES = { top: 'justify-start', middle: 'justify-center', bottom: 'justify-end' };
const ALIGN_CLASSES = { left: 'text-left', center: 'text-center', right: 'text-right' };
</script>

<template>
    <div class="slide-prose flex size-full flex-col px-24 pt-20 pb-28 text-lg/[1.4]" :class="[VALIGN_CLASSES[slide.valign], ALIGN_CLASSES[slide.align]]">
        <SlideNodes :nodes="slide.content" />
    </div>
</template>
