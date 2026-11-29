/**
 * The messages between the app and the keyword spotter worker.
 * Both sides use these types, so a renamed field is caught at build time.
 */
import type { KeywordEntry } from '@sherpaw/kws/core'

/** App → worker */
export type WorkerRequest =
  | { type: 'init', modelUrl: string, keywords: KeywordEntry[] }
  | { type: 'keywords', keywords: KeywordEntry[] }
  | { type: 'audio', samples: Float32Array, sampleRate: number }
  | { type: 'reset' }

/** Worker → app */
export type WorkerResponse =
  | { type: 'progress', loaded: number, total: number }
  | { type: 'ready' }
  | { type: 'detection', label: string }
  | { type: 'error', message: string }
