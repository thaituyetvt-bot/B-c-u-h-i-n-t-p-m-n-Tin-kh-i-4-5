class SoundEffects {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(freq: number, startOffset: number, duration: number, type: OscillatorType, gainPeak: number) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCorrect() {
    this.playTone(587.33, 0, 0.14, 'sine', 0.14); // D5
    this.playTone(880.0, 0.08, 0.24, 'sine', 0.16); // A5
  }

  public playIncorrect() {
    this.playTone(311.13, 0, 0.16, 'triangle', 0.12); // Eb4
    this.playTone(233.08, 0.11, 0.24, 'triangle', 0.1); // Bb3
  }

  public playClick() {
    this.playTone(620, 0, 0.05, 'sine', 0.05);
  }

  public playComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, idx) => {
      this.playTone(freq, idx * 0.1, 0.28, 'sine', 0.14);
    });
  }
}

export const soundFX = new SoundEffects();
