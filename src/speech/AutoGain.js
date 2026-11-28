/**
 * Gentle automatic volume for the microphone.
 *
 * iOS's own automatic gain is switched off (see MicrophoneCapture), so quiet
 * or distant speech can arrive very soft, and the speech model recognises
 * very soft audio poorly. This follows the recent loudness and boosts quiet
 * input towards a target level. It never turns audio down.
 */
const TARGET_PEAK = 0.3
const MAX_GAIN = 8
// How fast the remembered loudness fades per 100 ms chunk (halves in about 2 seconds).
const LEVEL_DECAY = 0.97

export class AutoGain {
  constructor () {
    this.level = 0
  }

  /**
   * Amplifies a chunk of samples in place.
   * @param {Float32Array} samples
   * @param {number} peak  the chunk's peak level, 0 to 1
   */
  process (samples, peak) {
    this.level = Math.max(peak, this.level * LEVEL_DECAY)
    if (this.level === 0) return

    const gain = Math.min(MAX_GAIN, Math.max(1, TARGET_PEAK / this.level))
    if (gain === 1) return

    for (let i = 0; i < samples.length; i++) {
      samples[i] = Math.max(-1, Math.min(1, samples[i] * gain))
    }
  }

  reset () {
    this.level = 0
  }
}
