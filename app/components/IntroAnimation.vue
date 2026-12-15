<script setup>
import { useEventListener, usePreferredReducedMotion, useClipboard, useRafFn, watchDebounced } from '@vueuse/core';

const STEP_MS = 110;
// The controls fade in with the first pixels, slowly at first so that the score comes first.
const APPEAR_STEPS = 10;
const APPEAR_CURVE = 2;
const SEED_DEBOUNCE_MS = 450;
const SHADE_BOOST_ON_DARK = 2.2;
const CONTROL_CLASS = 'rounded-full text-current hover:bg-zinc-900/5 hover:text-zinc-900 focus-visible:bg-zinc-900/5 focus-visible:text-zinc-900 focus-visible:ring-0 focus-visible:outline-none active:bg-zinc-900/10 top-area-dark:hover:bg-white/10 top-area-dark:hover:text-white top-area-dark:focus-visible:bg-white/10 top-area-dark:focus-visible:text-white top-area-dark:active:bg-white/15';
// The controls beside the speaker only show while the sound is on.
const APPEARING = 'transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none';
// IBM Plex Mono sits high in its line box, trimming it centres the text beside the icons.
const TRIMMED_TEXT = '[text-box:trim-both_cap_alphabetic]';
// iOS Safari zooms into a text field with a smaller font.
const TOUCH_FIELD_TEXT = 'touch:text-[16px]';
const MAX_RANDOM_SEED = 1e9;
// Longer frames come from a background tab and must not skip ahead.
const MAX_FRAME_MS = 100;
// Covers the notes that sound before the windows appear.
const REPLAY_LEAD_STEPS = 5;
// Slows the search and its sound down.
const SEARCH_RATES = [1, 0.5, 0.25];
const RATE_LABELS = { 1: '1×', 0.5: '½×', 0.25: '¼×' };
// At full speed the three voices blur into a flicker.
const AUDIBLE_RATE = 0.5;

const canvas = useTemplateRef('canvas');
const reducedMotion = usePreferredReducedMotion();
const { isDark } = useTopAreaTheme();
let scene;
let sceneSeed = null;
let sceneTime = 0;
let sound;
let soundedUntil = 0;

// Browsers only start sound after a click.
const isSoundOn = ref(false);
function toggleSound() {
    isSoundOn.value = !isSoundOn.value;
    if (isSoundOn.value) sound ??= createPixelSound();
    sound.setScale(scaleName.value);
    if (!hasChosenRate) searchRate.value = isSoundOn.value ? AUDIBLE_RATE : SEARCH_RATES[0];
}

function playUntil(time) {
    if (isSoundOn.value && time > soundedUntil) sound.play(sceneEvents(scene, soundedUntil, time));
    soundedUntil = time;
}

// A typed name seeds its own score, case and spacing aside.
const typedName = ref('');
const name = ref('');
watchDebounced(typedName, (typed) => {
    name.value = typed.trim().replace(/\s+/g, ' ');
}, { debounce: SEED_DEBOUNCE_MS });
const seed = computed(() => name.value ? seedFromText(name.value.toLocaleLowerCase('de')) : null);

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

// In development the seed on screen reproduces a scene as ?seed= in the address.
const isDev = import.meta.dev;
const route = useRoute();
const seedToReproduce = () => isDev && route.query.seed ? Number(route.query.seed) : null;
const randomSeed = () => Math.floor(Math.random() * MAX_RANDOM_SEED);
const reproduction = ref(null);
const { copy, copied } = useClipboard();
const copyReproduction = () => copy(new URL(reproduction.value.query, window.location.href).href);

function composeNextScene(cols, previous, previousTime) {
    sceneSeed = seed.value;
    const usedSeed = sceneSeed ?? seedToReproduce() ?? randomSeed();
    reproduction.value = { query: `?seed=${usedSeed}`, cols };
    return createSeededScene(cols, usedSeed, previous, previousTime);
}

const settledTime = () => scene.end - 2;

function paintSettled() {
    if (!scene) return;
    if (gridCols() !== scene.cols || sceneSeed !== seed.value) scene = composeNextScene(gridCols());
    paint(settledTime());
}

// Random scenes run on, a seeded one plays once and rests.
const { pause, resume, isActive } = useRafFn(({ delta }) => {
    if (!scene) return;
    const cols = gridCols();
    const rate = sceneTime >= scene.searchStart ? searchRate.value : 1;
    sceneTime += Math.min(delta, MAX_FRAME_MS) / STEP_MS * rate;
    if (sceneSeed !== null) sceneTime = Math.min(sceneTime, settledTime());
    if (cols !== scene.cols || sceneSeed !== seed.value || sceneTime > scene.end) {
        scene = composeNextScene(cols, scene, sceneTime);
        sceneTime = 0;
        soundedUntil = 0;
    }
    paint(sceneTime);
    playUntil(sceneTime);
    if (sceneSeed !== null && sceneTime >= settledTime()) pause();
}, { immediate: false });

const canAnimate = () => reducedMotion.value !== 'reduce';
const isStill = computed(() => !canAnimate());

const searchRate = ref(SEARCH_RATES[0]);
let hasChosenRate = false;
function cycleSearchRate() {
    hasChosenRate = true;
    searchRate.value = SEARCH_RATES[(SEARCH_RATES.indexOf(searchRate.value) + 1) % SEARCH_RATES.length];
}

// Skips the debounce.
const seedInput = useTemplateRef('seedInput');
function clearSeed() {
    typedName.value = '';
    name.value = '';
    seedInput.value.inputRef.focus();
}

