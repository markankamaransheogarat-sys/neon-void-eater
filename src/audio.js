// Procedural Web Audio API Synthesizer for VOID EATER
class VoidAudio {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.initialized = false;
        this.droneOsc = null;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
            this.masterGain.connect(this.ctx.destination);
            this.initialized = true;

            this.startAmbientDrone();

            if (this.ctx.state === 'suspended') {
                const resume = () => {
                    this.ctx.resume();
                    window.removeEventListener('pointerdown', resume);
                    window.removeEventListener('touchstart', resume);
                };
                window.addEventListener('pointerdown', resume);
                window.addEventListener('touchstart', resume);
            }
        } catch (e) {
            console.warn('Web Audio not available', e);
        }
    }

    ensureContext() {
        if (!this.initialized) this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Gentle ambient cyberpunk background drone
    startAmbientDrone() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const drone = this.ctx.createOscillator();
        drone.type = 'sawtooth';
        drone.frequency.setValueAtTime(65.41, now); // C2

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(140, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.08, now);

        drone.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        drone.start();
        this.droneOsc = drone;
    }

    // Juicy "Plop / Bubble" sound when small items drop in
    playPlop(pitchMod = 1.0) {
        if (!this.initialized) this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        const startFreq = 420 * pitchMod;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(120 * pitchMod, now + 0.12);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 0.13);
    }

    // Heavy concrete/metal crush groan for cars & skyscrapers
    playCrunch() {
        if (!this.initialized) this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        // Sub bass impact
        const sub = this.ctx.createOscillator();
        sub.type = 'triangle';
        sub.frequency.setValueAtTime(140, now);
        sub.frequency.exponentialRampToValueAtTime(32, now + 0.35);

        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.7, now);
        subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

        sub.connect(subGain);
        subGain.connect(this.masterGain);

        // Low noise rumble
        const bufferSize = this.ctx.sampleRate * 0.25;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, now);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.5, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.masterGain);

        sub.start(now);
        noise.start(now);
        sub.stop(now + 0.36);
        noise.stop(now + 0.26);
    }

    // Ascending combo sound
    playCombo(multiplier) {
        if (!this.initialized) this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const base = 261.63; // C4
        const semitones = [0, 2, 4, 7, 9, 12, 14, 16];
        const step = Math.min(semitones.length - 1, multiplier);
        const freq = base * Math.pow(2, semitones[step] / 12);

        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 0.22);
    }

    // Euphoric Level-Up Arpeggio
    playLevelUp() {
        if (!this.initialized) this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + idx * 0.08);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2400, now + idx * 0.08);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.3, now + idx * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);

            osc.start(now + idx * 0.08);
            osc.stop(now + idx * 0.08 + 0.45);
        });
    }
}

window.voidAudio = new VoidAudio();
