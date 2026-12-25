import type { Sim } from "./sim";
/** All sound is made in the browser. No recordings. The tune is written for this game. */
export class RideSound {
  private c: AudioContext; private out: GainNode; private music: GainNode; private noise: AudioBuffer; private lastTick = 0; private nextBird = 1; private nextNote = 0; private step = 0; private wind: GainNode; musicOn = true;
  constructor() {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; this.c = new C(); this.out = this.c.createGain(); this.out.gain.value = 0.7; this.out.connect(this.c.destination); this.music = this.c.createGain(); this.music.gain.value = 0.33; this.music.connect(this.out);
    this.noise = this.c.createBuffer(1, this.c.sampleRate * 2, this.c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const w = this.c.createBufferSource(); w.buffer = this.noise; w.loop = true; const f = this.c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 380; this.wind = this.c.createGain(); this.wind.gain.value = 0.02; w.connect(f).connect(this.wind).connect(this.out); w.start();
  }
  resume() { void this.c.resume(); } mute(m: boolean) { this.out.gain.setTargetAtTime(m ? 0 : 0.7, this.c.currentTime, 0.05); }
  private tone(f: number, t: number, len: number, v: number, type: OscillatorType = "sine", to: AudioNode = this.out, glide = 0) { const o = this.c.createOscillator(), g = this.c.createGain(); o.type = type; o.frequency.setValueAtTime(glide || f, t); if (glide) o.frequency.exponentialRampToValueAtTime(f, t + 0.09); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + len + 0.05); }
  private click(v: number, fq: number, len = 0.03) { const t = this.c.currentTime, s = this.c.createBufferSource(), f = this.c.createBiquadFilter(), g = this.c.createGain(); s.buffer = this.noise; f.type = "bandpass"; f.frequency.value = fq; f.Q.value = 4; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + len + 0.02); }
  bell() { const t = this.c.currentTime; for (const k of [0, 0.13]) for (const [m, v] of [[1, 0.2], [2.76, 0.1], [5.4, 0.04]]) this.tone(1480 * m, t + k, 0.7, v); }
  good() { const t = this.c.currentTime; [392, 494, 587].forEach((f, i) => this.tone(f, t + i * 0.09, 0.5, 0.13, "triangle")); }
  fall() { this.click(0.7, 160, 0.4); this.click(0.4, 420, 0.25); setTimeout(() => this.click(0.25, 240, 0.3), 180); }
  tick(sim: Sim) {
    const t = this.c.currentTime; this.wind.gain.setTargetAtTime(0.018 + sim.v * 0.012, t, 0.3);
    if (!sim.done && Math.floor(sim.crank * 2.2) !== this.lastTick) { this.lastTick = Math.floor(sim.crank * 2.2); this.click(0.06, 2300); if (this.lastTick % 9 === 0) this.click(0.1 + sim.kg / 1500, 330, 0.12); }
    if (t > this.nextBird) { this.nextBird = t + 1.5 + Math.random() * 5; const b = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) this.tone(b * (1 + (i % 2) * 0.12), t + i * 0.12, 0.09, 0.025, "sine", this.out, b * 1.25); }
    // a slow plucked tune in the spirit of a cart song, with the broken glide on long notes
    if (this.musicOn && !sim.done) { if (this.nextNote < t) this.nextNote = t + 0.05; const S = 196, N = [0, 4, 7, 9, 7, -1, 12, 9, 7, 4, 7, -1, 4, 2, 0, -1, 0, 4, 7, 12, 14, -1, 12, 9, 7, 9, 4, -1, 2, 4, 0, -1]; while (this.nextNote < t + 0.25) { const n = N[this.step % N.length]; if (this.step % 4 === 0) this.tone(S / 2, this.nextNote, 1.2, 0.17, "triangle", this.music); if (n >= 0) { const f = S * 2 ** (n / 12), long = N[(this.step + 1) % N.length] < 0; this.tone(f, this.nextNote, long ? 1.3 : 0.55, 0.22, "triangle", this.music, long ? f * 1.12 : 0); this.tone(f * 2, this.nextNote, 0.25, 0.05, "sawtooth", this.music); } this.step++; this.nextNote += 0.36; } }
  }
  close() { void this.c.close().catch(() => {}); }
}
