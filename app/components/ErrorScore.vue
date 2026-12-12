<script setup>
import { usePreferredReducedMotion, useRafFn } from '@vueuse/core';

const props = defineProps({
    statusCode: { type: Number, required: true },
});

const SETTLE_STEPS_PER_SECOND = 18;
const SEARCH_PASSES = 35;
const SEARCH_ACCELERATION = 0.75;
const SEARCH_SECONDS = 6;
const SEARCH_TAIL_STEPS = 14;
const FUSE_SECONDS = 2.6;
const RUMBLE_PIXELS = 5;
const BLAST_SPEED = 260;
const FLASH_SECONDS = 0.28;
const GRAVITY = 60;
const BOUNCE_SECONDS = 0.22;
const WOBBLE = 0.13;
const FUSE_WOBBLE = 1.5;
const SHARD_SIZE = 0.5;
const ASSEMBLY_PAUSE = 0.5;
const ASSEMBLY_SECONDS = 0.9;
const INK = '#18181b';
const ACCENT = '#0f766e';
const ALARM = '#dc2626';
const OVERHEATED = '#71717a';
const CHARGED = '#3f3f46';
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];

const canvas = useTemplateRef('canvas');
const reducedMotion = usePreferredReducedMotion();
const passes = ref(0);
const hasCollapsed = ref(false);
const isShaking = ref(false);

let scene;
let startedAt;
let searchStartedAt;
let collapsedAt;
let shards = [];
let assemblyStartsAt = 0;
let blastWindows = [];
let epicentre;

const random = (min, max) => min + Math.random() * (max - min);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const ease = x => 1 - (1 - clamp(x, 0, 1)) ** 3;
const mix = (from, to, amount) => from + (to - from) * amount;

function mixColor(from, to, amount) {
    const channel = (color, index) => Number.parseInt(color.slice(1 + index * 2, 3 + index * 2), 16);
    return `rgb(${[0, 1, 2].map(index => Math.round(mix(channel(from, index), channel(to, index), amount))).join()})`;
}

function gridCols() {
    const { clientWidth, clientHeight } = canvas.value;
    return Math.round(clientWidth / clientHeight * SCORE_ROWS);
}

// The searched motif must not exist, so the scene's own hits are dropped.
function createFruitlessScene(cols) {
    const fruitless = createScene(cols);
    fruitless.notes.forEach(note => note.hitAt = undefined);
    fruitless.voices.forEach(voice => voice.hitStarts = []);
    return fruitless;
}

// Each pixel shakes on its own, out of step with its neighbours.
function wobble(col, row, heat) {
    const seed = col * 12.9898 + row * 78.233;
    const time = performance.now() / 1000;
    return {
        col: Math.sin(time * (31 + seed % 13) + seed) * WOBBLE * heat,
        row: Math.cos(time * (37 + seed % 11) + seed * 1.7) * WOBBLE * heat,
    };
}

// The blast hits pixels near the search windows first and hardest.
function launch(pixel) {
    const distance = Math.hypot(pixel.col - epicentre.col, pixel.row - epicentre.row) || 1;
    return {
        popsAt: distance / BLAST_SPEED + random(0, 0.03),
        shove() {
            const force = random(12, 34) / (1 + distance / 30);
            return {
                launchSpeed: -(pixel.row - epicentre.row) / distance * force + random(4, 14),
                drift: (pixel.col - epicentre.col) / distance * force + random(-5, 5),
            };
        },
    };
}

