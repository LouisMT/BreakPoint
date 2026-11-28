import { AutoGain } from './AutoGain.js'
import micWorkletUrl from './micWorklet.js?url'

/** How the microphone is doing, as shown to the player. */
export const MIC_STATUS = {
  OFF: 'off',
  STARTING: 'starting',
  LISTENING: 'listening',
  RECONNECTING: 'reconnecting',
  DENIED: 'denied'
}

const WATCHDOG_INTERVAL_MS = 1000
// A working microphone is never perfectly silent. When iOS interrupts capture,
// the samples become exact zeros, so this long without any sound means trouble.
const SILENCE_BEFORE_RECONNECT_MS = 3000
const MIN_TIME_BETWEEN_RECONNECTS_MS = 2500
const RECENT_SOUND_MS = 1500

/*
 * Raw microphone audio. iOS bundles echo cancellation, noise suppression and
 * automatic gain into one "voice processing" mode made for calls; it can muffle
 * speech from a distance, and the speech model was trained on unprocessed audio.
 * The app never plays sound, so there is no echo to cancel.
 */
const AUDIO_CONSTRAINTS = {
  audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false }
}

/**
 * Captures microphone audio and keeps it running until stop() is called.
 *
 * iOS regularly interrupts web audio capture (another app, a notification, the
 * screen dimming). A watchdog checks the microphone every second and rebuilds
 * the whole capture pipeline when it has stopped delivering sound.
 */
export class MicrophoneCapture {
  /**
   * @param {object} callbacks
   * @param {(samples: Float32Array, sampleRate: number) => void} callbacks.onAudio
   * @param {(level: number) => void} callbacks.onLevel  0 to 1, about ten times a second
   * @param {(status: string) => void} callbacks.onStatus
   */
  constructor ({ onAudio, onLevel, onStatus }) {
    this.onAudio = onAudio
    this.onLevel = onLevel
    this.onStatus = onStatus

    this.wanted = false
    this.isOpening = false
    this.lastSoundAt = 0
    this.lastOpenedAt = 0
    this.status = MIC_STATUS.OFF
    this.watchdog = null
    this.autoGain = new AutoGain()
  }

  /** Must be called from a tap: iOS only allows audio to start after a user gesture. */
  async start () {
    this.wanted = true
    this.setStatus(MIC_STATUS.STARTING)

    await this.open()

    // Keep checking even if the first attempt failed, unless access was refused.
    clearInterval(this.watchdog)
    if (this.wanted) this.watchdog = setInterval(() => this.checkHealth(), WATCHDOG_INTERVAL_MS)
  }

  stop () {
    this.wanted = false
    clearInterval(this.watchdog)
    this.close()
    this.setStatus(MIC_STATUS.OFF)
  }

  /** Call when the page becomes visible again, to recover straight away. */
  wakeUp () {
    if (this.wanted) this.checkHealth()
  }

  setStatus (status) {
    if (status === this.status) return
    this.status = status
    this.onStatus(status)
  }

  async open () {
    this.isOpening = true
    this.lastOpenedAt = performance.now()
    this.close()

    try {
      // Lets iOS 17+ keep recording while the page plays sound.
      if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'

      this.stream = await navigator.mediaDevices.getUserMedia(AUDIO_CONSTRAINTS)
      this.context = new AudioContext()
      await this.context.resume()
      await this.context.audioWorklet.addModule(micWorkletUrl)

      this.connectGraph()
      this.watchForInterruptions()
      this.lastSoundAt = performance.now()
      this.autoGain.reset()
      return true
    } catch (error) {
      this.close()
      if (error.name === 'NotAllowedError') {
        this.wanted = false
        clearInterval(this.watchdog)
        this.setStatus(MIC_STATUS.DENIED)
      } else {
        this.setStatus(MIC_STATUS.RECONNECTING)
      }
      return false
    } finally {
      this.isOpening = false
    }
  }

  connectGraph () {
    const source = this.context.createMediaStreamSource(this.stream)
    this.chunker = new AudioWorkletNode(this.context, 'mic-chunker')
    this.chunker.port.onmessage = ({ data }) => this.handleChunk(data.samples, data.peak)

    // Browsers only run nodes that lead to the speakers, so route through a silent gain.
    const silence = this.context.createGain()
    silence.gain.value = 0

    source.connect(this.chunker)
    this.chunker.connect(silence)
    silence.connect(this.context.destination)
  }

  watchForInterruptions () {
    for (const track of this.stream.getAudioTracks()) {
      track.onended = () => this.checkHealth()
      track.onmute = () => this.checkHealth()
    }
    this.context.onstatechange = () => {
      if (this.wanted && this.context?.state === 'suspended') this.context.resume().catch(() => {})
    }
  }

  handleChunk (samples, peak) {
    if (peak > 0) this.lastSoundAt = performance.now()
    this.onLevel(peak) // the indicator shows the real microphone level
    this.autoGain.process(samples, peak)
    this.onAudio(samples, this.context.sampleRate)
  }

  isBroken () {
    const track = this.stream?.getAudioTracks()[0]
    const silentFor = performance.now() - this.lastSoundAt

    return !this.context ||
      this.context.state === 'closed' ||
      !track ||
      track.readyState === 'ended' ||
      track.muted ||
      silentFor > SILENCE_BEFORE_RECONNECT_MS
  }

  async checkHealth () {
    if (!this.wanted || this.isOpening) return

    if (this.context?.state === 'suspended') {
      await this.context.resume().catch(() => {})
    }

    const canRetry = performance.now() - this.lastOpenedAt > MIN_TIME_BETWEEN_RECONNECTS_MS
    if (this.isBroken() && canRetry) {
      this.setStatus(MIC_STATUS.RECONNECTING)
      await this.open()
    }

    if (!this.wanted) return
    const hearingSound = performance.now() - this.lastSoundAt < RECENT_SOUND_MS
    this.setStatus(hearingSound ? MIC_STATUS.LISTENING : MIC_STATUS.RECONNECTING)
  }

  close () {
    this.chunker?.disconnect()
    this.chunker = null

    if (this.context) {
      this.context.onstatechange = null
      this.context.close().catch(() => {})
      this.context = null
    }

    for (const track of this.stream?.getTracks() ?? []) {
      track.onended = null
      track.onmute = null
      track.stop()
    }
    this.stream = null
    this.onLevel(0)
  }
}
