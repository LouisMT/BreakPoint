import { useCallback, useEffect, useRef, useState } from 'react'
import { buildKeywords, parseLabel } from './commands.js'
import { KeywordSpotterClient } from './KeywordSpotterClient.js'
import { MicrophoneCapture, MIC_STATUS } from './MicrophoneCapture.js'

export const MODEL_STATUS = { LOADING: 'loading', READY: 'ready', FAILED: 'failed' }

// Two phones, or an echo off a wall, can report the same call twice.
const REPEAT_WINDOW_MS = 1200

/**
 * Listens for the voice commands and reports them as { side, command }.
 *
 * The speech model starts downloading as soon as the app opens, so it is
 * usually ready by the time someone taps the microphone button.
 */
export function useVoiceCommands ({ presetId, sensitivityId, onCommand }) {
  const [modelStatus, setModelStatus] = useState(MODEL_STATUS.LOADING)
  const [micStatus, setMicStatus] = useState(MIC_STATUS.OFF)
  const [level, setLevel] = useState(0)

  const spotterRef = useRef(null)
  const micRef = useRef(null)
  const onCommandRef = useRef(onCommand)
  const lastCommandAtRef = useRef(0)

  // Always call the newest onCommand without restarting the engine.
  useEffect(() => { onCommandRef.current = onCommand }, [onCommand])

  // Create the speech engine and the microphone once.
  useEffect(() => {
    const handleDetection = label => {
      const now = performance.now()
      if (now - lastCommandAtRef.current < REPEAT_WINDOW_MS) return
      lastCommandAtRef.current = now
      onCommandRef.current(parseLabel(label))
    }

    const spotter = new KeywordSpotterClient({ onDetection: handleDetection })
    spotter.load(buildKeywords(presetId, sensitivityId))
      .then(() => setModelStatus(MODEL_STATUS.READY))
      .catch(() => setModelStatus(MODEL_STATUS.FAILED))

    const mic = new MicrophoneCapture({
      onAudio: (samples, sampleRate) => spotter.processAudio(samples, sampleRate),
      onLevel: setLevel,
      onStatus: setMicStatus
    })

    spotterRef.current = spotter
    micRef.current = mic

    const recoverWhenVisible = () => {
      if (document.visibilityState === 'visible') mic.wakeUp()
    }
    document.addEventListener('visibilitychange', recoverWhenVisible)

    return () => {
      document.removeEventListener('visibilitychange', recoverWhenVisible)
      mic.stop()
      spotter.dispose()
    }
    // The initial keywords are set here; later changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Swap in new keywords when the preset or sensitivity changes.
  useEffect(() => {
    const spotter = spotterRef.current
    if (spotter?.isReady) spotter.setKeywords(buildKeywords(presetId, sensitivityId))
  }, [presetId, sensitivityId])

  const start = useCallback(() => micRef.current.start(), [])
  const stop = useCallback(() => micRef.current.stop(), [])

  return {
    modelStatus,
    micStatus,
    level,
    isListening: micStatus !== MIC_STATUS.OFF && micStatus !== MIC_STATUS.DENIED,
    start,
    stop
  }
}
