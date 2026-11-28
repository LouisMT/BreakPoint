/**
 * Web Worker that runs the sherpa-onnx keyword spotter, so speech recognition
 * never blocks the UI.
 *
 * Messages in:  init { modelUrl, keywords } | keywords { keywords } | audio { samples, sampleRate } | reset
 * Messages out: progress { loaded, total } | ready | detection { label } | error { message }
 */
import { initKWSModule, createKeywordSpotter } from '@sherpaw/kws/core'

const MODEL_FILES = ['encoder.onnx', 'decoder.onnx', 'joiner.onnx', 'tokens.txt']
const MODEL_PATHS = {
  encoder: '/encoder.onnx',
  decoder: '/decoder.onnx',
  joiner: '/joiner.onnx',
  tokens: '/tokens.txt'
}

let wasmModule = null
let spotter = null

async function loadModel (modelUrl) {
  wasmModule = await initKWSModule()
  let loaded = 0

  await Promise.all(MODEL_FILES.map(async file => {
    const response = await fetch(modelUrl + file)
    if (!response.ok) throw new Error(`Could not download ${file} (HTTP ${response.status})`)

    const bytes = new Uint8Array(await response.arrayBuffer())
    wasmModule.FS.writeFile('/' + file, bytes)

    loaded += 1
    postMessage({ type: 'progress', loaded, total: MODEL_FILES.length })
  }))
}

function createSpotter (keywords) {
  spotter?.dispose()
  spotter = createKeywordSpotter(wasmModule, { model: MODEL_PATHS, keywords })
}

function processAudio (samples, sampleRate) {
  if (!spotter) return // audio that arrives before the model is ready is dropped

  for (const detection of spotter.processAudio(samples, sampleRate)) {
    postMessage({ type: 'detection', label: detection.label })
  }
}

const handlers = {
  async init ({ modelUrl, keywords }) {
    await loadModel(modelUrl)
    createSpotter(keywords)
    postMessage({ type: 'ready' })
  },
  keywords ({ keywords }) {
    if (wasmModule) createSpotter(keywords)
  },
  audio ({ samples, sampleRate }) {
    processAudio(samples, sampleRate)
  },
  reset () {
    spotter?.reset()
  }
}

onmessage = async ({ data }) => {
  try {
    await handlers[data.type]?.(data)
  } catch (error) {
    postMessage({ type: 'error', message: error?.message ?? String(error) })
  }
}
