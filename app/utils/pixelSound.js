// Every row is one step of a scale, counted in semitones above C.
// The pentatonic default makes any grid sound consonant.
export const DEFAULT_SCALE = 'Pentatonik Dur';
// All rows of a microtonal scale span only a few semitones, so it starts in the middle register: E4 and G4.
const QUARTER_TONES_FROM = 16;
const EIGHTH_TONES_FROM = 19;
const microtones = (size, from) => Array.from({ length: SCORE_ROWS }, (_, step) => from + step * size);
export const SCALES = {
    'Pentatonik Dur': [0, 2, 4, 7, 9],
    'Pentatonik Moll': [0, 3, 5, 7, 10],
    'Ionisch': [0, 2, 4, 5, 7, 9, 11],
    'Zigeunermoll': [0, 2, 3, 6, 7, 8, 11],
    'Ganzton': [0, 2, 4, 6, 8, 10],
    'Chromatisch': Array.from({ length: 12 }, (_, step) => step),
    'Vierteltöne': microtones(0.5, QUARTER_TONES_FROM),
    'Achteltöne': microtones(0.25, EIGHTH_TONES_FROM),
};
const LOWEST_MIDI = 48;
const MASTER_GAIN = 0.5;
const ATTACK_SECONDS = 0.006;

// The motif only stands out a little, so the rest stays audible.
const VOICINGS = {
    takeoff: { gain: 0.03, decay: 0.09, wave: 'sine' },
    landing: { gain: 0.05, decay: 0.16, wave: 'sine' },
    search: { gain: 0.05, decay: 0.16 },
    hit: { gain: 0.19, decay: 0.3 },
};

// Low voices left and high ones right as on a piano, each with its own color.
const VOICE_TIMBRES = [
    { pan: 0.6, wave: 'triangle', level: 1 },
    { pan: 0, wave: 'sine', level: 1.2 },
    { pan: -0.6, wave: 'sine', level: 1.4 },
];

// Row 0 is the top of the grid and the highest pitch.
function frequency(row, scale) {
    const step = SCORE_ROWS - 1 - row;
    const midi = LOWEST_MIDI + 12 * Math.floor(step / scale.length) + scale[step % scale.length];
    return 440 * 2 ** ((midi - 69) / 12);
}

export function createPixelSound() {
    // Safari mutes Web Audio on a silenced iPhone unless the page plays like media.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = MASTER_GAIN;
    master.connect(context.destination);
    const voiceOutputs = VOICE_TIMBRES.map(({ pan }) => {
        const panner = context.createStereoPanner();
        panner.pan.value = pan;
        panner.connect(master);
        return panner;
    });

    let scale = SCALES[DEFAULT_SCALE];

    function pluck({ kind, row, voice }) {
        const { gain, decay, wave } = VOICINGS[kind];
        const timbre = VOICE_TIMBRES[voice];
        const peaksAt = context.currentTime + ATTACK_SECONDS;
        const endsAt = peaksAt + decay;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = wave ?? timbre.wave;
        oscillator.frequency.value = frequency(row, scale);
        envelope.gain.setValueAtTime(0, context.currentTime);
        envelope.gain.linearRampToValueAtTime(gain * timbre.level, peaksAt);
        envelope.gain.exponentialRampToValueAtTime(0.0001, endsAt);
        oscillator.connect(envelope).connect(voiceOutputs[voice]);
        oscillator.start();
        oscillator.stop(endsAt + 0.05);
    }

    return {
        play: events => events.forEach(pluck),
        setScale: (name) => {
            scale = SCALES[name];
        },
        close: () => context.close(),
    };
}
