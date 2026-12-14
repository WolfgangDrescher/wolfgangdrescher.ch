// Three voices on a pixel grid: row is pitch, column is time.
// Scattered notes settle into lines, then a window searches each voice for the recurring motif.

export const SCORE_ROWS = 14;

const VOICE_RANGES = [[0, 5], [4, 9], [8, 13]];
const MOTIF_LENGTH = 6;
const COLS_PER_MOTIF_ENTRY = 14;
const SEARCH_STEP = 0.7;
const VOICE_STAGGER = 0.25;
const FLIGHT_TIME = 14;
const MID_FLIGHT_ALPHA = 0.4;
// A note caught in flight by a new scene slows down over this many steps.
const COAST_STEPS = 4;
// The silence between the last note to settle and the first of the search.
const PAUSE_BEFORE_SEARCH = 6;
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
const coastLeft = time => time < COAST_STEPS ? ((COAST_STEPS - time) / COAST_STEPS) ** 2 : 0;

function flightPosition(note, time) {
    const flight = smooth((time - note.delay) / FLIGHT_TIME);
    const rest = 1 - flight;
    // The coast ends where the flight starts and leaves the old flight at its speed.
    const coast = -coastLeft(time) * COAST_STEPS / 2;
    return {
        flight,
        col: rest * rest * note.startCol + 2 * flight * rest * note.viaCol + flight * flight * note.col + coast * note.coastCol,
        row: rest * rest * note.startRow + 2 * flight * rest * note.viaRow + flight * flight * note.row + coast * note.coastRow,
    };
}

// In grid cells per step.
function flightVelocity(note, time) {
    const before = flightPosition(note, time - 0.01);
    const after = flightPosition(note, time + 0.01);
    return { col: (after.col - before.col) / 0.02, row: (after.row - before.row) / 0.02 };
}

// Halfway through a flight a note pulls its pixels together and changes its length.
// While it coasts its pixels spread out again to sit on the grid.
function spreadAt(note, flight, time) {
    const startSpread = 1 - (1 - note.startSpread) * coastLeft(time);
    return flight < 0.5 ? startSpread * (1 - 2 * flight) : 2 * flight - 1;
}
const lengthAt = (note, flight) => flight < 0.5 ? note.startDur : note.dur;

// A note fades out to the middle of its flight and back in.
function alphaAt(scene, note, time, flight) {
    if (scene.isFirst) return fadeIn(time, 0, 5) * (0.35 + 0.65 * flight);
    const from = flight < 0.5 ? note.startAlpha : 1;
    return from - (from - MID_FLIGHT_ALPHA) * Math.sin(Math.PI * flight);
}

// A moving note slows down to the nearest cell ahead of it, a resting one stays where it is.
function coastToGrid(position, velocity, colScale) {
    const speedCol = velocity.col * colScale;
    const isMoving = Math.hypot(speedCol, velocity.row) > 1e-6;
    const coastTo = (start, speed) => isMoving ? Math.round(start + speed * COAST_STEPS / 2) : start;
    const col = coastTo(position.col, speedCol);
    const row = coastTo(position.row, velocity.row);
    return { col, row, speedCol: (col - position.col) * 2 / COAST_STEPS, speedRow: (row - position.row) * 2 / COAST_STEPS };
}

