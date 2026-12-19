'use client';

/**
 * Lightweight, zero-dependency Web Audio synthesizer producing a delicate
 * ethereal wedding soundscape (warm harmonic pad + crystal portal chime)
 * inspired by Noomo ValenTime's atmospheric audio.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscs: OscillatorNode[] = [];
  private active = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public toggle(enable: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.active = enable;
    const now = ctx.currentTime;

    if (enable) {
      if (this.oscs.length === 0) {
        // Dreamy Fmaj9 ambient chord frequencies
        const freqs = [174.61, 220.0, 261.63, 329.63, 392.0];
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 720;
        filter.connect(this.masterGain);

        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          // Gentle slow detune drift for lush analog shimmer
          osc.detune.value = (idx - 2) * 3.5;
          gain.gain.value = idx === 0 ? 0.1 : 0.045;
          osc.connect(gain);
          gain.connect(filter);
          osc.start();
          this.oscs.push(osc);
        });
      }
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.16, now + 1.4);
    } else {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0, now + 0.9);
    }
  }

  public playCrystalChime(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      g.gain.setValueAtTime(0.0001, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.08, now + i * 0.09 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 1.6);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 1.7);
    });
  }

  public dispose(): void {
    this.oscs.forEach((o) => {
      try {
        o.stop();
      } catch {
        // already stopped
      }
    });
    this.oscs = [];
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
