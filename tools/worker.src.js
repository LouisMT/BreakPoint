// Runs the sherpa-onnx keyword spotter off the main thread.
import { initKWSModule, createKeywordSpotter } from '@sherpaw/kws/core'

let mod = null, spotter = null, sampleRate = 16000

async function load (base) {
  mod = await initKWSModule()
  const files = ['encoder.onnx', 'decoder.onnx', 'joiner.onnx', 'tokens.txt']
  let done = 0
  await Promise.all(files.map(async f => {
    const r = await fetch(base + f)
    if (!r.ok) throw new Error('Could not download ' + f + ' (' + r.status + ')')
    mod.FS.writeFile('/' + f, new Uint8Array(await r.arrayBuffer()))
    postMessage({ type: 'progress', done: ++done, total: files.length })
  }))
}

function build (keywords) {
  spotter?.dispose()
  spotter = createKeywordSpotter(mod, {
    model: { encoder: '/encoder.onnx', decoder: '/decoder.onnx', joiner: '/joiner.onnx', tokens: '/tokens.txt' },
    keywords
  })
}

onmessage = async ({ data }) => {
  try {
    if (data.type === 'init') {
      await load(data.modelBase)
      build(data.keywords)
      postMessage({ type: 'ready' })
    } else if (data.type === 'keywords') {
      build(data.keywords)
    } else if (data.type === 'audio' && spotter) {
      const hits = spotter.processAudio(data.samples, data.sampleRate)
      for (const h of hits) postMessage({ type: 'hit', label: h.label })
    } else if (data.type === 'reset' && spotter) {
      spotter.reset()
    }
  } catch (e) {
    postMessage({ type: 'error', message: String(e && e.message || e) })
  }
}
