<script setup>
defineProps({
    as: { type: String, default: 'h2' },
});
</script>

<template>
    <component :is="as" class="relative font-sans text-3xl/none font-extrabold tracking-[-0.01em] sm:text-4xl/none">
        <PixelMarker /><slot />
    </component>
</template>
