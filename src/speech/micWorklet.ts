/**
 * AudioWorklet that collects microphone samples into 100 ms chunks.
 *
 * Each chunk is posted to the main thread together with its peak level.
 * Samples are clamped to [-1, 1] because the speech engine rejects anything else,
 * and some microphones briefly go beyond that range.
 */
import type { MicChunk } from './MicrophoneCapture'

// The audio worklet scope isn't part of TypeScript's DOM types; these are the parts used here.
declare const sampleRate: number
declare class AudioWorkletProcessor {
  readonly port: MessagePort
}
declare function registerProcessor (name: string, processor: new () => AudioWorkletProcessor): void

class MicChunker extends AudioWorkletProcessor {
  private readonly chunkSize = Math.round(sampleRate / 10)
  private chunk = new Float32Array(this.chunkSize)
  private filled = 0
  private peak = 0

  process (inputs: Float32Array[][]): boolean {
    const channel = inputs[0]?.[0]
    if (!channel) return true

    for (const raw of channel) {
      const sample = Number.isFinite(raw) ? Math.max(-1, Math.min(1, raw)) : 0
      this.chunk[this.filled++] = sample
      this.peak = Math.max(this.peak, Math.abs(sample))

      if (this.filled === this.chunkSize) this.sendChunk()
    }
    return true
  }

  private sendChunk (): void {
    const message: MicChunk = { samples: this.chunk, peak: this.peak }
    this.port.postMessage(message, [this.chunk.buffer])

    this.chunk = new Float32Array(this.chunkSize)
    this.filled = 0
    this.peak = 0
  }
}

registerProcessor('mic-chunker', MicChunker)
