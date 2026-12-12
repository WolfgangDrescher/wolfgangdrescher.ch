<script setup>
import { computed } from 'vue';
import { MUTED, SCORE_ROWS, createSeededScene, drawScene } from '~/utils/pixelScore.js';

const props = defineProps({
    cols: { type: Number, required: true },
    seed: { type: Number, required: true },
    mutedColor: { type: String, default: MUTED },
});

const PIXEL_SIZE = 0.94;

const pixels = computed(() => {
    const scene = createSeededScene(props.cols, props.seed);
    const settledTime = scene.end - 2;
    const painted = [];
    drawScene({
        pixel: (col, row, color) => painted.push({ col, row, color: color === MUTED ? props.mutedColor : color }),
        shade: () => {},
    }, scene, settledTime);
    return painted;
});
</script>

<template>
    <svg aria-hidden="true" :viewBox="`0 0 ${cols} ${SCORE_ROWS}`" class="block w-full">
        <rect
            v-for="(pixel, index) in pixels"
            :key="index"
            :x="pixel.col"
            :y="pixel.row"
            :width="PIXEL_SIZE"
            :height="PIXEL_SIZE"
            :fill="pixel.color"
        />
    </svg>
</template>
