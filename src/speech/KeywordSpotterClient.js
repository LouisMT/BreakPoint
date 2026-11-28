/**
 * Main-thread side of the keyword spotter worker.
 */
export class KeywordSpotterClient {
  /**
   * @param {object} callbacks
   * @param {(label: string) => void} callbacks.onDetection
   * @param {(loaded: number, total: number) => void} [callbacks.onProgress]
   */
  constructor ({ onDetection, onProgress }) {
    this.onDetection = onDetection
    this.onProgress = onProgress
    this.isReady = false
    this.pendingKeywords = null // keywords chosen while the model was still loading
    this.worker = new Worker(new URL('./keywordSpotter.worker.js', import.meta.url), { type: 'module' })
  }

  /** Downloads the model and starts the spotter. Resolves when it is ready. */
  load (keywords) {
    const modelUrl = new URL(import.meta.env.BASE_URL + 'model/', location.href).href

    return new Promise((resolve, reject) => {
      this.worker.onmessage = ({ data }) => {
        switch (data.type) {
          case 'progress':
            this.onProgress?.(data.loaded, data.total)
            break
          case 'ready':
            this.isReady = true
            this.applyPendingKeywords()
            resolve()
            break
          case 'detection':
            this.onDetection(data.label)
            break
          case 'error':
            reject(new Error(data.message))
            break
        }
      }
      this.worker.onerror = event => reject(new Error(event.message || 'The speech engine could not start'))
      this.worker.postMessage({ type: 'init', modelUrl, keywords })
    })
  }

  /** Changes what to listen for. Before the model is ready, the latest choice is kept and applied once it is. */
  setKeywords (keywords) {
    if (!this.isReady) {
      this.pendingKeywords = keywords
      return
    }
    this.worker.postMessage({ type: 'keywords', keywords })
  }

  applyPendingKeywords () {
    if (!this.pendingKeywords) return
    this.worker.postMessage({ type: 'keywords', keywords: this.pendingKeywords })
    this.pendingKeywords = null
  }

  /** Hands a chunk of audio to the worker. The samples buffer is transferred, not copied. */
  processAudio (samples, sampleRate) {
    if (!this.isReady) return
    this.worker.postMessage({ type: 'audio', samples, sampleRate }, [samples.buffer])
  }

  reset () {
    this.worker.postMessage({ type: 'reset' })
  }

  dispose () {
    this.worker.terminate()
  }
}
