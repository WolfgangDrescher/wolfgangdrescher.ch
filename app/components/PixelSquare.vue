<script setup>
const PIXEL_SIZE = 3;

// Target cell of each square pixel (row by row) in the arrow "→".
const arrowCells = [
    [0, 1], [3, 1], [2, -1],
    [1, 1], [2, 1], [3, 0],
    [2, 3], [3, 2], [4, 1],
];

const pixels = arrowCells.map(([arrowCol, arrowRow], index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return {
        left: `${col * PIXEL_SIZE}px`,
        top: `${row * PIXEL_SIZE}px`,
        '--to-x': `${(arrowCol - col) * PIXEL_SIZE}px`,
        '--to-y': `${(arrowRow - row) * PIXEL_SIZE}px`,
        'transition-delay': `${(2 - col) * 35 + row * 12}ms`,
    };
});
</script>

<template>
    <span aria-hidden="true" class="pixel-square relative mr-4 inline-block size-[9px]">
        <i v-for="(pixel, index) in pixels" :key="index" class="absolute size-[3px] bg-current" :style="pixel" />
    </span>
</template>

<style scoped>
.pixel-square i {
    transition: transform 0.32s cubic-bezier(0.3, 1.3, 0.5, 1);
}

.group:hover .pixel-square i,
.group:focus-within .pixel-square i {
    transform: translate(var(--to-x), var(--to-y));
}

@media (prefers-reduced-motion: reduce) {
    .pixel-square i {
        transition: none;
    }
}
</style>