// Four shards per pixel pile up like sand on a half-size grid.
function popPixels() {
    const floorCols = scene.cols / SHARD_SIZE;
    const heights = Array.from({ length: floorCols }, () => 0);
    // A shard that would leave the grid bounces back off the side.
    const reflect = col => Math.abs((((col + scene.cols) % (2 * scene.cols)) + 2 * scene.cols) % (2 * scene.cols) - scene.cols);
    shards = scene.notes
        .flatMap(note => Array.from({ length: note.dur }, (_, k) => ({ col: note.col + k, row: note.row })))
        .flatMap((pixel) => {
            const { popsAt, shove } = launch(pixel);
            return [0, 1, 2, 3].map(quarter => ({
                pixel,
                popsAt,
                isFirstQuarter: quarter === 0,
                col: pixel.col + (quarter % 2) * SHARD_SIZE,
                row: pixel.row + Math.floor(quarter / 2) * SHARD_SIZE,
                ...shove(),
            }));
        })
        .sort((a, b) => a.popsAt - b.popsAt + (b.row - a.row) * 0.02)
        .map((shard) => {
            const flightSeconds = fall => Math.max(0.15, (shard.launchSpeed + Math.sqrt(Math.max(0, shard.launchSpeed ** 2 + 2 * GRAVITY * fall))) / GRAVITY);
            let floorCol = clamp(Math.round(reflect(shard.col + shard.drift * flightSeconds(SCORE_ROWS - shard.row)) / SHARD_SIZE), 0, floorCols - 1);
            for (let slide = 0; slide < 12; slide++) {
                const lower = [floorCol - 1, floorCol + 1]
                    .filter(col => col >= 0 && col < floorCols && heights[col] < heights[floorCol])
                    .sort(() => random(-1, 1))[0];
                if (lower === undefined) break;
                floorCol = lower;
            }
            const restRow = SCORE_ROWS - SHARD_SIZE * ++heights[floorCol];
            return { ...shard, restCol: floorCol * SHARD_SIZE, restRow, flightSeconds: flightSeconds(restRow - shard.row) };
        });
    assemblyStartsAt = Math.max(...shards.map(shard => shard.popsAt + shard.flightSeconds)) + BOUNCE_SECONDS + ASSEMBLY_PAUSE;
}

function layoutDigits() {
    const digits = [...String(props.statusCode)];
    const scale = scene.cols >= 44 ? 2 : 1;
    const left = Math.round((scene.cols - (digits.length * 4 - 1) * scale) / 2);
    const top = scale === 2 ? 1 : 3;
    return digits.flatMap((digit, index) => [...DIGITS[digit]].flatMap((bit, k) => {
        if (bit !== '1') return [];
        return Array.from({ length: scale * scale }, (_, part) => ({
            col: left + (index * 4 + k % 3) * scale + part % scale,
            row: top + Math.floor(k / 3) * scale + Math.floor(part / scale),
            color: index === 1 ? ACCENT : INK,
        }));
    }));
}

// Every shard rises into the digits, surplus ones share a quarter of a pixel.
function recruitDigits() {
    const slots = layoutDigits()
        .flatMap(cell => [0, 1, 2, 3].map(quarter => ({ ...cell, col: cell.col + (quarter % 2) * SHARD_SIZE, row: cell.row + Math.floor(quarter / 2) * SHARD_SIZE })))
        .sort((a, b) => a.col - b.col);
    while (shards.length < slots.length) {
        const col = random(0, scene.cols);
        shards.push({ col, row: SCORE_ROWS, restCol: col, restRow: SCORE_ROWS, popsAt: 0, flightSeconds: 0, launchSpeed: 0 });
    }
    [...shards].sort((a, b) => a.restCol - b.restCol).forEach((shard, index, recruits) => {
        shard.slot = slots[Math.floor(index * slots.length / recruits.length)];
        shard.risesAt = shard.slot.col / scene.cols * 0.5 + random(0, 0.25);
    });
}

