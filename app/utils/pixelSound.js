// Every row is one step of a pentatonic scale, so any grid sounds consonant.

const PENTATONIC = [0, 2, 4, 7, 9];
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
function frequency(row) {
    const step = SCORE_ROWS - 1 - row;
    const midi = LOWEST_MIDI + 12 * Math.floor(step / PENTATONIC.length) + PENTATONIC[step % PENTATONIC.length];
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

    function pluck({ kind, row, voice }) {
        const { gain, decay, wave } = VOICINGS[kind];
        const timbre = VOICE_TIMBRES[voice];
        const peaksAt = context.currentTime + ATTACK_SECONDS;
        const endsAt = peaksAt + decay;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = wave ?? timbre.wave;
        oscillator.frequency.value = frequency(row);
        envelope.gain.setValueAtTime(0, context.currentTime);
        envelope.gain.linearRampToValueAtTime(gain * timbre.level, peaksAt);
        envelope.gain.exponentialRampToValueAtTime(0.0001, endsAt);
        oscillator.connect(envelope).connect(voiceOutputs[voice]);
        oscillator.start();
        oscillator.stop(endsAt + 0.05);
    }

    return {
        play: events => events.forEach(pluck),
        close: () => context.close(),
    };
}
