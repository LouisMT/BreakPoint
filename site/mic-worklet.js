// Collects microphone samples into ~100 ms chunks and reports the level.
class Mic extends AudioWorkletProcessor {
  constructor () { super(); this.size = Math.round(sampleRate / 10); this.buf = new Float32Array(this.size); this.n = 0 }
  process (inputs) {
    const ch = inputs[0] && inputs[0][0]
    if (!ch) return true
    for (let i = 0; i < ch.length; i++) {
      const v = ch[i]
      this.buf[this.n++] = v > 1 ? 1 : v < -1 ? -1 : (v === v ? v : 0) // engine needs finite samples in [-1, 1]
      if (this.n === this.size) {
        let peak = 0
        for (let j = 0; j < this.n; j++) { const a = Math.abs(this.buf[j]); if (a > peak) peak = a }
        this.port.postMessage({ samples: this.buf, peak }, [this.buf.buffer])
        this.buf = new Float32Array(this.size); this.n = 0
      }
    }
    return true
  }
}
registerProcessor('mic', Mic)