function drawShards(painter, elapsed) {
    const flash = elapsed / FLASH_SECONDS;
    if (flash < 1) blastWindows.forEach(bounds => painter.flash(bounds, flash));
    shards.forEach((shard) => {
        const flying = elapsed - shard.popsAt;
        if (flying <= 0) {
            // Until the blast arrives the pixel stays in one piece.
            if (!shard.isFirstQuarter) return;
            const shake = wobble(shard.pixel.col, shard.pixel.row, 1 + FUSE_WOBBLE);
            painter.pixel(shard.pixel.col + shake.col, shard.pixel.row + shake.row, CHARGED, 1);
            return;
        }
        if (flying < shard.flightSeconds) {
            painter.pixel(
                mix(shard.col, shard.restCol, flying / shard.flightSeconds),
                shard.row - shard.launchSpeed * flying + GRAVITY * flying * flying / 2,
                CHARGED,
                1,
                SHARD_SIZE,
            );
            return;
        }
        const rise = ease((elapsed - assemblyStartsAt - shard.risesAt) / ASSEMBLY_SECONDS);
        if (rise <= 0) {
            const landed = flying - shard.flightSeconds;
            const bounce = 0.25 * Math.sin(Math.PI * clamp(landed / BOUNCE_SECONDS, 0, 1));
            painter.pixel(shard.restCol, shard.restRow - bounce, mixColor(CHARGED, MUTED, ease(landed / 0.6)), 1, SHARD_SIZE);
            return;
        }
        painter.pixel(mix(shard.restCol, shard.slot.col, rise), mix(shard.restRow, shard.slot.row, rise), mixColor(MUTED, shard.slot.color, rise), 1, SHARD_SIZE);
    });
}

function createPainter(context, cell) {
    const gap = Math.max(1, Math.round(cell * 0.06));
    return {
        heat: 0,
        pixel(col, row, color, alpha, size = 1) {
            if (alpha <= 0) return;
            const shake = this.heat ? wobble(col, row, this.heat + FUSE_WOBBLE * this.fuse) : { col: 0, row: 0 };
            context.globalAlpha = alpha;
            context.fillStyle = color === MUTED && this.heat ? this.fuse ? mixColor(OVERHEATED, CHARGED, this.fuse) : mixColor(MUTED, OVERHEATED, this.heat) : color;
            const side = Math.round(cell * size) - gap;
            context.fillRect(Math.round((col + shake.col) * cell), Math.round((row + shake.row) * cell), side, side);
            context.globalAlpha = 1;
        },
        windows: [],
        fuse: 0,
        flash([colStart, rowStart, colEnd, rowEnd], progress) {
            const spread = cell * (2.18 + progress * 7);
            context.globalAlpha = 0.56 * (1 - progress);
            context.fillStyle = ALARM;
            context.beginPath();
            context.roundRect(colStart * cell - spread, rowStart * cell - spread, (colEnd - colStart) * cell + 2 * spread, (rowEnd - rowStart) * cell + 2 * spread, cell);
            context.fill();
            context.globalAlpha = 1;
        },
        shade(colStart, rowStart, colEnd, rowEnd) {
            this.windows.push([colStart, rowStart, colEnd, rowEnd]);
            const padding = Math.round(cell * (0.28 + 1.9 * this.fuse));
            context.globalAlpha = 0.06 + 0.2 * this.heat + 0.3 * this.fuse;
            context.fillStyle = this.heat > 0.25 ? ALARM : INK;
            context.beginPath();
            context.roundRect(colStart * cell - padding, rowStart * cell - padding, (colEnd - colStart) * cell + 2 * padding - gap, (rowEnd - rowStart) * cell + 2 * padding - gap, Math.round(cell * 0.3));
            context.fill();
            context.globalAlpha = 1;
        },
    };
}

function centre(windows) {
    if (!windows.length) return { col: scene.cols / 2, row: SCORE_ROWS / 2 };
    const mean = pick => windows.reduce((sum, bounds) => sum + pick(bounds), 0) / windows.length;
    return {
        col: mean(([colStart, , colEnd]) => (colStart + colEnd) / 2),
        row: mean(([, rowStart, , rowEnd]) => (rowStart + rowEnd) / 2),
    };
}

