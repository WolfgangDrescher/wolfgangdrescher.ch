<script setup>
import { useEventListener, usePreferredReducedMotion, useRafFn } from '@vueuse/core';

const STEP_MS = 110;
const SHADE_BOOST_ON_DARK = 2.2;

const canvas = useTemplateRef('canvas');
const reducedMotion = usePreferredReducedMotion();
const { isDark } = useTopAreaTheme();
let scene;
let sceneStartedAt = 0;

function paint(time) {
    const element = canvas.value;
    const context = element?.getContext('2d');
    if (!element || !context || !scene || !element.clientWidth) return;
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(element.clientWidth * ratio);
    const cell = width / scene.cols;
    const height = Math.round(cell * SCORE_ROWS);
    if (element.width !== width || element.height !== height) {
        element.width = width;
        element.height = height;
    }
    const gap = Math.max(1, Math.round(cell * 0.06));
    const fill = (color, alpha) => {
        context.globalAlpha = alpha;
        context.fillStyle = color;
        context.fill();
        context.globalAlpha = 1;
    };
    context.clearRect(0, 0, width, height);
    drawScene({
        pixel(col, row, color, alpha) {
            if (row <= -1 || row >= SCORE_ROWS || col <= -1 || col >= scene.cols) return;
            const x = Math.round(col * cell);
            const y = Math.round(row * cell);
            context.beginPath();
            context.rect(x, y, Math.round((col + 1) * cell) - x - gap, Math.round((row + 1) * cell) - y - gap);
            fill(color, alpha);
        },
        shade(colStart, rowStart, colEnd, rowEnd, color, alpha) {
            const padding = Math.round(cell * 0.28);
            const left = Math.max(0, Math.round(colStart * cell) - padding);
            const top = Math.max(0, Math.round(rowStart * cell) - padding);
            const right = Math.min(width, Math.round(colEnd * cell) - gap + padding);
            const bottom = Math.min(height, Math.round(rowEnd * cell) - gap + padding);
            context.beginPath();
            context.roundRect(left, top, right - left, bottom - top, Math.round(cell * 0.3));
            fill(color, isDark.value ? alpha * SHADE_BOOST_ON_DARK : alpha);
        },
    }, scene, time, isDark.value ? DARK_PALETTE : LIGHT_PALETTE);
}

// The CSS aspect ratio sets the grid, so pixels shrink per breakpoint.
function gridCols() {
    const { clientWidth, clientHeight } = canvas.value;
    return Math.round(clientWidth / clientHeight * SCORE_ROWS);
}

const paintSettled = () => scene && paint(scene.end - 2);

const { pause, resume } = useRafFn(({ timestamp }) => {
    if (!scene) return;
    const cols = gridCols();
    let time = (timestamp - sceneStartedAt) / STEP_MS;
    if (time > scene.end || cols !== scene.cols) {
        scene = createScene(cols, scene, time);
        sceneStartedAt = timestamp;
        time = 0;
    }
    paint(time);
}, { immediate: false });

onMounted(() => {
    scene = createScene(gridCols());
    sceneStartedAt = performance.now();
    watch(reducedMotion, (preference) => {
        if (preference === 'reduce') {
            pause();
            paintSettled();
        }
        else {
            resume();
        }
    }, { immediate: true });
    watch(isDark, () => reducedMotion.value === 'reduce' && paintSettled());
});

useEventListener('resize', () => {
    if (reducedMotion.value !== 'reduce') return;
    if (gridCols() !== scene.cols) scene = createScene(gridCols());
    paintSettled();
});
</script>

<template>
    <canvas
        ref="canvas"
        role="img"
        aria-label="Animation: Drei Stimmen als Pixelraster. Verstreute Töne ordnen sich zu Linien, eine getönte Fläche sucht eine wiederkehrende Gestalt und färbt jeden Treffer ein."
        class="block aspect-32/14 w-full sm:aspect-56/14 lg:aspect-80/14 2xl:aspect-104/14"
    />
</template>
