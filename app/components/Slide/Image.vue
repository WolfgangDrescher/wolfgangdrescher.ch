<script setup>
defineProps({
    src: { type: String, required: true },
    alt: { type: String, default: '' },
    // Markdown images carry their caption as title: ![alt](src "caption")
    title: { type: String, default: '' },
    caption: { type: String, default: '' },
    fit: { type: String, default: 'contain' },
});
</script>

<template>
    <figure class="flex min-h-0 flex-col justify-center gap-5">
        <img :src :alt class="min-h-0 w-full" :class="fit === 'cover' ? 'flex-1 object-cover' : 'object-contain'">
        <figcaption v-if="caption || title" class="font-mono text-xs text-(--slide-muted)">
            {{ caption || title }}
        </figcaption>
    </figure>
</template>