function collapseScore(timestamp, windows = []) {
    hasCollapsed.value = true;
    collapsedAt = timestamp;
    blastWindows = windows;
    epicentre = centre(windows);
    canvas.value.style.translate = '';
    isShaking.value = Number.isFinite(timestamp);
    popPixels();
    recruitDigits();
}

function drawSearch(painter, timestamp) {
    const settleTime = (timestamp - startedAt) / 1000 * SETTLE_STEPS_PER_SECOND;
    if (settleTime < scene.searchStart) {
        drawScene(painter, scene, settleTime);
        return;
    }
    searchStartedAt ??= timestamp;
    const searching = (timestamp - searchStartedAt) / 1000;
    painter.heat = clamp((searching / (SEARCH_SECONDS - FUSE_SECONDS) - 0.3) / 0.7, 0, 1);
    // Pressure builds up: the windows swell and glow while they keep racing, the blast starts wherever they are.
    painter.fuse = clamp((searching - SEARCH_SECONDS + FUSE_SECONDS) / FUSE_SECONDS, 0, 1) ** 2;
    const rumble = painter.fuse * RUMBLE_PIXELS;
    canvas.value.style.translate = `${random(-rumble, rumble)}px ${random(-rumble, rumble)}px`;
    const stepsPerPass = scene.end - SEARCH_TAIL_STEPS - scene.searchStart;
    const pass = SEARCH_PASSES * Math.expm1(SEARCH_ACCELERATION * searching) / Math.expm1(SEARCH_ACCELERATION * SEARCH_SECONDS);
    passes.value = Math.min(SEARCH_PASSES, Math.floor(pass) + 1);
    drawScene(painter, scene, scene.searchStart + pass % 1 * stepsPerPass);
    if (searching >= SEARCH_SECONDS) collapseScore(timestamp, painter.windows);
}

function paint(timestamp) {
    const element = canvas.value;
    const context = element.getContext('2d');
    const cols = gridCols();
    if (cols !== scene.cols) {
        // A resized grid skips straight to the settled result.
        scene = createFruitlessScene(cols);
        collapseScore(-Infinity);
    }
    const width = Math.round(element.clientWidth * (window.devicePixelRatio || 1));
    const cell = width / scene.cols;
    const height = Math.round(cell * SCORE_ROWS);
    if (element.width !== width || element.height !== height) {
        element.width = width;
        element.height = height;
    }
    context.clearRect(0, 0, width, height);
    const painter = createPainter(context, cell);
    if (hasCollapsed.value) drawShards(painter, (timestamp - collapsedAt) / 1000);
    else drawSearch(painter, timestamp);
}

const { resume } = useRafFn(({ timestamp }) => paint(timestamp), { immediate: false });

onMounted(() => {
    scene = createFruitlessScene(gridCols());
    startedAt = performance.now();
    if (reducedMotion.value === 'reduce') collapseScore(-Infinity);
    resume();
});
</script>

<template>
    <canvas
        ref="canvas"
        role="img"
        :aria-label="`Animation: Eine Suche läuft immer schneller über ein Pixelraster, bis die Pixel zerplatzen, zu Boden fallen und sich zur Zahl ${statusCode} zusammensetzen.`"
        class="block aspect-32/14 w-full sm:aspect-56/14 lg:aspect-80/14 2xl:aspect-104/14"
        :class="{ 'is-shaking': isShaking }"
        @animationend="isShaking = false"
    />
    <p class="font-mono text-xs text-zinc-600 tabular-nums">
        {{ hasCollapsed ? 'Suche abgebrochen' : passes ? `Durchlauf ${passes}` : 'Partitur wird geladen' }}
    </p>
</template>

<style scoped>
.is-shaking {
    animation: shake 0.32s linear;
}

@keyframes shake {
    10% { transform: translate(-7px, 4px); }
    25% { transform: translate(6px, -5px); }
    40% { transform: translate(-5px, -3px); }
    55% { transform: translate(4px, 3px); }
    70% { transform: translate(-3px, 2px); }
    85% { transform: translate(2px, -1px); }
}
</style>
