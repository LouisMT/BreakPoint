/**
 * Web Worker that runs the sherpa-onnx keyword spotter, so speech recognition
 * never blocks the UI. See workerMessages.ts for the messages it handles.
 */
import { createKeywordSpotter, initKWSModule, type KeywordEntry, type KeywordSpotter, type KWSModule } from '@sherpaw/kws/core'
import type { WorkerRequest, WorkerResponse } from './workerMessages'

/** The parts of the worker's global scope used here, with this worker's message types. */
interface WorkerScope {
  postMessage: (message: WorkerResponse) => void
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null
}
const scope = self as unknown as WorkerScope

const MODEL_FILES = ['encoder.onnx', 'decoder.onnx', 'joiner.onnx', 'tokens.txt']
const MODEL_PATHS = {
  encoder: '/encoder.onnx',
  decoder: '/decoder.onnx',
  joiner: '/joiner.onnx',
  tokens: '/tokens.txt'
}

let wasmModule: KWSModule | null = null
let spotter: KeywordSpotter | null = null

async function loadModel (modelUrl: string): Promise<KWSModule> {
  const module = await initKWSModule()
  let loaded = 0

  await Promise.all(MODEL_FILES.map(async file => {
    const response = await fetch(modelUrl + file)
    if (!response.ok) throw new Error(`Could not download ${file} (HTTP ${response.status})`)

    const bytes = new Uint8Array(await response.arrayBuffer())
    module.FS.writeFile('/' + file, bytes)

    loaded += 1
    scope.postMessage({ type: 'progress', loaded, total: MODEL_FILES.length })
  }))

  return module
}

function createSpotter (module: KWSModule, keywords: KeywordEntry[]): void {
  spotter?.dispose()
  spotter = createKeywordSpotter(module, { model: MODEL_PATHS, keywords })
}

function processAudio (samples: Float32Array, sampleRate: number): void {
  if (!spotter) return // audio that arrives before the model is ready is dropped

  for (const detection of spotter.processAudio(samples, sampleRate)) {
    scope.postMessage({ type: 'detection', label: detection.label })
  }
}

async function handle (message: WorkerRequest): Promise<void> {
  switch (message.type) {
    case 'init':
      wasmModule = await loadModel(message.modelUrl)
      createSpotter(wasmModule, message.keywords)
      scope.postMessage({ type: 'ready' })
      break
    case 'keywords':
      if (wasmModule) createSpotter(wasmModule, message.keywords)
      break
    case 'audio':
      processAudio(message.samples, message.sampleRate)
      break
    case 'reset':
      spotter?.reset()
      break
  }
}

scope.onmessage = async ({ data }) => {
  try {
    await handle(data)
  } catch (error) {
    scope.postMessage({ type: 'error', message: error instanceof Error ? error.message : String(error) })
  }
}
