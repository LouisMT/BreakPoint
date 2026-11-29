import type { KeywordEntry } from '@sherpaw/kws/core'
import type { WorkerRequest, WorkerResponse } from './workerMessages'

interface Callbacks {
  onDetection: (label: string) => void
  onProgress?: (loaded: number, total: number) => void
}

/**
 * Main-thread side of the keyword spotter worker.
 */
export class KeywordSpotterClient {
  isReady = false
  private readonly onDetection: Callbacks['onDetection']
  private readonly onProgress: Callbacks['onProgress']
  private readonly worker: Worker
  /** Keywords chosen while the model was still loading. */
  private pendingKeywords: KeywordEntry[] | null = null

  constructor ({ onDetection, onProgress }: Callbacks) {
    this.onDetection = onDetection
    this.onProgress = onProgress
    this.worker = new Worker(new URL('./keywordSpotter.worker.ts', import.meta.url), { type: 'module' })
  }

  /** Downloads the model and starts the spotter. Resolves when it is ready. */
  load (keywords: KeywordEntry[]): Promise<void> {
    const modelUrl = new URL(import.meta.env.BASE_URL + 'model/', location.href).href

    return new Promise((resolve, reject) => {
      this.worker.onmessage = ({ data }: MessageEvent<WorkerResponse>) => {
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
      this.send({ type: 'init', modelUrl, keywords })
    })
  }

  /** Changes what to listen for. Before the model is ready, the latest choice is kept and applied once it is. */
  setKeywords (keywords: KeywordEntry[]): void {
    if (!this.isReady) {
      this.pendingKeywords = keywords
      return
    }
    this.send({ type: 'keywords', keywords })
  }

  /** Hands a chunk of audio to the worker. The samples buffer is transferred, not copied. */
  processAudio (samples: Float32Array, sampleRate: number): void {
    if (!this.isReady) return
    this.send({ type: 'audio', samples, sampleRate }, [samples.buffer])
  }

  reset (): void {
    this.send({ type: 'reset' })
  }

  dispose (): void {
    this.worker.terminate()
  }

  private applyPendingKeywords (): void {
    if (!this.pendingKeywords) return
    this.send({ type: 'keywords', keywords: this.pendingKeywords })
    this.pendingKeywords = null
  }

  private send (message: WorkerRequest, transfer: Transferable[] = []): void {
    this.worker.postMessage(message, transfer)
  }
}
