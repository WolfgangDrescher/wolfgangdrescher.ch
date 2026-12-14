// Three voices on a pixel grid: row is pitch, column is time.
// Scattered notes settle into lines, then a window searches each voice for the recurring motif.

export const SCORE_ROWS = 14;

const VOICE_RANGES = [[0, 5], [4, 9], [8, 13]];
const MOTIF_LENGTH = 6;
const COLS_PER_MOTIF_ENTRY = 14;
const SEARCH_STEP = 0.7;
const FLIGHT_TIME = 14;
const INK = '#18181b';
export const MUTED = '#d4d4d8';
export const LIGHT_PALETTE = { ink: INK, muted: MUTED };
// Ink and resting pixels swap roles on a dark ground, the hit colors stay.
export const DARK_PALETTE = { ink: '#fafafa', muted: '#3f3f46' };
const HIT_COLORS = ['#dc2626', '#0ea5e9', '#14b8a6'];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const fadeIn = (time, start, length) => clamp((time - start) / length, 0, 1);
function smooth(x) {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
}

// Mulberry32
function seededRandom(seed) {
    return () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
    };
}

function createDice(nextRandom) {
    const between = (min, max) => min + nextRandom() * (max - min);
    return {
        between,
        chance: probability => nextRandom() < probability,
        pick: list => list[Math.floor(between(0, list.length))],
        shuffle(list) {
            const shuffled = [...list];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(between(0, i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            return shuffled;
        },
    };
}

function composeMotif({ pick }) {
    const steps = [0];
    const durs = [pick([1, 2])];
    for (let i = 1; i < MOTIF_LENGTH; i++) {
        steps.push(clamp(steps[i - 1] + pick([-2, -1, 1, 1, 2]), -3, 3));
        durs.push(pick([1, 1, 2]));
    }
    return { steps, durs };
}

function composeNotes(steps, durs, cols, { between, chance, pick, shuffle }) {
    const motifDuration = durs.reduce((sum, dur) => sum + dur, 0);
    const highest = Math.max(...steps);
    const lowest = Math.min(...steps);
    const voiceOrder = shuffle(VOICE_RANGES.map((_, voice) => voice));
    const entryCount = Math.max(3, Math.round(cols / COLS_PER_MOTIF_ENTRY));
    const spacing = Math.floor((cols - motifDuration - 3) / (entryCount - 1));
    const entries = VOICE_RANGES.map(() => []);
    for (let k = 0; k < entryCount; k++) {
        const voice = voiceOrder[k % VOICE_RANGES.length];
        const [top, bottom] = VOICE_RANGES[voice];
        const min = top + highest;
        entries[voice].push({
            // The random offset must not push the last entry over the right edge.
            col: Math.min(2 + k * spacing + Math.floor(between(0, 3)), cols - motifDuration),
            base: Math.round(between(min, Math.max(min, bottom + lowest))),
        });
    }

    const notes = [];
    const occupied = new Set();
    const cells = (col, row, dur) => Array.from({ length: dur }, (_, i) => `${col + i}:${row}`);
    const add = (note) => {
        notes.push(note);
        cells(note.col, note.row, note.dur).forEach(cell => occupied.add(cell));
    };

    entries.forEach((voiceEntries, voice) => {
        const [top, bottom] = VOICE_RANGES[voice];
        const middle = (top + bottom) / 2;
        let col = 0;
        let row = Math.round(middle);
        let entryIndex = 0;
        while (col < cols) {
            const entry = voiceEntries[entryIndex];
            if (entry && col >= entry.col) {
                col = entry.col;
                steps.forEach((step, i) => {
                    add({ col, row: entry.base - step, dur: durs[i], voice });
                    col += durs[i];
                });
                row = entry.base - steps.at(-1);
                entryIndex++;
                continue;
            }
            const limit = entry ? entry.col : cols;
            const dur = Math.min(pick([1, 1, 2]), limit - col);
            const isRest = col > 0 && chance(0.2);
            if (isRest || dur <= 0) {
                col += 1;
                continue;
            }
            const pull = row < middle - 1 ? 1 : row > middle + 1 ? -1 : 0;
            const firstTry = pull && chance(0.4) ? pull * pick([1, 2]) : pick([-2, -1, 1, 2]);
            const freeRow = [firstTry, pick([-1, 1]), pick([-2, 2])]
                .map(step => clamp(row + step, top, bottom))
                .find(candidate => cells(col, candidate, dur).every(cell => !occupied.has(cell)));
            if (freeRow === undefined) {
                col += 1;
                continue;
            }
            row = freeRow;
            add({ col, row, dur, voice });
            col += dur;
        }
    });
    return notes;
}

function matchesMotif(notes, start, steps, durs) {
    return steps.every((step, k) => {
        const note = notes[start + k];
        const previous = notes[start + k - 1];
        return note.dur === durs[k]
            && note.row - notes[start].row === steps[0] - step
            && (k === 0 || note.col === previous.col + previous.dur);
    });
}

// Quadratic Bézier from the old position via a random point to the new one.
function flightPosition(note, time) {
    const flight = smooth((time - note.delay) / FLIGHT_TIME);
    const rest = 1 - flight;
    return {
        flight,
        col: rest * rest * note.startCol + 2 * flight * rest * note.viaCol + flight * flight * note.col,
        row: rest * rest * note.startRow + 2 * flight * rest * note.viaRow + flight * flight * note.row,
    };
}

function composeScene(cols, previous, previousTime, dice) {
    const { steps, durs } = composeMotif(dice);
    // A resized grid keeps the old notes at their place on screen.
    const colScale = previous ? cols / previous.cols : 1;
    const launch = (target, origin, isGhost) => {
        const from = origin && flightPosition(origin, previousTime);
        const viaCol = dice.between(0, cols - 1);
        const viaRow = dice.between(0, SCORE_ROWS - 1);
        return {
            ...target,
            hitAt: undefined,
            startCol: from ? from.col * colScale : viaCol,
            startRow: from?.row ?? viaRow,
            startDur: origin?.dur ?? 1,
            startColor: origin?.hitAt <= previousTime ? HIT_COLORS[origin.voice] : null,
            viaCol,
            viaRow,
            delay: target.col * 0.22 + dice.between(0, 4),
            isGhost,
            windowAlpha: 0,
        };
    };

    const notes = composeNotes(steps, durs, cols, dice).map((note, i) =>
        launch(note, previous?.notes[i % previous.notes.length], false));
    // Surplus notes of the previous scene fly into a new note and vanish there.
    const ghosts = (previous?.notes.slice(notes.length) ?? []).map((origin, i) => {
        const target = notes[i % notes.length];
        return { ...launch(target, origin, true), delay: target.delay };
    });

    const searchStart = Math.max(...notes.map(note => note.delay)) + FLIGHT_TIME + 2;
    const voices = VOICE_RANGES.map((_, voiceIndex) => {
        const voiceNotes = notes.filter(note => note.voice === voiceIndex).sort((a, b) => a.col - b.col);
        const candidates = Math.max(0, voiceNotes.length - MOTIF_LENGTH + 1);
        const hitStarts = [];
        for (let start = 0; start < candidates; start++) {
            if (!matchesMotif(voiceNotes, start, steps, durs)) continue;
            hitStarts.push(start);
            const hitAt = searchStart + (start + 0.6) * SEARCH_STEP;
            voiceNotes.slice(start, start + MOTIF_LENGTH).forEach((note) => {
                note.hitAt = Math.min(note.hitAt ?? Infinity, hitAt);
            });
        }
        return { notes: voiceNotes, candidates, hitStarts };
    });

    const searchTime = Math.max(...voices.map(voice => voice.candidates)) * SEARCH_STEP;
    return { cols, notes, ghosts, voices, searchStart, end: searchStart + searchTime + 14, isFirst: !previous };
}

// The new scene takes over the notes of the previous one as they looked at previousTime.
export function createScene(cols, previous, previousTime = Infinity) {
    return composeScene(cols, previous, previousTime, createDice(Math.random));
}

// The same seed and cols always give the same scene.
export function createSeededScene(cols, seed) {
    return composeScene(cols, undefined, Infinity, createDice(seededRandom(seed)));
}

function windowBounds(notes, start) {
    const rows = notes.slice(start, start + MOTIF_LENGTH).map(note => note.row);
    const last = notes[start + MOTIF_LENGTH - 1];
    return [notes[start].col, Math.min(...rows), last.col + last.dur, Math.max(...rows) + 1];
}

function drawSearchWindow(painter, palette, voice, voiceIndex, progress) {
    if (progress < 0 || progress >= voice.candidates) return;
    const current = Math.floor(progress);
    const next = Math.min(current + 1, voice.candidates - 1);
    const glide = smooth((progress - current) * 1.6);
    for (let k = 0; k < MOTIF_LENGTH; k++) {
        const leaving = voice.notes[current + k];
        const entering = voice.notes[next + k];
        leaving.windowAlpha = Math.max(leaving.windowAlpha, 1 - glide);
        entering.windowAlpha = Math.max(entering.windowAlpha, glide);
    }
    const from = windowBounds(voice.notes, current);
    const to = windowBounds(voice.notes, next);
    const [colStart, rowStart, colEnd, rowEnd] = from.map((value, i) => value + (to[i] - value) * glide);
    const edgeFade = clamp(progress / 1.5, 0, 1) * clamp((voice.candidates - progress) / 1.5, 0, 1);
    const hitFlash = voice.hitStarts.includes(current) ? Math.sin(Math.PI * clamp(progress - current, 0, 1)) : 0;
    painter.shade(colStart, rowStart, colEnd, rowEnd, palette.ink, 0.06 * edgeFade * (1 - hitFlash));
    if (hitFlash > 0) painter.shade(colStart, rowStart, colEnd, rowEnd, HIT_COLORS[voiceIndex], 0.16 * edgeFade * hitFlash);
}

function drawNote(painter, palette, scene, note, time) {
    const { flight, col, row } = flightPosition(note, time);
    if (note.isGhost && flight >= 1) return;
    const length = flight < 0.5 ? note.startDur : note.dur;
    const spread = Math.abs(1 - 2 * flight);
    const alpha = scene.isFirst
        ? fadeIn(time, 0, 5) * (0.35 + 0.65 * flight)
        : 1 - 0.6 * Math.sin(Math.PI * flight);
    if (alpha <= 0) return;
    const paint = (color, opacity) => {
        for (let k = 0; k < length; k++) painter.pixel(col + k * spread, row, color, opacity);
    };
    paint(palette.muted, alpha);
    if (note.startColor) paint(note.startColor, alpha * clamp(1 - 2 * flight, 0, 1));
    if (note.isGhost) return;
    const hit = note.hitAt === undefined ? 0 : fadeIn(time, note.hitAt, 1.2);
    if (note.windowAlpha > 0 && hit <= 0) paint(palette.ink, alpha * note.windowAlpha);
    if (hit > 0) paint(HIT_COLORS[note.voice], alpha * hit);
}

export function drawScene(painter, scene, time, palette = LIGHT_PALETTE) {
    scene.notes.forEach((note) => {
        note.windowAlpha = 0;
    });
    const searchProgress = (time - scene.searchStart) / SEARCH_STEP;
    scene.voices.forEach((voice, voiceIndex) => drawSearchWindow(painter, palette, voice, voiceIndex, searchProgress));
    scene.ghosts.forEach(note => drawNote(painter, palette, scene, note, time));
    scene.notes.forEach(note => drawNote(painter, palette, scene, note, time));
}

export function seedFromText(text) {
    return [...text].reduce((seed, char) => (Math.imul(seed, 31) + char.charCodeAt(0)) | 0, 0);
}