const scaleName = ref(DEFAULT_SCALE);
watch(scaleName, name => sound?.setScale(name));

function replaySearch() {
    if (!canAnimate()) return;
    sceneTime = scene.searchStart - REPLAY_LEAD_STEPS;
    soundedUntil = sceneTime;
    resume();
}

onMounted(() => {
    scene = composeNextScene(gridCols());
    watch(reducedMotion, () => {
        if (canAnimate()) {
            resume();
        }
        else {
            pause();
            paintSettled();
        }
    }, { immediate: true });
    // The notes fly on from where they are.
    watch(seed, () => canAnimate() ? resume() : paintSettled());
    watch(isDark, () => !isActive.value && paintSettled());
});

useEventListener('resize', () => !isActive.value && paintSettled());
onBeforeUnmount(() => sound?.close());
</script>

<template>
    <div class="group">
        <div class="relative">
            <canvas
                ref="canvas"
                role="img"
                aria-label="Animation: Drei Stimmen als Pixelraster. Verstreute Töne ordnen sich zu Linien, eine getönte Fläche sucht eine wiederkehrende Gestalt und färbt jeden Treffer ein."
                class="block aspect-32/14 w-full sm:aspect-56/14 lg:aspect-80/14 2xl:aspect-104/14"
            />
            <div
                v-if="isDev && reproduction"
                class="absolute bottom-0 left-1 flex items-center gap-3 font-mono text-[10px] text-zinc-500 opacity-0 group-hover:opacity-40 hover:opacity-100 focus-within:opacity-100"
            >
                <button type="button" class="cursor-pointer" title="Adresse mit diesem Seed kopieren" @click="copyReproduction">
                    {{ copied ? 'kopiert' : `${reproduction.query} · ${reproduction.cols}` }}
                </button>
            </div>
        </div>
        <form
            aria-label="Steuerung der Partitur"
            class="mt-3 mr-3 ml-auto flex w-fit flex-col gap-1 font-mono text-xs text-zinc-500 top-area-dark:text-zinc-400 motion-reduce:flex-row motion-reduce:items-center sm:mt-5 sm:mr-5 sm:flex-row sm:items-center"
            :style="{ opacity: appearOpacity }"
            @submit.prevent
        >
            <UInput
                v-if="isSoundOn"
                id="motif-seed"
                ref="seedInput"
                v-model="typedName"
                placeholder="Dein Name als Motiv"
                aria-label="Name als Ausgangspunkt für ein eigenes Motiv"
                maxlength="60"
                autocomplete="off"
                spellcheck="false"
                variant="none"
                size="xs"
                class="w-0 min-w-full motion-reduce:w-auto motion-reduce:min-w-0 sm:w-auto sm:min-w-0"
                :class="APPEARING"
                :ui="{ base: ['w-full motion-reduce:w-[calc(19ch+1.25rem)] sm:w-[calc(19ch+1.25rem)] rounded-full bg-zinc-900/5 pl-3 font-mono text-xs text-zinc-900 placeholder:text-zinc-500 top-area-dark:bg-white/10 top-area-dark:text-white top-area-dark:placeholder:text-zinc-400', TOUCH_FIELD_TEXT, typedName && 'pe-7'], trailing: 'pe-0' }"
            >
                <template v-if="typedName" #trailing>
                    <UButton icon="i-lucide-x" color="neutral" variant="ghost" size="xs" :class="CONTROL_CLASS" aria-label="Zurück zur endlosen Animation" @click="clearSeed" />
                </template>
            </UInput>
            <div class="flex items-center justify-end gap-1">
                <UButton v-if="isSoundOn && !isStill" icon="i-lucide-rotate-ccw" color="neutral" variant="ghost" size="xs" :class="[CONTROL_CLASS, APPEARING]" aria-label="Suche noch einmal abspielen" @click="replaySearch" />
                <UButton
                    v-if="isSoundOn && !isStill"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    :class="[CONTROL_CLASS, APPEARING]"
                    class="w-9 justify-center tabular-nums"
                    :label="RATE_LABELS[searchRate]"
                    :ui="{ label: TRIMMED_TEXT }"
                    :aria-label="`Tempo der Suche: ${RATE_LABELS[searchRate]}, ändern`"
                    @click="cycleSearchRate"
                />
                <USelect
                    v-if="isSoundOn && !isStill"
                    v-model="scaleName"
                    :items="Object.keys(SCALES)"
                    aria-label="Skala"
                    variant="none"
                    size="xs"
                    :class="[CONTROL_CLASS, APPEARING]"
                    class="min-w-0"
                    :ui="{ base: 'h-6 font-mono text-xs', value: ['text-current', TRIMMED_TEXT], trailingIcon: 'text-current', content: 'w-max min-w-(--reka-select-trigger-width)', item: 'gap-4 font-mono text-xs' }"
                />
                <UButton
                    :icon="isSoundOn ? 'i-lucide-volume-2' : 'i-lucide-volume-off'"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    :class="CONTROL_CLASS"
                    :aria-label="isSoundOn ? 'Ton ausschalten' : 'Ton einschalten'"
                    :aria-pressed="isSoundOn"
                    @click="toggleSound"
                />
            </div>
        </form>
        <p class="sr-only" aria-live="polite">
            {{ seed === null ? '' : `Die Partitur zeigt das Motiv für ${name}.` }}
        </p>
    </div>
</template>
