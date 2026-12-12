<script setup>
import { useIntersectionObserver } from '@vueuse/core';

// Humdrum section label "*>" on an 11×5 grid.
const pixels = [
    [2, 0], [6, 0], [7, 0],
    [0, 1], [2, 1], [4, 1], [7, 1], [8, 1],
    [1, 2], [2, 2], [3, 2], [8, 2], [9, 2],
    [0, 3], [2, 3], [4, 3], [7, 3], [8, 3],
    [2, 4], [6, 4], [7, 4],
];

const marker = useTemplateRef('marker');
const isInView = ref(false);

// Replays on every re-entry: resets only once fully scrolled out.
useIntersectionObserver(marker, ([entry]) => {
    if (entry.intersectionRatio === 1) isInView.value = true;
    else if (!entry.isIntersecting) isInView.value = false;
}, { threshold: [0, 1] });

// Deterministic scatter, so server and client render the same offsets.
function flightStyle(index) {
    return {
        '--from-x': -(3 + (index * 7) % 12),
        '--from-y': (index * 5) % 13 - 6,
        'animation-delay': `${index * 22}ms`,
    };
}
</script>

<template>
    <svg
        ref="marker"
        aria-hidden="true"
        viewBox="0 0 11 5"
        class="marker mr-3 inline-block h-[.6em] w-auto overflow-visible fill-primary-700 xl:absolute xl:right-full xl:bottom-[.16em] xl:mr-4"
        :class="{ 'is-in-view': isInView }"
    >
        <rect v-for="([x, y], index) in pixels" :key="index" :x :y width=".86" height=".86" :style="flightStyle(index)" />
    </svg>
</template>

<style scoped>
.marker rect {
    opacity: 0;
}

.marker.is-in-view rect {
    animation: fly-in 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

@keyframes fly-in {
    from {
        opacity: 0;
        transform: translate(calc(var(--from-x) * 1px), calc(var(--from-y) * 1px));
    }
    to {
        opacity: 1;
        transform: none;
    }
}

@media (prefers-reduced-motion: reduce), print {
    .marker rect {
        opacity: 1;
        animation: none !important;
    }
}
</style>
