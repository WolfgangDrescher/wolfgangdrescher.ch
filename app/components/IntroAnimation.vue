<script setup>
import { useEventListener, usePreferredReducedMotion, useRafFn } from '@vueuse/core';

const STEP_MS = 110;
// The controls fade in with the first pixels, slowly at first: the dark bar stands out far more than the grey pixels.
const APPEAR_STEPS = 10;
const APPEAR_CURVE = 2;
const SHADE_BOOST_ON_DARK = 2.2;
// The controls are dark on the light top area and light on the dark one.
const CONTROL_CLASS = 'rounded-full text-current hover:bg-white/10 active:bg-zinc-100 active:text-zinc-900 top-area-dark:hover:bg-black/5 top-area-dark:active:bg-zinc-800 top-area-dark:active:text-zinc-100';
// Longer frames come from a background tab and must not skip ahead.
const MAX_FRAME_MS = 100;

const canvas = useTemplateRef('canvas');
const reducedMotion = usePreferredReducedMotion();
const { isDark } = useTopAreaTheme();
let scene;
let sceneTime = 0;
let sound;
let soundedUntil = 0;

// Browsers only start sound after a click.
const isSoundOn = ref(false);
function toggleSound() {
    isSoundOn.value = !isSoundOn.value;
    if (isSoundOn.value) sound ??= createPixelSound();
}

function playUntil(time) {
    if (isSoundOn.value && time > soundedUntil) sound.play(sceneEvents(scene, soundedUntil, time));
    soundedUntil = time;
}

const appearOpacity = ref(0);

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
    if (appearOpacity.value !== null) {
        const opacity = scene.isFirst ? Math.min(1, time / APPEAR_STEPS) ** APPEAR_CURVE : 1;
        appearOpacity.value = opacity < 1 ? opacity : null;
    }
}

// The CSS aspect ratio sets the grid, so pixels shrink per breakpoint.
function gridCols() {
    const { clientWidth, clientHeight } = canvas.value;
    return Math.round(clientWidth / clientHeight * SCORE_ROWS);
}

const settledTime = () => scene.end - 2;

function paintSettled() {
    if (!scene) return;
    if (gridCols() !== scene.cols) scene = createScene(gridCols());
    paint(settledTime());
}

const { pause, resume } = useRafFn(({ delta }) => {
    if (!scene) return;
    const cols = gridCols();
    sceneTime += Math.min(delta, MAX_FRAME_MS) / STEP_MS;
    if (cols !== scene.cols || sceneTime > scene.end) {
        scene = createScene(cols, scene, sceneTime);
        sceneTime = 0;
        soundedUntil = 0;
    }
    paint(sceneTime);
    playUntil(sceneTime);
}, { immediate: false });

const canAnimate = () => reducedMotion.value !== 'reduce';

onMounted(() => {
    scene = createScene(gridCols());
    watch(reducedMotion, () => {
        if (canAnimate()) {
            resume();
        }
        else {
            pause();
            paintSettled();
        }
    }, { immediate: true });
    watch(isDark, () => !canAnimate() && paintSettled());
});

useEventListener('resize', () => !canAnimate() && paintSettled());
onBeforeUnmount(() => sound?.close());
</script>

<template>
    <div class="relative">
        <canvas
            ref="canvas"
            role="img"
            aria-label="Animation: Drei Stimmen als Pixelraster. Verstreute Töne ordnen sich zu Linien, eine getönte Fläche sucht eine wiederkehrende Gestalt und färbt jeden Treffer ein."
            class="block aspect-32/14 w-full sm:aspect-56/14 lg:aspect-80/14 2xl:aspect-104/14"
        />
        <form
            aria-label="Steuerung der Partitur"
            class="absolute right-3 bottom-2 flex rounded-full bg-zinc-800/90 p-1 text-zinc-200 top-area-dark:bg-zinc-100/90 top-area-dark:text-zinc-900 sm:right-5"
            :style="{ opacity: appearOpacity }"
            @submit.prevent
        >
            <UButton
                :icon="isSoundOn ? 'i-lucide-volume-2' : 'i-lucide-volume-x'"
                color="neutral"
                variant="ghost"
                size="xs"
                :class="CONTROL_CLASS"
                :aria-label="isSoundOn ? 'Ton ausschalten' : 'Ton einschalten'"
                :aria-pressed="isSoundOn"
                @click="toggleSound"
            />
        </form>
    </div>
</template>
