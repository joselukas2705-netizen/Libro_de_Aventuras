import { loadSoundPreference, saveSoundPreference } from "./save.js";

export class RetroAudio {
    constructor() {
        this.ctx = null;
        this.enabled = loadSoundPreference();
        this.master = null;
        this.musicTimer = null;
        this.step = 0;
        this.mode = "ambient";
    }

    async init() {
        if (this.ctx) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        this.ctx = new AudioContext();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? 0.14 : 0;
        this.master.connect(this.ctx.destination);
        await this.ctx.resume();
    }

    async ensureRunning() {
        await this.init();
        if (this.ctx?.state === "suspended") await this.ctx.resume();
    }

    setEnabled(enabled) {
        this.enabled = Boolean(enabled);
        saveSoundPreference(this.enabled);
        if (this.master) {
            this.master.gain.setTargetAtTime(this.enabled ? 0.14 : 0, this.ctx.currentTime, 0.03);
        }
    }

    toggle() {
        this.setEnabled(!this.enabled);
        if (this.enabled) this.playSelect();
        return this.enabled;
    }

    startMusic(mode = "ambient") {
        this.mode = mode;
        if (this.musicTimer || !this.enabled) return;
        this.musicTimer = window.setInterval(() => this.playMusicStep(), 260);
    }

    stopMusic() {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
        this.step = 0;
    }

    playMusicStep() {
        if (!this.ctx || !this.enabled) return;
        const ambient = [392, 494, 523, 587, 523, 494, 440, 392];
        const finale = [523, 659, 784, 988, 784, 659, 587, 784];
        const notes = this.mode === "finale" ? finale : ambient;
        const note = notes[this.step % notes.length];
        const bass = this.mode === "finale" ? 196 : 130.81;
        this.tone(note, 0.08, "square", 0.035);
        if (this.step % 4 === 0) this.tone(bass, 0.13, "triangle", 0.025);
        this.step += 1;
    }

    tone(frequency, duration = 0.08, type = "square", volume = 0.08) {
        if (!this.ctx || !this.enabled) return;
        const now = this.ctx.currentTime;
        const oscillator = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        oscillator.connect(gain);
        gain.connect(this.master);
        oscillator.start(now);
        oscillator.stop(now + duration + 0.02);
    }

    playSelect() {
        this.tone(660, 0.06, "square", 0.08);
        window.setTimeout(() => this.tone(880, 0.07, "square", 0.06), 50);
    }

    playPickup() {
        [523, 659, 784].forEach((note, index) => {
            window.setTimeout(() => this.tone(note, 0.07, "square", 0.08), index * 55);
        });
    }

    playMission() {
        [392, 523, 659, 1046].forEach((note, index) => {
            window.setTimeout(() => this.tone(note, 0.08, "triangle", 0.09), index * 70);
        });
    }

    playStep() {
        this.tone(110, 0.035, "triangle", 0.025);
    }

    playError() {
        this.tone(130, 0.12, "sawtooth", 0.045);
    }

    playFinale() {
        this.mode = "finale";
        this.playMission();
    }
}
