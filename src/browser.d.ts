/*
 * Browser features BreakPoint uses that TypeScript's built-in DOM types don't
 * include (yet): Safari's prefixed full screen API, the home screen flag on
 * iOS, and the Audio Session API.
 */
interface Navigator {
  /** iOS only: true when opened from a home screen icon. */
  readonly standalone?: boolean
  /** Safari 16.4+: how the page's audio mixes with recording and other apps. */
  audioSession?: { type: 'auto' | 'playback' | 'transient' | 'transient-solo' | 'ambient' | 'play-and-record' }
}

interface Document {
  readonly webkitFullscreenEnabled?: boolean
  readonly webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => void
}

interface HTMLElement {
  webkitRequestFullscreen?: () => void
}
