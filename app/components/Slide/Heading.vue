<script setup>
defineProps({
    as: { type: String, required: true },
});
</script>

<template>
    <component :is="as">
        <svg aria-hidden="true" viewBox="0 0 11 5" class="mr-[.35em] inline-block h-[.6em] w-auto fill-(--slide-accent)">
            <rect v-for="([x, y], index) in SECTION_MARKER_PIXELS" :key="index" :x :y width=".86" height=".86" />
        </svg><slot />
    </component>
</template>
