// Soothing synthetic chime using Web Audio API (zero external assets needed)
class SoundEffects {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Gentle meditative bell chime for Dhikr completion or tap
  playDhikrChime(isMilestone: boolean = false) {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      // Harmonic frequency: 528Hz (gentle restorative) or 880Hz for milestone
      osc.frequency.setValueAtTime(isMilestone ? 880 : 587.33, this.ctx.currentTime);
      if (isMilestone) {
        osc.frequency.exponentialRampToValueAtTime(1174.66, this.ctx.currentTime + 0.3);
      }

      gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(isMilestone ? 0.25 : 0.12, this.ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + (isMilestone ? 1.5 : 0.6));

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + (isMilestone ? 1.5 : 0.6));
    } catch {
      // Audio playback fails gracefully if muted/unsupported
    }
  }
}

export const soundEffects = new SoundEffects();