function composeScene(cols, previous, previousTime, dice) {
    const { steps, durs } = composeMotif(dice);
    // A resized grid keeps the old notes at their place on screen.
    const colScale = previous ? cols / previous.cols : 1;
    // A note in flight goes on as it looks, the new flight only changes its path.
    const launch = (target, origin, isGhost) => {
        const from = origin && flightPosition(origin, previousTime);
        const coast = from && coastToGrid({ col: from.col * colScale, row: from.row }, flightVelocity(origin, previousTime), colScale);
        const viaCol = dice.between(0, cols - 1);
        const viaRow = dice.between(0, SCORE_ROWS - 1);
        return {
            ...target,
            hitAt: undefined,
            startCol: coast?.col ?? viaCol,
            startRow: coast?.row ?? viaRow,
            coastCol: coast?.speedCol ?? 0,
            coastRow: coast?.speedRow ?? 0,
            startDur: from ? lengthAt(origin, from.flight) : 1,
            startSpread: from ? spreadAt(origin, from.flight, previousTime) : 1,
            startAlpha: from ? alphaAt(previous, origin, previousTime, from.flight) : 1,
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
    // Surplus notes of the previous scene and its ghosts still in flight fly into a new note and vanish there.
    const surplus = previous ? [
        ...previous.notes.slice(notes.length),
        ...previous.ghosts.filter(ghost => flightPosition(ghost, previousTime).flight < 1),
    ] : [];
    const ghosts = surplus.map((origin, i) => {
        const target = notes[i % notes.length];
        return { ...launch(target, origin, true), delay: target.delay };
    });

    const lastLanding = Math.max(...notes.map(note => note.delay)) + FLIGHT_TIME;
    const searchStart = lastLanding + PAUSE_BEFORE_SEARCH + (MOTIF_LENGTH - 1) * SEARCH_STEP;
    const voices = VOICE_RANGES.map((_, voiceIndex) => {
        const voiceNotes = notes.filter(note => note.voice === voiceIndex).sort((a, b) => a.col - b.col);
        const candidates = Math.max(0, voiceNotes.length - MOTIF_LENGTH + 1);
        const hitStarts = [];
        for (let start = 0; start < candidates; start++) {
            if (matchesMotif(voiceNotes, start, steps, durs)) hitStarts.push(start);
        }
        return { notes: voiceNotes, candidates, hitStarts };
    });

    const scene = { cols, notes, ghosts, voices, searchStart, isFirst: !previous };
    // A motif note takes its color as it sounds.
    voices.forEach((voice, voiceIndex) => voice.hitStarts.forEach((start) => {
        for (let index = start; index < start + MOTIF_LENGTH; index++) {
            voice.notes[index].hitAt = enteringMoment(scene, index, voiceIndex);
        }
    }));
    scene.end = searchMoment(scene, Math.max(...voices.map(voice => voice.candidates))) + 14;
    return scene;
}

const searchMoment = (scene, progress) => scene.searchStart + progress * SEARCH_STEP;

// When a note enters the window of its voice, the first ones as a lead-in.
// The voices follow one another.
function enteringMoment(scene, index, voiceIndex) {
    return searchMoment(scene, index - (MOTIF_LENGTH - 1) + voiceIndex * VOICE_STAGGER);
}

// The new scene takes over the notes of the previous one as they looked at previousTime.
export function createScene(cols, previous, previousTime = Infinity) {
    return composeScene(cols, previous, previousTime, createDice(Math.random));
}

// The same seed and cols always give the same notes.
export function createSeededScene(cols, seed, previous, previousTime = Infinity) {
    return composeScene(cols, previous, previousTime, createDice(seededRandom(seed)));
}

// The window of a step holds the notes up to the one that just entered.
// Before step 0 it grows from the first note.
function windowNotes(notes, step) {
    return notes.slice(Math.max(0, step), step + MOTIF_LENGTH);
}

function windowBounds(notes) {
    const rows = notes.map(note => note.row);
    const last = notes.at(-1);
    return [notes[0].col, Math.min(...rows), last.col + last.dur, Math.max(...rows) + 1];
}

function drawSearchWindow(painter, palette, voice, voiceIndex, progress) {
    const firstStep = 1 - MOTIF_LENGTH;
    if (voice.candidates === 0 || progress < firstStep || progress >= voice.candidates) return;
    const current = Math.floor(progress);
    const leaving = windowNotes(voice.notes, current);
    const entering = windowNotes(voice.notes, Math.min(current + 1, voice.candidates - 1));
    const glide = smooth((progress - current) * 1.6);
    leaving.forEach((note) => {
        note.windowAlpha = Math.max(note.windowAlpha, 1 - glide);
    });
    entering.forEach((note) => {
        note.windowAlpha = Math.max(note.windowAlpha, glide);
    });
    const from = windowBounds(leaving);
    const to = windowBounds(entering);
    const [colStart, rowStart, colEnd, rowEnd] = from.map((value, i) => value + (to[i] - value) * glide);
    const edgeFade = clamp((progress - firstStep) / 1.5, 0, 1) * clamp((voice.candidates - progress) / 1.5, 0, 1);
    const hitFlash = voice.hitStarts.includes(current) ? Math.sin(Math.PI * clamp(progress - current, 0, 1)) : 0;
    painter.shade(colStart, rowStart, colEnd, rowEnd, palette.ink, 0.06 * edgeFade * (1 - hitFlash));
    if (hitFlash > 0) painter.shade(colStart, rowStart, colEnd, rowEnd, HIT_COLORS[voiceIndex], 0.16 * edgeFade * hitFlash);
}

function drawNote(painter, palette, scene, note, time) {
    const { flight, col, row } = flightPosition(note, time);
    if (note.isGhost && flight >= 1) return;
    const length = lengthAt(note, flight);
    const spread = spreadAt(note, flight, time);
    const alpha = alphaAt(scene, note, time, flight);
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
    const progress = (time - scene.searchStart) / SEARCH_STEP;
    scene.voices.forEach((voice, voiceIndex) => drawSearchWindow(painter, palette, voice, voiceIndex, progress));
    scene.ghosts.forEach(note => drawNote(painter, palette, scene, note, time));
    scene.notes.forEach(note => drawNote(painter, palette, scene, note, time));
}

// The events of a scene after `from` up to `to`, e.g. for its sound.
export function sceneEvents(scene, from, to) {
    const isDue = moment => moment > from && moment <= to;
    // Every third column is enough to hear the notes move without a blur.
    const audible = scene.notes.filter(note => note.col % 3 === 0);
    // A note leaves on the pitch of the row it comes from and settles on its own.
    const takeoffs = audible
        .filter(note => isDue(note.delay))
        .map(note => ({ ...note, kind: 'takeoff', row: clamp(Math.round(note.startRow), 0, SCORE_ROWS - 1) }));
    const landings = audible
        .filter(note => isDue(note.delay + FLIGHT_TIME))
        .map(note => ({ ...note, kind: 'landing' }));
    // Each window sounds the note that enters it: once per pixel, a motif note louder.
    const entering = scene.voices.flatMap((voice, voiceIndex) => voice.notes.flatMap((note, index) => {
        const moment = enteringMoment(scene, index, voiceIndex);
        return Array.from({ length: note.dur }, (_, pixel) => moment + pixel * SEARCH_STEP / note.dur)
            .filter(isDue)
            .map(() => ({ ...note, kind: note.hitAt === undefined ? 'search' : 'hit' }));
    }));
    return [...takeoffs, ...landings, ...entering];
}

export function seedFromText(text) {
    return [...text].reduce((seed, char) => (Math.imul(seed, 31) + char.charCodeAt(0)) | 0, 0);
}
