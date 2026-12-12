<script setup>
// As on the preview image, in pixels of the stage.
const CELL_SIZE = 29;
const width = `calc(var(--slide-pixel) * ${FRAYED_CORNER[0].length * CELL_SIZE})`;
</script>

<template>
    <PixelEdge :rows="FRAYED_CORNER" class="absolute top-0 right-0 -z-10 text-(--slide-fray)" :style="{ width }" />
</template>
