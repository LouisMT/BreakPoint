/**
 * AudioWorklet that collects microphone samples into 100 ms chunks.
 *
 * Each chunk is posted to the main thread together with its peak level.
 * Samples are clamped to [-1, 1] because the speech engine rejects anything else,
 * and some microphones briefly go beyond that range.
 */
class MicChunker extends AudioWorkletProcessor {
  constructor () {
    super()
    this.chunkSize = Math.round(sampleRate / 10)
    this.startChunk()
  }

  startChunk () {
    this.chunk = new Float32Array(this.chunkSize)
    this.filled = 0
    this.peak = 0
  }

  process (inputs) {
    const channel = inputs[0]?.[0]
    if (!channel) return true

    for (const raw of channel) {
      const sample = Number.isFinite(raw) ? Math.max(-1, Math.min(1, raw)) : 0
      this.chunk[this.filled++] = sample
      this.peak = Math.max(this.peak, Math.abs(sample))

      if (this.filled === this.chunkSize) {
        this.port.postMessage({ samples: this.chunk, peak: this.peak }, [this.chunk.buffer])
        this.startChunk()
      }
    }
    return true
  }
}

registerProcessor('mic-chunker', MicChunker)
