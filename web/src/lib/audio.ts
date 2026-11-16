import { CONCERT_OFFSET, type Instrument } from "./music";

/** A small saxophone-like synth on the Web Audio API. Plays the CONCERT pitch of a written note for the chosen sax. */
class SaxSynth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;

  get context() { return this.ctx; }

  /** Must be called from a user gesture the first time. */
  ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return null;
      this.ctx = new C();
      const comp = this.ctx.createDynamicsCompressor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  /** A gain node the caller can fade out to stop everything scheduled into it. */
  bus(): GainNode | null {
    const c = this.ensure();
    if (!c || !this.master) return null;
    const g = c.createGain();
    g.connect(this.master);
    return g;
  }

  tone(written: number, inst: Instrument, t: number, dur: number, dest: AudioNode) {
    const c = this.ctx!;
    const f = 440 * Math.pow(2, (written + CONCERT_OFFSET[inst] - 69) / 12);
    const o1 = c.createOscillator(); o1.type = "sawtooth"; o1.frequency.value = f;
    const o2 = c.createOscillator(); o2.type = "square"; o2.frequency.value = f * 1.003;
    const g2 = c.createGain(); g2.gain.value = 0.22;
    const vib = c.createOscillator(); vib.frequency.value = 5.2;
    const vg = c.createGain();
    vg.gain.setValueAtTime(0, t);
    vg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.45, dur * 0.6));
    vib.connect(vg); vg.connect(o1.frequency); vg.connect(o2.frequency);
    const fl = c.createBiquadFilter(); fl.type = "lowpass"; fl.Q.value = 2.2;
    const g = c.createGain();
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g); g.connect(dest);
    const a = 0.035, rel = 0.07, end = t + Math.max(dur, 0.09);
    fl.frequency.setValueAtTime(f * 1.4, t);
    fl.frequency.linearRampToValueAtTime(Math.min(f * 5 + 900, 9000), t + a);
    fl.frequency.linearRampToValueAtTime(Math.min(f * 3 + 500, 7000), t + 0.25);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.3, t + a);
    g.gain.linearRampToValueAtTime(0.22, t + 0.15);
    g.gain.setValueAtTime(0.22, Math.max(t + 0.15, end - rel));
    g.gain.linearRampToValueAtTime(0.0001, end);
    for (const o of [o1, o2, vib]) { o.start(t); o.stop(end + 0.05); }
  }

  click(t: number, accent: boolean, dest: AudioNode) {
    const c = this.ctx!;
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = accent ? 1700 : 1150;
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + 0.07);
  }

  /** Play one note now. */
  hear(written: number, inst: Instrument, seconds = 0.9) {
    const out = this.bus();
    if (!out || !this.ctx) return;
    this.tone(written, inst, this.ctx.currentTime + 0.03, seconds, out);
    setTimeout(() => out.disconnect(), (seconds + 0.5) * 1000);
  }
}

export const synth = new SaxSynth();
