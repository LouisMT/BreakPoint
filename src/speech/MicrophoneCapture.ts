import micWorkletUrl from './micWorklet.ts?worker&url'

/** How the microphone is doing, as shown to the player. */
export const MIC_STATUS = {
  OFF: 'off',
  STARTING: 'starting',
  LISTENING: 'listening',
  RECONNECTING: 'reconnecting',
  DENIED: 'denied'
} as const

export type MicStatus = typeof MIC_STATUS[keyof typeof MIC_STATUS]

/** What the microphone worklet sends: 100 ms of audio and its peak level. */
export interface MicChunk {
  samples: Float32Array
  peak: number
}

interface Callbacks {
  onAudio: (samples: Float32Array, sampleRate: number) => void
  /** 0 to 1, about ten times a second. */
  onLevel: (level: number) => void
  onStatus: (status: MicStatus) => void
}

const WATCHDOG_INTERVAL_MS = 1000
// A working microphone is never perfectly silent. When iOS interrupts capture,
// the samples become exact zeros, so this long without any sound means trouble.
const SILENCE_BEFORE_RECONNECT_MS = 3000
const MIN_TIME_BETWEEN_RECONNECTS_MS = 2500
const RECENT_SOUND_MS = 1500

const AUDIO_CONSTRAINTS: MediaStreamConstraints = {
  audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
}

/**
 * Captures microphone audio and keeps it running until stop() is called.
 *
 * iOS regularly interrupts web audio capture (another app, a notification, the
 * screen dimming). A watchdog checks the microphone every second and rebuilds
 * the whole capture pipeline when it has stopped delivering sound.
 */
export class MicrophoneCapture {
  private readonly callbacks: Callbacks
  private wanted = false
  private isOpening = false
  private lastSoundAt = 0
  private lastOpenedAt = 0
  private status: MicStatus = MIC_STATUS.OFF
  private watchdog: ReturnType<typeof setInterval> | undefined
  private stream: MediaStream | null = null
  private context: AudioContext | null = null
  private chunker: AudioWorkletNode | null = null

  constructor (callbacks: Callbacks) {
    this.callbacks = callbacks
  }

  /** Must be called from a tap: iOS only allows audio to start after a user gesture. */
  async start (): Promise<void> {
    this.wanted = true
    this.setStatus(MIC_STATUS.STARTING)

    await this.open()

    // Keep checking even if the first attempt failed, unless access was refused.
    clearInterval(this.watchdog)
    if (this.wanted) this.watchdog = setInterval(() => this.checkHealth(), WATCHDOG_INTERVAL_MS)
  }

  stop (): void {
    this.wanted = false
    clearInterval(this.watchdog)
    this.close()
    this.setStatus(MIC_STATUS.OFF)
  }

  /** Call when the page becomes visible again, to recover straight away. */
  wakeUp (): void {
    if (this.wanted) this.checkHealth()
  }

  private setStatus (status: MicStatus): void {
    if (status === this.status) return
    this.status = status
    this.callbacks.onStatus(status)
  }

  private async open (): Promise<boolean> {
    this.isOpening = true
    this.lastOpenedAt = performance.now()
    this.close()

    try {
      // Lets iOS 17+ keep recording while the page plays sound.
      if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'

      const stream = await navigator.mediaDevices.getUserMedia(AUDIO_CONSTRAINTS)
      this.stream = stream
      const context = new AudioContext()
      this.context = context
      await context.resume()
      await context.audioWorklet.addModule(micWorkletUrl)

      this.connectGraph(context, stream)
      this.watchForInterruptions(context, stream)
      this.lastSoundAt = performance.now()
      return true
    } catch (error) {
      this.close()
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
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

  private connectGraph (context: AudioContext, stream: MediaStream): void {
    const source = context.createMediaStreamSource(stream)
    const chunker = new AudioWorkletNode(context, 'mic-chunker')
    chunker.port.onmessage = ({ data }: MessageEvent<MicChunk>) => this.handleChunk(data, context.sampleRate)
    this.chunker = chunker

    // Browsers only run nodes that lead to the speakers, so route through a silent gain.
    const silence = context.createGain()
    silence.gain.value = 0

    source.connect(chunker)
    chunker.connect(silence)
    silence.connect(context.destination)
  }

  private watchForInterruptions (context: AudioContext, stream: MediaStream): void {
    for (const track of stream.getAudioTracks()) {
      track.onended = () => this.checkHealth()
      track.onmute = () => this.checkHealth()
    }
    context.onstatechange = () => {
      if (this.wanted && context.state === 'suspended') context.resume().catch(() => {})
    }
  }

  private handleChunk ({ samples, peak }: MicChunk, sampleRate: number): void {
    if (peak > 0) this.lastSoundAt = performance.now()
    this.callbacks.onLevel(peak)
    this.callbacks.onAudio(samples, sampleRate)
  }

  private isBroken (): boolean {
    const track = this.stream?.getAudioTracks()[0]
    const silentFor = performance.now() - this.lastSoundAt

    return !this.context ||
      this.context.state === 'closed' ||
      !track ||
      track.readyState === 'ended' ||
      track.muted ||
      silentFor > SILENCE_BEFORE_RECONNECT_MS
  }

  private async checkHealth (): Promise<void> {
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

  private close (): void {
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
    this.callbacks.onLevel(0)
  }
}
