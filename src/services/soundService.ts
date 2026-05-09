/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private boostOscillator: OscillatorNode | null = null;
  private boostGain: GainNode | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3; // Low master volume as requested
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playCollect() {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1760, this.ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  public playDeath() {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(40, this.ctx.currentTime + 0.5);

    gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  public startBoost() {
    this.init();
    if (!this.ctx || !this.masterGain || this.boostOscillator) return;

    this.boostOscillator = this.ctx.createOscillator();
    this.boostGain = this.ctx.createGain();

    this.boostOscillator.type = 'sine';
    this.boostOscillator.frequency.setValueAtTime(110, this.ctx.currentTime);
    
    // Add some "vibrato" for a motor feel
    const vibrato = this.ctx.createOscillator();
    const vibratoGain = this.ctx.createGain();
    vibrato.frequency.value = 10;
    vibratoGain.gain.value = 5;
    vibrato.connect(vibratoGain);
    vibratoGain.connect(this.boostOscillator.frequency);
    vibrato.start();

    this.boostGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.boostGain.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + 0.1);

    this.boostOscillator.connect(this.boostGain);
    this.boostGain.connect(this.masterGain);

    this.boostOscillator.start();
  }

  public stopBoost() {
    if (!this.ctx || !this.boostGain || !this.boostOscillator) return;

    const currentGain = this.boostGain;
    const currentOsc = this.boostOscillator;

    currentGain.gain.cancelScheduledValues(this.ctx.currentTime);
    currentGain.gain.setValueAtTime(currentGain.gain.value, this.ctx.currentTime);
    currentGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.2);

    setTimeout(() => {
      try {
        currentOsc.stop();
        currentOsc.disconnect();
      } catch (e) {}
    }, 250);

    this.boostOscillator = null;
    this.boostGain = null;
  }
}

export const soundManager = new SoundManager();
